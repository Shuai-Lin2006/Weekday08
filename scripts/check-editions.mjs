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

const markers = [
  'w_maintain.s2',
  'after-the-last-bus',
  'nevertheless',
  'interdisciplinary',
  'book_cet4',
  'book_cet6',
  'book_kaoyan',
  'book_gaokao',
  'book_zhongkao',
];

for (const edition of ['free', 'full']) {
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
  for (const marker of markers) {
    const matches = contents.filter(
      ([path, file]) => path.includes(marker) || file.includes(marker),
    );
    assert.equal(matches.length > 0, edition === 'full', `${edition} marker: ${marker}`);
  }
  const examChunks = files.filter((file) => /\/assets\/exam-[a-z0-9]+-.*\.js$/.test(file));
  assert.equal(examChunks.length, edition === 'full' ? 5 : 0);
  for (const marker of [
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
      `Audit data reached ${edition}: ${marker}`,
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
  assert.ok(contents.some(([, file]) => file.includes('book_free_trial')));
  assert.ok(contents.some(([, file]) => file.includes('雨中的修理间')));
  console.log(`Edition isolation verified: ${edition}, ${files.length} files`);
}
