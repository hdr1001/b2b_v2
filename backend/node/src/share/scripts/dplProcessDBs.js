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
                dbs.map121.inqDuns,

                dbs.map121.duns,
                dbs.map121.primaryName,

                ...dbs.tradeStylesToArr(1),

                dbs.map121.startDate,

                dbs.map121.opStatus,
                dbs.map121.opStatusDate,

                ...dbs.addrsToArr(
                    [ consts.objs.addr.prim ],
                    [ 'line1' , 'line2', 'town', 'region', 'region_abbr', 'country_iso', 'postalCode', 'lat', 'long' ],
                ),

                ...dbs.addrsToArr(
                    [ consts.objs.addr.mail ],
                    [ 'line1', 'poBox', 'town', 'region', 'region_abbr', 'country_iso', 'postalCode' ],
                ),

                dbs.map121.SMB,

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
