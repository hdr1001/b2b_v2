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

import { createAddrObj, fldToLabel } from '../../utils.js';
import { isObjectEmpty, objToArr } from '../../../utils.js';

//Initialize the custom principals array
function iniCorpLinks(corporateLinkage) {
    const corpLinks = {
        gblUlt: null,
        domUlt: null,
        oneLevelUp: null
    };

    if(!corporateLinkage || isObjectEmpty(corporateLinkage)) return corpLinks;

    //Create the global ultimate object
    corpLinks.gblUlt = createAddrObj(corporateLinkage.globalUltimate?.primaryAddress);

    corpLinks.gblUlt.duns = corporateLinkage.globalUltimate?.duns;
    corpLinks.gblUlt.name = corporateLinkage.globalUltimate?.primaryName;

    //Create the domestic ultimate object
    corpLinks.domUlt = createAddrObj(corporateLinkage.domesticUltimate?.primaryAddress);

    corpLinks.domUlt.duns = corporateLinkage.domesticUltimate?.duns;
    corpLinks.domUlt.name = corporateLinkage.domesticUltimate?.primaryName;

    //Create the oneLevelUp object (i.e. HQ or parent)
    let olu = corporateLinkage.parent, oluIsHQ = false;

    if(!olu || isObjectEmpty(olu)) {
        if(corporateLinkage.headQuarter && !isObjectEmpty(corporateLinkage.headQuarter)) {
            olu = corporateLinkage.headQuarter;
            oluIsHQ = true;
        }
        else throw new Error('One level up linkage is neither parent nor HQ, 🤔');
    }

    corpLinks.oneLevelUp = createAddrObj(olu.primaryAddress);
    corpLinks.oneLevelUp.duns = olu.duns;
    corpLinks.oneLevelUp.name = olu.primaryName;
    corpLinks.oneLevelUp.hq = oluIsHQ;

    return corpLinks;
}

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

export default {
    iniCorpLinks,
    corpLinkageToArr
};
