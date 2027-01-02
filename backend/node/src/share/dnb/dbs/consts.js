// *********************************************************************
//
// D&B Direct+ Data Blocks constants
// Code file: consts.js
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

//Application constants
const consts = {
    labelSize: { small: 0, medium: 1, large: 2 },
    labels: {
        map121: { //label values 
            //inquiry detail
            inqDuns: ['inq DUNS', 'inquiry DUNS', 'inquiry DUNS number'],
            tradeUp: ['trade up', 'trade up', 'trade up'],
            custRef: ['cust ref', 'customer reference', 'customer reference'],

            //Common data-elements
            duns:        ['DUNS', 'DUNS', 'DUNS number'],
            primaryName: ['bus nme', 'business name', 'business name'],
            countryISO:  ['ctry ISO', 'country ISO code', 'country ISO alpha-2 code'],

            //Company information data-elements
            opStatus:     ['op status', 'operating status', 'operating status'],
            opStatusDate: ['op status date', 'operating status date', 'operating status date'],
            startDate:    ['start date', 'start date', 'start date'],
            SMB:          ['ent size', 'entity size', 'entity size'],
            dfltCurr:     ['dflt curr', 'default currency', 'default currency'],
            lei:          ['LEI', 'LEI', 'legal entity identifier'],
            marketable:   ['marketable', 'marketable', 'is marketable']
        },
        summary: new Map([
            [ 0, ['summ', 'summary', 'summary'] ],
            [ 32456, ['profile', 'short profile', 'short profile'] ],
            [ 32463, ['fin perf', 'fin performance summ', 'financial performance summary'] ],
            [ 32469, ['strategic', 'strategic summ', 'strategic summary'] ],
            [ 32461, ['op', 'operational summ', 'operational summary'] ],
            [ 33960, ['hist', 'history', 'history'] ],
            [ 32468, ['sales mktg', 'sales & marketing summ', 'sales and marketing summary'] ],
            [ 32464, ['geo reach', 'geographical reach', 'geographical reach'] ]
        ]),
        respStatusOk: ['resp ok', 'response ok', 'response status okay'],
        transactionTimestamp: ['ts', 'transaction ts', 'transaction timestamp'],
        tradeStyle: ['trdg style', 'tradestyle', 'tradestyle'],
        email: ['email', 'email addr', 'email address'],
        tel: ['tel', 'telephone', 'telephone number'],
        act: ['act', 'activity', 'activity'],
        desc: [ 'desc', 'description', 'description'],
        txt: [ 'txt', 'text', 'text' ],
        regNum: ['reg num', 'registration num', 'registration number'],
        isVAT: [ 'is VAT', 'is VAT', 'is value added tax num'],
        prio: [ 'prio', 'priority', 'priority'],
        isPref: [ 'is pref', 'is preferred', 'is preferred'],
        type: [ 'type', 'type', 'type'],
        class: [ 'class', 'class', 'class'],
        isVAT: [ 'is VAT', 'is VAT', 'is value added tax' ],
        regLoc: [ 'reg loc', 'registration loc', 'registration location'],
        summ: [ 'summ', 'summary', 'summary' ],
        stockExch: [ 'exch', 'stock exch', 'stock exchange' ],
        name: [ 'name', 'name', 'name' ],
        country: [ 'ctry', 'country', 'country' ],
        iso:  ['ISO', 'ISO', 'ISO'],
        continent: [ 'continent', 'continent', 'continent' ],
        ticker: [ 'ticker', 'ticker', 'ticker symbol' ],
        lang: [ 'lang', 'language', 'language' ],
        prim: [ 'prim', 'primary', 'primary' ],
        reg: [ 'reg', 'registered', 'registered' ],
        mail: [ 'mail', 'mail', 'mail' ],
        code: [ 'code', 'code', 'code' ],
        script: [ 'script', 'script', 'script' ],
        inds: [ 'inds', 'industry', 'industry' ],
        finStmt: [ 'fin stmt', 'fin statement', 'financial statement' ],
        to: [ 'to', 'to', 'to' ],
        date: [ 'date', 'date', 'date' ],
        infoScope: [ 'info scope', 'information scope', 'information scope' ],
        reliab: [ 'reliab', 'reliability', 'reliability' ],
        yrlyRev: [ 'yrly rev', 'yearly revenue', 'yearly revenue' ],
        amt: [ 'amt', 'amount', 'amount' ],
        curr: [ 'curr', 'currency', 'currency' ],
        unit: [ 'unit', 'unit', 'unit' ],
        formatted: [ 'formatted', 'formatted', 'formatted' ],
        town: [ 'town', 'town', 'town' ],
        minor: [ 'mnr', 'minor', 'minor' ],
        region: [ 'region', 'region', 'region' ],
        postalCode: [ 'postal code', 'postal code', 'postal code' ],
        street: [ 'street', 'street', 'street' ],
        num: [ 'num', 'number', 'number' ],
        line1: [ 'line 1', 'line 1', 'line 1' ],
        line2: [ 'line 2', 'line 2', 'line 2' ],
        line3: [ 'line 3', 'line 3', 'line 3' ],
        line4: [ 'line 4', 'line 4', 'line 4' ],
        county: [ 'county', 'county', 'county' ], 
        addr: [ 'addr', 'address', 'address' ],
        lat: [ 'lat', 'latitude', 'latitude' ],
        long: [ 'long', 'longitude', 'longitude' ],
        abbr: [ 'abbr', 'abbreviated', 'abbreviated' ],
        pos: [ 'pos', 'position', 'position' ],
        is: [ 'is', 'is', 'is' ],
        reg: [ 'reg', 'registered', 'registered' ],
        poBox: [ 'poBox', 'poBox', 'post office box' ],
        lglForm: [ 'lgl form', 'legal form', 'legal form'],
        high: [ 'high', 'high', 'high' ],
        norm: [ 'norm', 'normalized', 'normalized' ],
        res: [ 'res', 'resolution', 'resolution' ],
        value: [ 'value', 'value', 'value' ],
        empl: [ 'empl', 'employee', 'employee'],
        duns: ['DUNS', 'DUNS', 'DUNS number'],
        corpSize: ['corp size', 'corporate size', 'corporate size'],
        dom: [ 'dom', 'domestic', 'domestic' ],
        gbl: [ 'gbl', 'global', 'global' ],
        ult: [ 'ult', 'ultimate', 'ultimate' ],
        utf8: [ 'utf8', 'UTF-8', 'UTF-8' ],
        birthdate: [ 'bdate', 'birthdate', 'birthdate' ],
        first: [ 'first', 'first', 'first' ],
        middle: [ 'middle', 'middle', 'middle' ],
        last: [ 'last', 'last', 'last' ],
        pre: [ 'pre', 'prefix', 'prefix' ],
        suff: [ 'suff', 'suffix', 'suffix' ],
        assn: [ 'assn', 'association', 'association' ],
        sign: [ 'sign', 'signing', 'signing' ],
        start: [ 'start', 'start', 'start' ],
        auth: [ 'auth', 'authority', 'authority' ],
        most: [ 'most', 'most', 'most' ],
        senior: [ 'senior', 'senior', 'senior' ],
        natl: [ 'natl', 'nationality', 'nationality' ],
        gender: [ 'gender', 'gender', 'gender' ],
        resp: [ 'resp', 'responsibility', 'responsibility' ],
        area: [ 'area', 'area', 'area' ],
        bkr: [ 'bkr', 'bankruptcy', 'bankruptcy' ],
        hist: [ 'hist', 'history', 'history' ],
        dsq: [ 'dsq', 'disqualified', 'disqualified' ],
        titles: [ 'titles', 'titles', 'titles' ],
        mgmt: [ 'mgmt', 'management', 'management' ],
        birth: [ 'birth', 'birth', 'birth' ],
        res: [ 'res', 'residence', 'residence' ],
        prin: [ 'prin', 'principal', 'principal' ],
        one: [ 'one', 'one', 'one' ],
        lvl: [ 'lvl', 'level', 'level' ],
        up: [ 'up', 'up', 'up' ],
        precis: [ 'precis', 'precision', 'precision' ],
        hq: [ 'hq', 'headquarter', 'headquarter'],
        role: [ 'role', 'role', 'role' ],
        corp: [ 'corp', 'corporate', 'corporate' ],
        struct: [ 'struct', 'structure', 'structure' ],
        prinSumm: [ 'prin summ', 'principal summary', 'principal summary' ],
        count: [ 'count', 'count', 'count' ],
        other: [ 'other', 'other', 'other' ],
        inact: [ 'inact', 'inactive', 'inactive' ],
        fav: [ 'fav', 'favorable', 'favorable'],
        unfav: [ 'unfav', 'unfavorable', 'unfavorable'],
        detr: [ 'detr', 'detrimental', 'detrimental'],
        perc: [ 'perc', 'percentage', 'percentage' ]
    },
    prios: {
        summary: [ 32456, 32463, 32469, 32461, 33960, 32468, 32464 ], //Short profile, fin perf, strategy summary, ops summary, history, sales & marketing, geo reach 
        indsCodeClass: [ 43665, 29104, 3599, 399 ], //NACE v2.1, NACE v2, D&B Industry Code, SIC 87
        reliability: [ 9092, 9094, 9093 ], //Preferred reliability codes; actual, modelled, estimated
        infoScope: [ 9066, 9068, 9067, 36430, 36429 ], //individual, HQ, consolidated, empl here/total
        corpLinkageRoles: [ 12775, 12774, 12773, 9141, 9159, 12771, 12769, 9140, 12770, 9142 ] //global ult, domestic ult, parent, parent/HQ, subsidiary, HQ, branch, branch/division, division, single location
    },
    flds: {
        //Company information data-elements
        act: [ 'desc', 'lang_desc', 'lang_code' ],
        summary: [ 'desc', 'txt', 'prio' ],
        regNum: [ 'regNum', 'desc', 'type', 'class_desc', 'class', 'isVAT', 'prio', 'regLoc' ],
        stockExch: [ 'ticker', 'name', 'country', 'prio' ],
        utf8Name: [ 'name', 'lang_desc', 'lang_code', 'script_desc', 'script_code', 'prio' ],
        indsCode: [ 'code', 'desc', 'class_code', 'class_desc', 'class_prio', 'prio' ],
        numEmpl: [ 'value', 'reliab', 'reliab_prio', 'infoScope', 'infoScope_prio', 'date' ],
        yrlyRev: [ 'finStmt_to_date', 'finStmt_infoScope', 'finStmt_infoScope_prio', 'finStmt_reliab',
                        'finStmt_reliab_prio', 'finStmt_unit', 'amt', 'curr', 'formatted_amt' ],
        addr: [ 'street_num' , 'street_name', 'line1', 'line2', 'custLine1', 'town', 'minor_town', 'county', 
                    'region','region_abbr', 'region_iso_name', 'region_iso_code', 'country', 'country_iso', 
                    'continent', 'postalCode', 'postalCode_pos', 'poBox', 'lat', 'long', 'lang', 'precis' ],
        lglForm: [ 'code', 'desc' ],
        corpSize: [ 'value', 'curr', 'unit', 'reliab', 'infoScope' ],
        //Principals & Contacts data-elements
        prinSumm: [ 'count', 'other_assn_count', 'inact_assn_count', 'fav_inact_assn_count',
            'unfav_inact_assn_count', 'detr_prin_count', 'detr_prin_perc' ],
        prin: [
            //level 1 and 2 
            'name', 'first_name', 'middle_name', 'last_name', 'pre_name', 'suff_name',
                'utf8_name', 'utf8_first_name', 'utf8_last_name', 'utf8_name_lang', 'utf8_name_script',
                'assn_start_date', 'gender', 'titles' , 'mgmt_resp', 'most_senior', 'type', 'duns',

            //level 3
            'birthdate', 'birth_addr', 'res_country_iso', 'tel', 'natl', 'sign_auth', 'bkr_hist', 'dsq',
            'pos', 'assn', 'resp_area' 
        ],
        linkLvl: [
            //Entity attributes
            'duns', 'name', 'hq',

            //Address attributes
            'line1', 'line2', 'postalCode', 'town', 'region', 'region_abbr', 'country', 'country_iso',
            'continent'
        ],
        linkRole: [ 'desc', 'code', 'prio' ]
    },
    objs: {
        addr: {
            prim: { attr: [ 'primaryAddress' ], lbl: 'prim' },
            reg: { attr: [ 'registeredAddress' ], lbl: 'reg' },
            mail: { attr: [ 'mailingAddress' ], lbl: 'mail' },
            utf8Prim: { attr: [ 'multilingualPrimaryAddress' ], lbl: 'utf8_prim' },
            utf8Reg: { attr: [ 'multilingualRegisteredAddress' ], lbl: 'utf8_reg' },
        },
        lglForm: {
            tbl197: { attr: [ 'businessEntityType' ], lbl: 'high_norm' },
            tbl750: { attr: [ 'legalForm' ], lbl: 'norm' },
            tbl4: { attr: [ 'registeredDetails', 'legalForm' ], lbl: 'high_res' }
        },
        linkLvl: {
            gblUlt: { attr: [ 'gblUlt' ], lbl: 'gbl_ult'},
            domUlt: { attr: [ 'domUlt' ], lbl: 'dom_ult'},
            oneLevelUp: { attr: [ 'oneLevelUp' ], lbl: 'one_lvl_up'},
        }
    }
};

export default consts;
