// *********************************************************************
//
// Use a stream pipeline to read JSON files from a directory, 
// parse them, and process the resulting objects.
// Code file: json2txt.js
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

import { pipeline } from 'node:stream/promises';
import { opendir, readFile } from 'node:fs/promises';
import { setTimeout } from 'node:timers/promises';
import path from 'node:path';

const inputDir = path.resolve('/mnt/c/temp/test/data'); // Replace with your directory path
const MAX_FILES_PER_SEC = 100;
const MIN_INTERVAL_MS = 1000 / MAX_FILES_PER_SEC; // 100 ms

//Generator function to yield file paths
async function* generateFilePaths(dir) {
  //Open the directory using the Node.js opendir function, which returns a directory handle.
  //The handle is an async iterable that yields Dirent objects representing the entries in
  //the directory. The for-await-of loop is used to iterate over the entries and check if
  //they are files with a .json extension. If so, the full path is yielded using path.join.
  const fsDir = await opendir(dir);

  for await (const entry of fsDir) {
    if (entry.isFile() && entry.name.endsWith('.json')) yield path.join(dir, entry.name);
  }
}

//Test the generator function
const filePaths = generateFilePaths(inputDir);

filePaths.next()
  .then(first => {
    if(first.done) {
      console.log('No JSON files found in the directory.');
    }
    else {
      console.log(`First JSON file found: ${first.value}`);
    }
  }
);

console.log(await filePaths.next()); // This will log the first JSON file path found in the directory

/*
// 2. Rate limiter: paces items to at least `minIntervalMs` apart using Promises
async function* paceItems(source, minIntervalMs) {
  let nextAllowedAt = 0;

  for await (const item of source) {
    const now = Date.now();
    const targetTime = Math.max(now, nextAllowedAt);

    // Reserve the next slot before awaiting so pacing stays consistent
    nextAllowedAt = targetTime + minIntervalMs;

    const waitMs = targetTime - now;
    if (waitMs > 0) {
      await setTimeout(waitMs);
    }

    yield item;
  }
}

// 3. Resilient consumer / transformer: logs & skips read or JSON parse failures
async function* consumeJsonToObjectRefs(filePaths) {
  for await (const filePath of filePaths) {
    try {
      const raw = await readFile(filePath, 'utf8');
      const objRef = JSON.parse(raw);

      yield {
        source: filePath,
        data: objRef,
      };
    } catch (err) {
      const stage = err instanceof SyntaxError ? 'JSON.parse' : 'readFile';
      console.error(`[${stage}] Skipping "${filePath}":`, err.message);
    }
  }
}

// 4. Downstream consumer: receives valid object references only
const objectsById = new Map();

await pipeline(
  generateFilePaths(inputDir),
  (source) => paceItems(source, MIN_INTERVAL_MS),
  consumeJsonToObjectRefs,
  async function* (records) {
    for await (const { source, data } of records) {
      if (data && typeof data === 'object') console.log(data.organization?.primaryName);
    }
  }
);
*/