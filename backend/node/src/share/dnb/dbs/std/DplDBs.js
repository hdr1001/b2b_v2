// *********************************************************************
//
// D&B Direct+ Standard Data Blocks JavaScript object wrapper
// Code file: DplDBs.js
//
// Copyright 2026 Hans de Rooij
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//       http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing,
// software distributed under the License is distributed on an
// "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND,
// either express or implied. See the License for the specific
// language governing permissions and limitations under the
// License.
//
// *********************************************************************

import { sDateIsoToYYYYMMDD } from '../../../utils.js';
import consts from '../consts.js';
import ci from './dbCompInfo.js';
import pc from './dbPrinsContacts.js';
import hc from './dbHierConns.js';

//Compile Data Block request & response information into a Map object
//All API responses contain a inquiryDetail.blockIDs & blockStatus array
//
//JSON example: "blockIDs": [
//        "companyinfo_L1_v1",
//        "principalscontacts_L2_v2"
//    ],
//
//... and D+ Data Block property "blockStatus": [
//    {
//        "blockID": "companyinfo_L1_v1",
//        "status": "ok",
//        "reason": null
//    },{
//        "blockID": "principalscontacts_L2_v2",
//        "status": "ok",
//        "reason": null
//    },{
//        "blockID": "baseinfo_L1_v1",
//        "status": "ok",
//        "reason": null
//    }]
//
//... into
//  new Map([
//    ['companyinfo', {
//      req: { level: 1, version: 1 },
//      resp: { level: 1, version: 1, status: 'ok', reason: null }
//    }],
//    ['principalscontacts', {
//      req: { level: 2, version: 2 },
//      resp: { level: 2, version: 2, status: 'ok', reason: null }
//    }],
//    ['baseinfo', {
//      resp: { level: 1, version: 1, status: 'ok', reason: null }
//    }]
//  ])

function compileReqRespInfo(inqBlockIDs = [], respBlockStatus = []) {
    const dbKey = 0, dbLvl = 1, dbVer = 2;

    //A blockID string has the following format: <blockID>_<level>_<version>, e.g. companyinfo_L1_v1
    function parseBlockID(sBlockID) {
        const components = sBlockID.split('_');

        return { key: components[dbKey], level: parseInt(components[dbLvl].slice(1)), version: parseInt(components[dbVer].slice(1)) };
    }

    //Create a Map object with the request information
    const mapBlockIDs = new Map((inqBlockIDs).map(elem => {
        const oBlockID = parseBlockID(elem);

        return [
            oBlockID.key, 
            {
                req: { 
                    level: oBlockID.level,
                    version: oBlockID.version
                }
            }   
        ];
    }));

    //Create a Map object with the response information
    const mapBlockStatus = new Map((respBlockStatus).map(elem => {
        const oBlockID = parseBlockID(elem.blockID);

        return [
            oBlockID.key,
            {
                resp: {
                    level: oBlockID.level,
                    version: oBlockID.version,
                    status: elem.status,
                    reason: elem.reason
                }
            }
        ];
    }));

    //Combine the request and response information into one Map object
    if(mapBlockIDs.size && mapBlockStatus.size) {
        mapBlockStatus.forEach((value, key) => { if(mapBlockIDs.has(key)) { value.req = mapBlockIDs.get(key).req } });

        //Double-check if all requested data blocks have a response
        const reqNotResp = [ ...mapBlockIDs.keys() ].filter(key => !mapBlockStatus.has(key));

        if(reqNotResp.length) {
            console.warn(`🤔 ➡️ Data blocks requested but no data block response received for: ${reqNotResp.join(', ')}`);

            reqNotResp.forEach(key => mapBlockStatus.set(key, mapBlockIDs.get(key)));
        }
    }

    //Return the Map object with the request and response information
    //If no responses were generated, return the Map object with the request information (probably both are empty)
    return mapBlockStatus.size ? mapBlockStatus : mapBlockIDs;
}

