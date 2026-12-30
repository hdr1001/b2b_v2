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
