import { pipeline } from 'stream/promises';
import { createWriteStream } from 'node:fs';
import { readFile, opendir } from 'node:fs/promises';
import path from 'node:path';
import { EOL } from 'node:os';
import { Transform } from 'node:stream';
import DplDBs from '../dnb/dbs/std/DplDBs.js';
import consts from '../dnb/dbs/consts.js';

const inpDir = '/home/hdr1001/dev/B2B/backend/io/out/verif';
const outFile = './out.txt';

//Generator function to yield file paths
async function* generateFilePaths(dir) {
    //Open the directory using the Node.js opendir function, which returns a directory handle.
    //The handle is an async iterable that yields Dirent objects representing the entries in
    //the directory. The for-await-of loop is used to iterate over the entries and check if
    //they are files with a .json extension. If so, the full path is yielded using path.join.
    const fsDir = await opendir(dir);

    try {
        for await (const entry of fsDir) {
            if (entry.isFile() && entry.name.endsWith('.json')) {
                yield path.join(dir, entry.name)
            }
        }
    }
    finally {
        await fsDir.close().catch(() => {})
    }
}

//Generator function of data block objects
async function* generateDBs(iterFilePaths, stats) {
    for await (const filePath of iterFilePaths) {
        try {
            const rawDplDB = await readFile( filePath );

            const dbs = new DplDBs(rawDplDB);

            yield dbs;

            stats.success++;
        }
        catch(err) {
            console.error(err.message);

            stats.error++;
        }
    }
}

class FlattenDplDBs extends Transform {
    constructor(options = {}) {
        //Pass objectMode: true to the parent class
        super({ ...options, objectMode: true });
    }

    _transform(dbs, encoding, callback) {
        try {
            const row = [
                //dbs.map121.inqDuns, //Inquiry DUNS

                //Common data-elements
                dbs.map121.duns,
                dbs.map121.primaryName,
                //dbs.map121.countryISO,

                //Company information
                ...dbs.tradeStylesToArr(1), //Include one tradestyle name

                dbs.map121.startDate,

                dbs.map121.opStatus, //Active or OOB
                dbs.map121.opStatusDate,

                ...dbs.addrsToArr( //Primary address
                    [ consts.objs.addr.prim ],
                    [ 'line1' , 'line2', 'town', 'region', 'region_abbr', 'country_iso', 'postalCode', 'lat', 'long' ],
                ),

                ...dbs.addrsToArr( //Mail address
                    [ consts.objs.addr.mail ],
                    [ 'custLine1',/* 'poBox', */ 'town', 'region', 'region_abbr', 'country_iso', 'postalCode' ],
                ),

                ...dbs.regNumsToArr( //Preferred, LEI or other
                    [ 'regNum', 'desc', 'prio' ],
                    { solely: [ 0, 2, 3 ] },
                    2
                ),

                ...dbs.regNumsToArr( //VAT numbers
                    [ 'regNum', 'desc', 'isVAT' ],
                    { solely: [ 1 ] },
                    1
                ),

                ...dbs.telsToArr(1), //Included one telephone number

                ...dbs.indsCodesToArr( //SIC 87
                    [ 'code', 'desc' ],
                    { solely: [ 399 ] },
                    6
                ),

                ...dbs.indsCodesToArr( //NACE v2.1
                    [ 'code' ],
                    { solely: [ 43665 ] },
                    6
                ),

                ...dbs.finsToYrlyRevUsdArr( //Yearly revenue in USD
                    [ 'finStmt_to_date', 'finStmt_infoScope', 'finStmt_reliab', 'finStmt_unit', 'amt' ],
                    { 
                        reliab: { prios: consts.prios.reliability },
                        infoScope: { prios: consts.prios.infoScope }
                    },
                    1
                ),

                ...dbs.numEmplToArr( //individual, HQ & empl here (prefer estimated over modelled)
                    [ 'value', 'reliab', 'infoScope', 'date' ], 
                    {
                        reliab: { solely: [], prios: [ 9092, 9093, 9094 ] },
                        infoScope: { solely: [ 9066, 9068, 36430 ], prios: consts.prios.infoScope }
                    },
                    1,
                ),

                ...dbs.numEmplToArr( //consolidated, empl total (prefer estimated over modelled)
                    [ 'value', 'reliab', 'infoScope', 'date' ], 
                    {
                        reliab: { solely: [], prios: [ 9092, 9093, 9094 ] },
                        infoScope: { solely: [ 9067, 36429 ], prios: consts.prios.infoScope }
                    },
                    1,
                ),

                dbs.map121.SMB,

                ...dbs.lglFormsToArr( //Three levels of legal form
                    [ consts.objs.lglForm.tbl197, consts.objs.lglForm.tbl750, consts.objs.lglForm.tbl4 ],
                    [ 'code', 'desc' ]
                ),

                //dbs.org.investigationDate, //Date last investigation

                //Hierarchies & Connections
                dbs.org.corporateLinkage?.globalUltimateFamilyTreeMembersCount, //Member count

                //dbs.hasFamTreeRole(12775), //Is global ultimate

                ...dbs.corpLinkageRolesToArr( //Most prominent family tree role
                    [ 'desc' ],
                    1
                ),

                ...dbs.corpLinkageToArr( //HQ or parent details
                    [ consts.objs.linkLvl.oneLevelUp ],
                    [ 'duns', 'name', 'hq', 'postalCode', 'town', 'region_abbr', 'country_iso' ],
                ),

                ...dbs.corpLinkageToArr( //Domestic and global ultimate details
                    [ consts.objs.linkLvl.domUlt, consts.objs.linkLvl.gblUlt ],
                    [ 'duns', 'name', 'postalCode', 'town', 'region_abbr', 'country_iso' ],
                ),

                //Principals & Contacts
                ...dbs.principalsSummToArr( //List the Principals summary details
                    [ 'count', 'other_assn_count', 'inact_assn_count', 'fav_inact_assn_count',
                         'unfav_inact_assn_count', 'detr_prin_count', 'detr_prin_perc' ]
                ),

                ...dbs.principalsToArr( //List the Principals details
                    [ 'name', 'utf8_name', 'assn_start_date', 'gender', 'titles' , 'mgmt_resp', 'most_senior',
                        'type', 'duns', 'birthdate', 'birth_addr', 'res_country_iso', 'tel', 'natl', 'sign_auth' ],
                    3
                ),

                dbs.transactionTimestamp(),
                dbs.respStatusOk,
            ];

            //Push the row down the pipeline
            this.push(row);

            //Signal that we are done with this object
            callback();
        }
        catch(err) {
            callback(err)
        }
    }
}

