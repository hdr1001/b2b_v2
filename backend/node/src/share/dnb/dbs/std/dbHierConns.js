// *********************************************************************
//
// D&B Direct+ Standard Data Blocks JavaScript object wrapper
// Code file for data block Hierarchies & Connections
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

import { createAddrObj, fldToLabel, multLabelArr, rightSizeArr } from '../../utils.js';
import { isObjectEmpty, objToArr } from '../../../utils.js';
import consts from '../consts.js';

//Initialize the custom corporate linkage levels object
function iniCorpLinks(corporateLinkage) {
    const corpLinks = {
        gblUlt: {},
        domUlt: {},
        oneLevelUp: {}
    };

    if(!corporateLinkage || isObjectEmpty(corporateLinkage)) return corpLinks;

    //Create the global ultimate object
    if(!isObjectEmpty(corporateLinkage.globalUltimate)) {
        corpLinks.gblUlt = createAddrObj({
            lbl: consts.objs.linkLvl.gblUlt.lbl,
            addr: corporateLinkage.globalUltimate.primaryAddress
        });

        corpLinks.gblUlt.duns = corporateLinkage.globalUltimate.duns;
        corpLinks.gblUlt.name = corporateLinkage.globalUltimate.primaryName;
    }

    corpLinks.gblUlt.lbl = consts.objs.linkLvl.gblUlt.lbl;

    //Create the domestic ultimate object
    if(!isObjectEmpty(corporateLinkage.domesticUltimate)) {
        corpLinks.domUlt = createAddrObj({
            lbl: consts.objs.linkLvl.domUlt.lbl,
            addr: corporateLinkage.domesticUltimate.primaryAddress
        });

        corpLinks.domUlt.duns = corporateLinkage.domesticUltimate.duns;
        corpLinks.domUlt.name = corporateLinkage.domesticUltimate.primaryName;
    }
    
    corpLinks.domUlt.lbl = consts.objs.linkLvl.domUlt.lbl;

    //Create the oneLevelUp object (i.e. HQ or parent)
    let olu = corporateLinkage.parent, oluIsHQ = false;

    if(!olu || isObjectEmpty(olu)) {
        if(corporateLinkage.headQuarter && !isObjectEmpty(corporateLinkage.headQuarter)) {
            olu = corporateLinkage.headQuarter;
            oluIsHQ = true;
        }
        else {
            olu = { primaryAddress: {} } //Can happen for global ultimates
            oluIsHQ = undefined;
        };
    }

    if(!isObjectEmpty(olu)) {
        corpLinks.oneLevelUp = createAddrObj({
            lbl: consts.objs.linkLvl.oneLevelUp.lbl,
            addr: olu.primaryAddress
        });

        corpLinks.oneLevelUp.duns = olu.duns;
        corpLinks.oneLevelUp.name = olu.primaryName;
        corpLinks.oneLevelUp.hq = oluIsHQ;
    }

    corpLinks.oneLevelUp.lbl = consts.objs.linkLvl.oneLevelUp.lbl;

    return corpLinks;
}

//Function corpLinkageToArr returns an array containing one or more
//linkage levels. (exhaustive listing see consts.objs.linkLvl)
//
//The five function parameters
//1. corpLink, reference to the custom corporate linkage levels object
//   custom object { gblUlt: { ... }, domUlt: { ... }, oneLevelUp: { ... } }, levels can be {}
//2. arrLinkLvls, list of the linkage levels to return
//   custom array [ {}, {}, ... ], each element is an object with the following properties:
//   - attr: array of the linkage level attribute name in the custom corporate linkage object
//   - lbl: label for the linkage level
//3. arrFlds, the array of field names to include in the returned array
//4. bLabel, specify true for the element labels to be returned
//5. labelSize, specify the length of the label string
function corpLinkageToArr(corpLink, arrLinkLvls, arrFlds, bLabel, labelSize) {
    if(bLabel) {
        return arrLinkLvls
            .map(linkLvl => new Array(arrFlds.length).fill( linkLvl.lbl ))
            .map(linkLvl => linkLvl.map((lvlLbl, idx) => `${lvlLbl}_${arrFlds[idx]}`))
            .flat()
            .map( fld => fldToLabel( fld, labelSize ) );
    }

    return arrLinkLvls
        .map(lvl => {
            let oLinkLvl = null;

            //Try to dereference the corporate linkage object at the specified level
            try {
                oLinkLvl = corpLink[ lvl.attr[0] ]
            }
            catch(err) {
                console.error(err.message)
            }

            //Convert linkage object to an array made up of the requested fields
            if(oLinkLvl) return objToArr( oLinkLvl, arrFlds );

            return new Array( arrFlds.length );
        })
        .flat();
}

function corpLinkageRolesToArr(corpLink, arrFlds, numRoles, bLabel, labelSize) {
    if(bLabel) {
        const lblRole = consts.labels.corp[labelSize] + ' ' + consts.labels.struct[labelSize] + ' ' + consts.labels.role[labelSize];

        return multLabelArr( arrFlds.map( fld => fldToLabel( fld, labelSize, lblRole )), numRoles );
    }

    let retArr = [];

    if(corpLink && corpLink.familytreeRolesPlayed && corpLink.familytreeRolesPlayed.length ) {
        retArr = corpLink.familytreeRolesPlayed
            .map(elem => {
                //Default priority is 0
                let prio = 0;

                //Calculate the priority level 
                prio = consts.prios.corpLinkageRoles.findIndex(prio => prio === elem.dnbCode);

                //Create the custom object. Priority values will range
                //from -1 to (arrPrios.length - 1). A prio value of -1 
                //indicates no priority. Push the value back to the
                //length of the priority array
                return {
                    desc: elem.description,
                    code: elem.dnbCode,
                    prio: prio === -1 ? consts.prios.corpLinkageRoles.length : prio 
                }
            })
            //Sort the summary objects based on priority
            .sort((elem1, elem2) => elem1.prio - elem2.prio)
            //Flatten the array with only requested values
            .reduce((acc, role) => acc.concat(objToArr(role, arrFlds)), []);
    }

    return rightSizeArr(retArr, numRoles === -1 ? -1 : arrFlds.length * numRoles);
}

//Function hasFamTreeRole returns a boolean reflecting whether or not an entity
//fulfills a particular family tree role. null is returned if not part of a tree.
//
//The two function parameters
//1. corpLink, reference to the organization relationships attribute
//2. code, integer code value representing a specific family tree roles
function hasFamTreeRole(corpLink, code) {
    if(corpLink && corpLink.familytreeRolesPlayed && corpLink.familytreeRolesPlayed.length ) {
        return corpLink.familytreeRolesPlayed.some(elem => elem.dnbCode === code)
    }

    return null;
}

export default {
    iniCorpLinks,
    corpLinkageToArr,
    corpLinkageRolesToArr,
    hasFamTreeRole
};