//D&B Direct+ Data Blocks JavaScript object wrapper
export default class DplDBs {
    constructor(inp) {
        //Parse the JSON passed in as a string or buffer
        if((typeof inp === 'string' || Buffer.isBuffer(inp)) && inp.length) {
            try {
                this.dplDBs = JSON.parse(inp)
            }
            catch(err) {
                console.error(err.message);
                throw(err);
            }

            //The parsed object should have an organization node
            if(!this.dplDBs.organization) {
                throw new Error('Constructor parameter is valid JSON but not a collection of D&B Direct+ data blocks')
            }

            //Create a shortcut to the organization attribute
            this.org = this.dplDBs.organization;
        }

        //A D&B Direct+ collection of data blocks can be passed in, as an object, to the constructor as well
        if(typeof inp === 'object' && !Buffer.isBuffer(inp)) {
            //The object passed in to the constructor should have an organization node
            if(!inp.organization) {
                throw new Error('The constructor parameter is an object but not a collection of D&B Direct+ data blocks')
            }

            //Store a reference to the object passed in to the constructor
            this.dplDBs = inp;

            //Create a shortcut to the organization attribute
            this.org = inp.organization;
        }
        
        //One-to-one mappings
        this.map121 = { //Collection of directly mapped values
            // Common data-elements
            duns:        this.org.duns,
            primaryName: this.org.primaryName,
            countryISO:  this.org.countryISOAlpha2Code
        }

        //One-to-one mappings of control status details
        if(this.org?.dunsControlStatus) {
            const orgCtrlStatus = this.org.dunsControlStatus;

            this.map121.opStatus = orgCtrlStatus.operatingStatus?.description;
            this.map121.opStatusDate = orgCtrlStatus.operatingStatus?.startDate;
            this.map121.marketable = orgCtrlStatus.isMarketable;
        }

        //Miscellaneous one-to-one mappings
        this.map121.startDate = this.org.startDate;
        this.map121.SMB = this.org.organizationSizeCategory?.description;
        this.map121.dfltCurr = this.org.defaultCurrency;
        this.map121.lei = this.org.legalEntityIdentifier;

        //One-to-one mappings of inquiry details
        if(this.dplDBs.inquiryDetail) {
            const inqDetail = this.dplDBs.inquiryDetail;

            this.map121.inqDuns = inqDetail.duns;
            this.map121.tradeUp = inqDetail.tradeUp;
            this.map121.custRef = inqDetail.customerReference;
        }

        //Expose the request and response information as a Map object
        this.reqRespInfo = compileReqRespInfo(this.dplDBs.inquiryDetail?.blockIDs, this.dplDBs.blockStatus);
    }

    //Dynamically dereference on object attribute under this.org
    dynDeref = (arrProp, currPath) => {
        if(!currPath) currPath = this.org;

        if(!Array.isArray(arrProp) || !arrProp.length) return null;

        currPath = currPath[arrProp[0]];

        if(!currPath) return null;

        if(arrProp.length === 1) return currPath;

        return this.dynDeref(arrProp.slice(1), currPath);
    }

    //Property respStatusOk will return:
    //   -true if all data blocks have a response with status 'ok',
    //   -false if any data block has a response with status not equal to 'ok', and
    //   -null if no data blocks were requested (probably processing a seed file)
    get respStatusOk() { return this.reqRespInfo.size ? this.reqRespInfo.values().every( val => val.resp?.status === 'ok' ) : null }

    //Convert a LEI to a Company Information registration number object
    get leiRegNum() { return ci.objLeiRegNum(this.map121.lei) }

    //Method transactionTimestamp will get the transaction timestamp in the format YYYYMMDD
    //All data block responses contain a transactionDetail object
    transactionTimestamp(length = 8) {
        const tts = this.dplDBs.transactionDetail?.transactionTimestamp;

        if(typeof tts === 'string' && tts.length) {
            return sDateIsoToYYYYMMDD(tts, length);
        }

        return '';
    }

    //
    /* Methods relevant for data block Company Information L1+ */
    //

    //Return an array containing custom registration numbers of a predefined length (numRegNums)    
    regNumsToArr = (arrFlds, regNumParams, numRegNums, bLabel, labelSize) => {
        if(!this.org.regNums) this.org.regNums = ci.iniRegNumArr(this.org.registrationNumbers, this.leiRegNum);

        return ci.regNumsToArr( this.org.regNums, arrFlds, regNumParams, numRegNums, bLabel, labelSize );
    }