//Create a "Stringifier" Transform. A writeStream expects strings/
//buffers, not objects
const stringifier = new Transform({
   writableObjectMode: true,

   transform(arr, enc, cb) {
      // Convert array to a pipe delimited string
      this.push(arr.map( elem => elem === null || elem === undefined ? '' : elem ).join('|') + EOL);

      cb();
   }
});

async function execPipeline() {
    const jobStats = { success: 0, error: 0 };

    try {
        await pipeline(
            generateFilePaths(inpDir),
            fp => generateDBs(fp, jobStats),
            new FlattenDplDBs,
            stringifier,
            createWriteStream(outFile)
        );

        console.log(`Pipeline completed. Success = ${jobStats.success}, errors = ${jobStats.error}`);
    }
    catch(err) {
        console.error('Pipeline failed: ', err);

        process.exitCode = 1;
    }
}

execPipeline();

/* Header
duns|name|ts_name|strt_date|op_status|op_status_date|
addr_line1|addr_line2|addr_town|addr_region|addr_region_abbr|addr_country_iso|addr_postalCode|addr_lat|addr_long|
mail_addr_custLine1|mail_addr_town|mail_addr_region|mail_addr_region_abbr|mail_addr_country_iso|mail_addr_postalCode|
regNum_1|desc_1|prio_1|regNum_2|desc_2|prio_2|regNum_3|desc_3|isVAT_3|tel|
SIC_1_code|SIC_1_desc|SIC_2_code|SIC_2_desc|SIC_3_code|SIC_3_desc|SIC_4_code|SIC_4_desc|SIC_5_code|SIC_5_desc|SIC_6_code|SIC_6_desc|
NACE_1|NACE_2|NACE_3|NACE_4|NACE_5|NACE_6|
finStmt_to_date|finStmt_infoScope|finStmt_reliab|finStmt_unit|yrly_rev|
num_empl_value|num_empl_reliab|num_empl_infoScope|num_empl_date|
cons_num_empl_value|cons_num_empl_reliab|cons_num_empl_infoScope|cons_num_empl_date|SMB|
lgl_form_code_197|lgl_form_desc_197|lgl_form_code_750|lgl_form_desc_750|lgl_form_code_4|lgl_form_desc_4|
fam_tree_count|most_prominent_ft_role|
olu_duns|olu_name|olu_hq|olu_postalCode|olu_town|olu_region_abbr|olu_country_iso|
dom_ult_duns|dom_ult_name|dom_ult_postalCode|dom_ult_town|dom_ult_region_abbr|dom_ult_country_iso|
gbl_ult_duns|gbl_ult_name|gbl_ult_postalCode|gbl_ult_town|gbl_ult_region_abbr|gbl_ult_country_iso|
prins_count|prins_other_assn_count|prins_inact_assn_count|prins_fav_inact_assn_count|prins_unfav_inact_assn_count|
prins_detr_prin_count|prins_detr_prin_perc|
prin_01_name|prin_01_utf8_name|prin_01_assn_start_date|prin_01_gender|prin_01_titles|prin_01_mgmt_resp|
prin_01_most_senior|prin_01_type|prin_01_duns|prin_01_birthdate|prin_01_birth_addr|prin_01_res_country_iso|
prin_01_tel|prin_01_natl|prin_01_sign_auth|
prin_02_name|prin_02_utf8_name|prin_02_assn_start_date|prin_02_gender|prin_02_titles|prin_02_mgmt_resp|
prin_02_most_senior|prin_02_type|prin_02_duns|prin_02_birthdate|prin_02_birth_addr|prin_02_res_country_iso|
prin_02_tel|prin_02_natl|prin_02_sign_auth|
prin_03_name|prin_03_utf8_name|prin_03_assn_start_date|prin_03_gender|prin_03_titles|prin_03_mgmt_resp|
prin_03_most_senior|prin_03_type|prin_03_duns|prin_03_birthdate|prin_03_birth_addr|prin_03_res_country_iso|
prin_03_tel|prin_03_natl|prin_03_sign_auth|
trans_date|trans_ok
*/
