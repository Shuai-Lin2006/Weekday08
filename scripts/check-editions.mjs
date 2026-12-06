import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import console from 'node:console';

function filesUnder(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(path) : [path];
  });
}

const bookMarkers = ['book_cet4', 'book_cet6', 'book_kaoyan'];

for (const edition of ['free', 'public', 'full']) {
  const output = `dist/editions/${edition}`;
  const result = spawnSync(
    process.execPath,
    ['node_modules/vite/bin/vite.js', 'build', '--outDir', output],
    {
      env: { ...process.env, VITE_EDITION: edition },
      stdio: 'inherit',
    },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
  const files = filesUnder(output);
  const contents = files.map((path) => [path, readFileSync(path)]);

  for (const marker of bookMarkers) {
    const matches = contents.filter(
      ([path, file]) => path.includes(marker) || file.includes(marker),
    );
    assert.equal(matches.length > 0, edition !== 'free', `${edition} marker: ${marker}`);
  }

  const examChunks = files.filter((file) => /\/assets\/exam-[a-z0-9]+-.*\.js$/.test(file));
  assert.deepEqual(
    examChunks.map((file) => /exam-([a-z0-9]+)-/.exec(file)[1]).sort(),
    edition === 'full' ? ['cet4', 'cet6', 'kaoyan'] : [],
  );

  const openChunks = files.filter((file) => /\/assets\/open-lexicon-.*\.js$/.test(file));
  assert.equal(openChunks.length, edition === 'public' ? 1 : 0, `${edition} open-lexicon chunk`);

  if (edition !== 'full') {
    for (const restricted of ['r9-frozen-2026-12-05', 'R5 supplied source']) {
      assert.ok(
        !contents.some(([, file]) => file.includes(restricted)),
        `Unlicensed full lexicon marker leaked into ${edition}: ${restricted}`,
      );
    }
  }

  for (const marker of [
    'after-the-last-bus',
    '雨中的修理间',
    '#/features',
    '#/flow',
    '#/story',
    '#/me/settings',
    'sourceOccurrences',
    'numberGaps',
    'wordRaw',
    'VOCAB_UNCERTAIN',
    'editorial_verified',
    'OCCURRENCE_MAPPING',
    'pending_editorial',
  ]) {
    assert.ok(
      !contents.some(([, file]) => file.includes(marker)),
      `Excluded data or route reached ${edition}: ${marker}`,
    );
  }

  const serviceWorker = readFileSync(join(output, 'sw.js'), 'utf8');
  for (const [path] of contents) {
    if (path.startsWith(join(output, 'assets'))) {
      assert.ok(
        serviceWorker.includes(path.slice(output.length + 1)),
        `Missing precache entry for ${path}`,
      );
    }
  }

  if (edition !== 'public') {
    assert.ok(contents.some(([, file]) => file.includes('book_free_trial')));
  }
  console.log(`Edition isolation verified: ${edition}, ${files.length} files`);
}
