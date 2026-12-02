// SPDX-License-Identifier: MIT
// main.ts — entry program for "The agent builds a game from one prompt"
// (make.fun bounty post-x-the-agent-builds-a-game-from-20261202-0800).
//
// The post on X is the entry. This program does one job: hand the house the
// post's address by copying POST.json from the repo root to the output dir,
// after checking it is a JSON object with a url string. The house then reads
// the post itself from X and scores its views and interactions.
//
// Local check, the way the grader runs it:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const repoRoot = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const postPath = join(repoRoot, 'POST.json');

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(postPath, 'utf8'));
} catch (err) {
  fail(`POST.json could not be read as JSON: ${(err as Error).message}`);
}

if (
  typeof parsed !== 'object' ||
  parsed === null ||
  typeof (parsed as { url?: unknown }).url !== 'string'
) {
  fail(
    'POST.json must be a JSON object with a "url" string, e.g. {"url": "https://x.com/<handle>/status/<id>"}',
  );
}

const postUrl = (parsed as { url: string }).url;
if (!/^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/\S+\/status\/\d+/.test(postUrl)) {
  fail(`POST.json url does not look like an X post address: ${postUrl}`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(postPath, join(outDir, 'POST.json'));
