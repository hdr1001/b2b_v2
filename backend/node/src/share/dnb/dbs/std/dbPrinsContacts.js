// *********************************************************************
//
// D&B Direct+ Standard Data Blocks JavaScript object wrapper
// Code file for data block Principals & Contacts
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

import { objToArr } from '../../../utils.js';
import { isObject } from '../../../../share/utils.js';
import { rightSizeArr, fldToLabel, multLabelArr } from '../../utils.js';
import consts from '../consts.js';

//Create a custom principal object from the D&B principal object
function createCustPrin(objPrin) {
    if(!objPrin) return null;

    const oRet = {};

    //Level 1 and 2 fields
    //Names
    oRet.name = objPrin.fullName;
    oRet.first_name = objPrin.givenName;
    oRet.middle_name = objPrin.middleName;
    oRet.last_name = objPrin.familyName;
    oRet.pre_name = objPrin.namePrefix;
    oRet.suff_name = objPrin.nameSuffix;

    //Other names
    const utf8Names = objPrin.otherLanguageNames;

    if(Array.isArray(utf8Names) && utf8Names.length > 0) {
        oRet.utf8_name = utf8Names[0].fullName;
        oRet.utf8_first_name = utf8Names[0].givenName;
        oRet.utf8_last_name = utf8Names[0].familyName;

        if(utf8Names[0].language?.description) oRet.utf8_name_lang = utf8Names[0].language.description;
        if(utf8Names[0].writingScript?.description) oRet.utf8_name_script = utf8Names[0].writingScript.description;
    }

    //Make educated guess about subjectType and get the DUNS
    if(Array.isArray(objPrin.idNumbers) && objPrin.idNumbers.length) {
        oRet.type = 'Businesses';

        const arrDUNS = objPrin.idNumbers.filter(id => id.idType?.dnbCode === 3575);

        if(arrDUNS.length > 0) oRet.duns = arrDUNS[0].idNumber;
    }

    //Summarize the principal titles
    const jobTitles = objPrin.jobTitles;

    if(Array.isArray(jobTitles) && jobTitles.length > 0) {
        oRet.titles = jobTitles.map(jobTitle => jobTitle.title).join(', ')
    }

    //Summarize the management responsibilities of a principal
    const mgmtResp = objPrin.managementResponsibilities;

    if(Array.isArray(mgmtResp) && mgmtResp.length > 0) {
        oRet.mgmt_resp = mgmtResp.map(resp => resp.description).join(', ')
    }

    //Miscellaneous
    oRet.gender = objPrin.gender?.description;
    oRet.assn_start_date = objPrin.associationStartDate;

    //Level 3 fields
    //First override the subject type guessed above
    if(objPrin.subjectType) oRet.type = objPrin.subjectType;

    oRet.birthdate = objPrin.birthDate;
    oRet.birth_addr = objPrin.birthAddress?.addressLocality?.name;
    oRet.res_country_iso = objPrin.residenceCountry?.isoAlpha2Code;
    oRet.tel = objPrin.telephones?.[0]?.telephoneNumber;
    oRet.natl = objPrin.nationality?.isoAlpha2Code;
    oRet.sign_auth = objPrin.isSigningAuthority;
    oRet.bkr_hist = objPrin.hasBankruptcyHistory;
    oRet.dsq = objPrin.isDisqualifiedDirector;
    oRet.pos = objPrin.positions?.[0]?.description;

    //Summarize a principal's other associations
    const assns = objPrin.associations;

    if(Array.isArray(assns) && assns.length > 0) oRet.assn = assns.map(assn => assn.primaryName).slice(0, 5).join(', ')

    //Responsible areas is implemented a bit wonky
    if(Array.isArray(objPrin.responsibleAreasEntry)) {
        if(objPrin.responsibleAreasEntry.length > 0) {
            oRet.resp_area = objPrin.responsibleAreasEntry[0].description;
        }
    }

    if(!oRet.resp_area && objPrin.responsibleAreas) {
        if(Array.isArray(objPrin.responsibleAreas)) {
            if(objPrin.responsibleAreas.length > 0) {
                oRet.resp_area = objPrin.responsibleAreas[0].description;
            }
        }
        else if(isObject(objPrin.responsibleAreas)) {
            oRet.resp_area = objPrin.responsibleAreas?.description;
        }
    }

    return oRet;
}

//Initialize the custom principals array
function iniPrinsArr(mostSenior, arrCurrPrin) {
    if(!mostSenior) return [];

    let arrPrincipals = [ createCustPrin(mostSenior) ];

    arrPrincipals[0].most_senior = true;

    if(!arrCurrPrin || arrCurrPrin.length === 0) return arrPrincipals;

    return arrPrincipals.concat(arrCurrPrin.map( createCustPrin ));
}

//Function principalsSummToArr returns an array containing high level
//information related to the principals of a company. The length of 
//the returned array is equal to the length of the arrFlds parameter.
//
//The function returns fields as listed in consts.flds.prinSumm
//
//The four function parameters
//1. principalsSumm, the principal summary object
//2. arrFlds, the array of field names to include in the returned array
//3. bLabel, specify true for the element labels to be returned
//4. labelSize, specify the length of the label string
function principalsSummToArr(principalsSumm, arrFlds, bLabel, labelSize) {
    if(bLabel) {
        const lblPrinSumm = consts.labels.prinSumm[labelSize];

        return arrFlds.map( fld => fldToLabel( fld, labelSize, lblPrinSumm ) );
    }

    let retArr = [];

    if(principalsSumm && Object.keys(principalsSumm).length && arrFlds.length) {
        retArr = arrFlds.map(fld => {
            switch(fld) {
                case 'count': return principalsSumm.currentPrincipalsCount;
                case 'other_assn_count': return principalsSumm.otherAssociationsCount;
                case 'inact_assn_count': return principalsSumm.inactiveAssociationsCount;
                case 'fav_inact_assn_count': return principalsSumm.favorableInactiveAssociationsCount;
                case 'unfav_inact_assn_count': return principalsSumm.unfavorableInactiveAssociationsCount;
                case 'detr_prin_count': return principalsSumm.detrimentalPrincipalsCount;
                case 'detr_prin_perc': return principalsSumm.detrimentalPrincipalsPercentage;
                default: return null;
            }
        })
    }

    return rightSizeArr(retArr, arrFlds.length);
}

//Function principalsToArr returns an array, of predefined length, 
//containing attributes related to the principals of a company 
//
//The function returns fields as listed in consts.flds.prin
//
//The five function parameters
//1. arrPrins, the principal array contructed in function iniPrinsArr
//2. arrFlds, the array of field names to include in the returned array
//3. numPrins, the number of principals listed in the return array
//4. bLabel, specify true for the element labels to be returned
//5. labelSize, specify the length of the label string
function principalsToArr(arrPrins, arrFlds, numPrins, bLabel, labelSize) {
    if(bLabel) {
        const lblPrin = consts.labels.prin[labelSize];

        return multLabelArr( arrFlds.map( fld => fldToLabel( fld, labelSize, lblPrin ) ), numPrins );
    }

    const retArr = arrPrins.reduce((acc, princ) => acc.concat(objToArr( princ, arrFlds )), []);

    return rightSizeArr(retArr, numPrins === -1 ? -1 : arrFlds.length * numPrins);
}

export default {
    iniPrinsArr,
    principalsSummToArr,
    principalsToArr
};