    //Return an array containing tradestyle names of a predefined length (numTradeStyles)    
    tradeStylesToArr = (numTradeStyles, bLabel, sLabel) => ci.tradeStylesToArr( this.org.tradeStyleNames || [], numTradeStyles, bLabel, sLabel );

    //Return an array containing telephone numbers of a predefined length (numTels)    
    telsToArr = (numTels, bLabel, sLabel) => ci.telsToArr( this.org.telephone || [], numTels, bLabel, sLabel );

    //Return an array, of a predefined length, containing descriptions of company activities (numActs)
    actsToArr = (arrFlds, numActs, bLabel, labelSize) => ci.actsToArr( this.org.activities || [], arrFlds, numActs, bLabel, labelSize );

    //Return an array, of predefined length, containing the stockexchanges on which the entity is listed
    stockExchsToArr = (arrFlds, numStockExchs, bLabel, labelSize) => ci.stockExchsToArr( this.org.stockExchanges || [], arrFlds, numStockExchs, bLabel, labelSize );

    //Return an array, of predefined length, containing the multilingual (utf8) primary, registered and tradestyle names of the entity
    utf8PrimNamesToArr = (arrFlds, numUtf8Names, bLabel, labelSize) => ci.utf8NamesToArr( this.org.multilingualPrimaryName || [], consts.labels.prim, arrFlds, numUtf8Names, bLabel, labelSize );

    utf8RegNamesToArr = (arrFlds, numUtf8Names, bLabel, labelSize) => ci.utf8NamesToArr( this.org.multilingualRegisteredNames || [], consts.labels.reg, arrFlds, numUtf8Names, bLabel, labelSize );

    utf8TradeNamesToArr = (arrFlds, numUtf8Names, bLabel, labelSize) => ci.utf8NamesToArr( this.org.multilingualTradestyleNames || [], consts.labels.tradeStyle, arrFlds, numUtf8Names, bLabel, labelSize );

    //Return an array, of predefined length, containing one or more addresses of the entity
    addrsToArr = (arrObjsAddr, arrFlds, bLabel, labelSize) => {
        //Convert the predefined address objects to Data Block references
        arrObjsAddr = arrObjsAddr.map(elem => {
            //Add a label property to the address object
            const objAddr = { lbl: elem.lbl };

            //Deref the addr object reference
            objAddr.addr = this.dynDeref(elem.attr) || {};

            //The code below is needed because the multilingual
            //addresses come in arrays and objects are expcted
            if(Array.isArray(objAddr.addr)) {
                objAddr.addr = objAddr.addr.length ? objAddr.addr[0] : {};
            }

            return objAddr;
        });

        return ci.addrsToArr(arrObjsAddr, arrFlds, bLabel, labelSize );
    };

    //
    /* Methods relevant for data block Company Information L2+ */
    //

    //Return an array containing email addresses of a predefined length (numEmails)    
    emailsToArr = (numEmails, bLabel, sLabel) => ci.emailsToArr( this.org.email || [], numEmails, bLabel, sLabel );

    //Return an array containing editorial comments for the entity
    summariesToArr = (arrFlds, summParams, numSumms, bLabel, labelSize) => ci.summariesToArr( this.org.summary || [], arrFlds, summParams, numSumms, bLabel, labelSize );

    //Return an array, of predefined length, containing the industry codes (NACE, SIC, etc.) of the entity
    indsCodesToArr = (arrFlds, indsCodeClassParams, numIndsCodes, bLabel, labelSize) => ci.indsCodesToArr( this.org.industryCodes || [], arrFlds, indsCodeClassParams, numIndsCodes, bLabel, labelSize );

    //Return an array, of predefined length, containing number of employee figures
    numEmplToArr = (arrFlds, numEmplParams, numEmpls, bLabel, labelSize) => ci.numEmplToArr( this.org.numberOfEmployees || [], arrFlds, numEmplParams, numEmpls, bLabel, labelSize );

