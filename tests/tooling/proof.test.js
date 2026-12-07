import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';

test('npm run proof schreibt einen PNG-Screenshot nach proof/', () => {
  const file = 'proof/tooling-selftest.png';
  rmSync(file, { force: true });
  const stdout = execFileSync(
    'node',
    ['scripts/proof.js', '/', '--name', 'tooling-selftest', '--wait', '500'],
    { encoding: 'utf8', timeout: 60000 },
  );
  assert.match(stdout, /proof: proof\/tooling-selftest\.png/);
  const png = readFileSync(file);
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.ok(png.length > 10000, `Screenshot zu klein: ${png.length} Bytes`);
  rmSync(file);
});

test('npm run proof bricht bei ungültigem --wait vor dem Browserstart ab', () => {
  for (const wait of ['abc', '-5', '', ' ']) {
    const r = spawnSync('node', ['scripts/proof.js', '/', `--wait=${wait}`], { encoding: 'utf8', timeout: 10000 });
    assert.equal(r.status, 2, `--wait ${wait}: ${r.stderr}`);
    assert.match(r.stderr, /--wait braucht Millisekunden/);
  }
});
