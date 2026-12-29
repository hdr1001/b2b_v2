// *********************************************************************
//
// Collection of shared utilities for processing D&B data
// JavaScript code file: utils.js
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

import { ElemLabel } from '../../../src/share/elemLabel.js';
import { isObject } from '../utils.js';
import consts from './dbs/consts.js';

//Right size an array to a specific length
const rightSizeArr = (arr, targetLen) => {
    if(!Array.isArray(arr)) throw new Error('Parameter arr must be an array');

    if(!Number.isInteger(targetLen) || targetLen < -1) {
        throw new Error('Parameter targetLen must be a non-negative integer, 0 or -1')
    }

    //Return the array if it contains the exact number of elements requested
    //or if targetLen is -1 (i.e. return all available elements)
    if(targetLen === -1 || arr.length === targetLen) return arr;

    //Slice the array if it contains more than or the exact number of tradestyles requested
    if(arr.length > targetLen) return arr.slice(0, targetLen);

    //At this point, arr.length < targetLen must be true
    //Pad the returned array with empty array elements
    return arr.concat(new Array(targetLen - arr.length).fill(null));
};

//Field to label
const fldToLabel = (fld, labelSize, prefix) => {
    let lbl;

    //If a field is a compound field (i.e. contains an underscore), split it into its
    //components and generate a label for each component, then join the labels with a space
    if(fld.includes('_')) {
        lbl = fld.split('_').map( fldPart => consts.labels[fldPart][labelSize] ).join(' ');
    }
    else {
        lbl = consts.labels[fld][labelSize];
    }

    //Do not include the prefix if it is already part of the label
    if(lbl.startsWith(prefix)) prefix = '';

    return prefix ? `${prefix} ${lbl}` : lbl;
};

//Generate a label array
const labelArr = (sLabel, numRepeat = 1) => new Array(numRepeat === -1 ? 1 : numRepeat).fill().map((elem, idx) => new ElemLabel(sLabel, numRepeat > 1 ? idx + 1 : null).toString());

//Generate an array of labels for multiple labels passed in as an array
const multLabelArr = (arrLabels, numRepeat) => {
    if(!(Array.isArray(arrLabels) && arrLabels.length)) throw new Error('Parameter arrLabels must be an array and contain at least one element');

    let retArr = new Array(arrLabels.length)
        .fill()
        .map((elem, idx) => labelArr( arrLabels[idx], numRepeat ));

    //Transpose the array of arrays
    retArr = retArr[0].map((_, colIdx) => retArr.map( row => row[colIdx] ));

    //Flatten before returning
    return retArr.flat();
};

//Create an address object from a D&B address object. The address passed in is expected
//to have a structure this: { lbl: <label>, addr: <address object> }. The label is used
//to determine which fields are relevant for the address object.
const createAddrObj = addr => {
    //Note that the multilingual address objects are delivered in arrays.
    //This function expects parameter addr to be an object. An error will
    //be thrown if the argumnent passed in is not an object (null is not
    //considered valid either). So, when invoking this function, please
    //know that some prep work might be necessary. See method addrsToArr
    //for an example.
    if(!isObject(addr.addr)) throw new Error('Parameter addr must be an object');

    //Destruct the address object
    const { language, writingScript, addressCountry, continentalRegion, addressLocality,
        minorTownName, addressRegion, addressCounty, streetAddress, postalCode, postalCodePosition,
        streetNumber, streetName, postOfficeBox, isRegisteredAddress, latitude, longitude,
        geographicalPrecision //postalRoute, standardAddressCodes & statisticalArea not implemented
    } = addr.addr;

    const objAddr = { lbl: addr.lbl };

    //Relevant for all addresses. I.e. primary, registered, mailing, multilingual (prim & reg) and linkage
    if(streetAddress?.line1) objAddr.line1 = streetAddress.line1;
    if(streetAddress?.line2) objAddr.line2 = streetAddress.line2;
    objAddr.custLine1 = (() => {
        if(streetAddress?.line1) {
            return streetAddress.line1
        }

        if(streetAddress?.streetName && streetAddress?.streetNumber) {
            return `${streetAddress.streetName} ${streetAddress.streetNumber}`
        }

        if(postOfficeBox?.postOfficeBoxNumber) {
            return `Pobox ${postOfficeBox.postOfficeBoxNumber}`
        }

        return '';
    })();

    if(postalCode) objAddr.postalCode = postalCode;

    if(addressLocality?.name) objAddr.town = addressLocality.name;

    if(addressRegion?.abbreviatedName) objAddr.region_abbr = addressRegion.abbreviatedName; //Not in the multilingual addresses
    if(addressRegion?.name) objAddr.region = addressRegion.name;

    if(addressCountry?.isoAlpha2Code) objAddr.country_iso = addressCountry.isoAlpha2Code;
    if(addressCountry?.name) objAddr.country = addressCountry.name;

    if(continentalRegion?.name) objAddr.continent = continentalRegion.name;

    if(language?.description) objAddr.lang = language.description; //Not in linkage addresses

    //Only in a primary, registered, mailing or multilingual primary address
    if(
        objAddr.lbl === consts.objs.addr.prim.lbl || objAddr.lbl === consts.objs.addr.reg.lbl ||
        objAddr.lbl === consts.objs.addr.mail.lbl || objAddr.lbl === consts.objs.addr.utf8Prim.lbl
    ) {
        if(streetNumber) objAddr.street_num = streetNumber;
        if(streetName) objAddr.street_name = streetName;
        if(addressCounty?.name) objAddr.county = addressCounty.name;
        if(minorTownName) objAddr.minor_town = minorTownName;

        //Only in primary, registered or mailing
        if(objAddr.lbl !== consts.objs.addr.utf8Prim.lbl) {
            if(postOfficeBox?.postOfficeBoxNumber) objAddr.poBox = postOfficeBox?.postOfficeBoxNumber;
            if(postalCodePosition?.dnbCode) objAddr.postalCode_pos = postalCodePosition.dnbCode;
        }

        //Only in primary
        if(objAddr.lbl === consts.objs.addr.prim.lbl) {
            if(isRegisteredAddress) objAddr.is_reg_addr = isRegisteredAddress;
            if(addressRegion?.isoSubDivisionName) objAddr.region_iso_name = addressRegion.isoSubDivisionName;
            if(addressRegion?.isoSubDivisionCode) objAddr.region_iso_code = addressRegion.isoSubDivisionCode;
            if(geographicalPrecision?.description) objAddr.precis = geographicalPrecision?.description;
            if(latitude) objAddr.lat = latitude;
            if(longitude) objAddr.long = longitude;
        }

        //Only in registered
        if(objAddr.lbl === consts.objs.addr.reg.lbl) {
            if(streetAddress?.line3) objAddr.line1 = streetAddress.line3;
            if(streetAddress?.line4) objAddr.line2 = streetAddress.line4;
        }
    }

    //Only in multilingual addresses
    if(objAddr.lbl === consts.objs.addr.utf8Prim.lbl || objAddr.lbl === consts.objs.addr.utf8Reg.lbl) {
        if(writingScript?.description) objAddr.script = writingScript.description;
    }

    return objAddr;
};

export {
    rightSizeArr,
    fldToLabel,
    labelArr,
    multLabelArr,
    createAddrObj
};