    //Return an array, of predefined length, containing the yearly revenue figures (denominated in the entity's default currency)
    finsToYrlyRevArr = (arrFlds, yrlyRevParams, numYrlyRevs, bLabel, labelSize) => ci.finsToYrlyRevArr( this.org.financials || [], arrFlds, yrlyRevParams, numYrlyRevs, this.map121.dfltCurr, bLabel, labelSize );

    //Return an array, of predefined length, containing the yearly revenue figures denominated in US dollars (USD)
    finsToYrlyRevUsdArr = (arrFlds, yrlyRevParams, numYrlyRevs, bLabel, labelSize) => ci.finsToYrlyRevArr( this.org.financials || [], arrFlds, yrlyRevParams, numYrlyRevs, 'USD', bLabel, labelSize );

    //Return an array, of predefined length, containing one or more legal forms of an entity
    lglFormsToArr = (arrObjsLglForm, arrFlds, bLabel, labelSize) => {
        //Convert the predefined legal form objects to Data Block references
        //and save the consts.objs.lglForm attributes
        arrObjsLglForm = arrObjsLglForm.map( elem => {
            const objLegalForm = this.dynDeref( elem.attr ) || {};

            objLegalForm.b2bv2 = { ...elem };

            return objLegalForm;
        });

        return ci.lglFormsToArr( arrObjsLglForm, arrFlds, bLabel, labelSize );
    };

    //Return an array, of predefined length, containing information about an entity's size at
    //different levels of the corporate family structure (DUNS, domestic & global ultimate)
    corpSizeToArr = (arrFlds, curr, bLabel, labelSize) => {
        const arrCorpSize = [];

        //Create an object for the size attributes at the DUNS level
        arrCorpSize.push({
            numberOfEmployees: this.org.numberOfEmployees,
            financials: this.org.financials,
            b2bv2: { lbl: 'duns' }
        });

        //Create an objects for the size attributes at the domestic and global ultimate levels
        [ { attr: 'domesticUltimate', lbl: 'dom_ult' }, { attr: 'globalUltimate', lbl: 'gbl_ult' } ]
            .forEach( higherLvl => {
                const objHigherLvl = this.org[ higherLvl.attr ] || {};

                objHigherLvl.b2bv2 = { lbl: higherLvl.lbl };

                arrCorpSize.push(objHigherLvl);
            }
        );

        //Invoke method corpSizeToArr to convert the array of corporate size
        //objects into an array with the requested data fields
        return ci.corpSizeToArr(
            arrCorpSize,
            arrFlds,
            curr ? curr : this.map121.dfltCurr, //The default currency might not be available for the global ult
            bLabel,
            labelSize
        );
    }

    //
    /* Methods relevant for data block Principals & Contacts */
    //

    principalsSummToArr = (arrFlds, bLabel, labelSize) => pc.principalsSummToArr(this.org.principalsSummary || {}, arrFlds, bLabel, labelSize);

    //Return an array, of predefined length, containing information about an entity's principals
    principalsToArr = (arrFlds, numPrins, bLabel, labelSize) => {
        if(!this.org.prins) this.org.prins = pc.iniPrinsArr(this.org.mostSeniorPrincipal || {}, this.org.currentPrincipals || []);

        return pc.principalsToArr(this.org.prins, arrFlds, numPrins, bLabel, labelSize);
    }

    //
    /* Methods relevant for data block Hierarchies & Connections */
    //

    //Return an array containing information about an entity's linkage levels
    corpLinkageToArr = (arrLinkLvls, arrFlds, bLabel, labelSize) => {
        if(!this.org.corpLinks) this.org.corpLinks = hc.iniCorpLinks(this.org.corporateLinkage || {});

        return hc.corpLinkageToArr(this.org.corpLinks, arrLinkLvls, arrFlds, bLabel, labelSize);
    }

    //Return an array, of predefined length, containing information about an entity's linkage roles
    corpLinkageRolesToArr = (arrFlds, numRoles, bLabel, labelSize) =>
        hc.corpLinkageRolesToArr(this.org.corporateLinkage || {}, arrFlds, numRoles, bLabel, labelSize);

    //Return a boolean (or null) indicating whether or not an entity fulfills a particular fam tree role
    hasFamTreeRole = code => hc.hasFamTreeRole(this.org.corporateLinkage || {}, code);
}
