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

import { createAddrObj } from '../../utils.js';
import { isObjectEmpty } from '../../../utils.js';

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

    corpLinks.gblUlt.duns = corporateLinkage.globalUltimate?.duns;
    corpLinks.gblUlt.name = corporateLinkage.globalUltimate?.primaryName;

    //Create the oneLevelUp object (i.e. HQ or parent)
    let olu = corporateLinkage.parent;

    if(!olu || isObjectEmpty(olu)) {
        olu = corporateLinkage.headQuarter || {};
        olu.hq = true;
    }

    corpLinks.oneLevelUp = createAddrObj(olu.primaryAddress);
    corpLinks.oneLevelUp.duns = olu.duns;
    corpLinks.oneLevelUp.name = olu.primaryName;

    return corpLinks;
}

export default {
    iniCorpLinks
};
