// Shared seeded vectors: every section uses a FRESH generator(seed, locale)
// and must deep-equal test/vectors.json exactly.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createGenerator } from '../../packages/js/src/index.js';

const vectors = JSON.parse(
  readFileSync(new URL('../vectors.json', import.meta.url), 'utf8')
);

const SECTION_METHODS = {
  persons: 'person',
  products: 'product',
  phones: 'phone',
  addresses: 'address',
  orders: 'order',
  ibans: 'iban',
  vatNumbers: 'vatNumber',
  nationalIds: 'nationalId',
  reviews: 'review',
  companies: 'company',
  stores: 'store',
  hijriDates: 'hijriDate',
};

const GROUPS = [
  ['seed42SA', 42, 'ar-SA'],
  ['seed7EG', 7, 'ar-EG'],
];

for (const [group, seed, locale] of GROUPS) {
  for (const [section, expected] of Object.entries(vectors[group])) {
    test(`vectors ${group}.${section} (${expected.length} rows)`, () => {
      const gen = createGenerator({ seed, locale });
      const method = SECTION_METHODS[section];
      const got = expected.map(() => gen[method]());
      assert.deepEqual(got, expected);
    });
  }
}

test('determinism: same seed + locale reproduces the same mixed sequence', () => {
  const run = () => {
    const gen = createGenerator({ seed: 123, locale: 'ar-EG' });
    return [gen.person(), gen.product(), gen.order(), gen.iban(), gen.review(), gen.hijriDate()];
  };
  assert.deepEqual(run(), run());
});

test('determinism: different seed produces a different sequence', () => {
  const a = createGenerator({ seed: 1, locale: 'ar-SA' });
  const b = createGenerator({ seed: 2, locale: 'ar-SA' });
  const seqA = Array.from({ length: 5 }, () => a.person());
  const seqB = Array.from({ length: 5 }, () => b.person());
  assert.notDeepEqual(seqA, seqB);
});

test('unsupported locale throws', () => {
  assert.throws(() => createGenerator({ seed: 1, locale: 'en-US' }), RangeError);
});

test('generate() bulk kinds return the requested count', () => {
  const gen = createGenerator({ seed: 9, locale: 'ar-SA' });
  for (const kind of ['persons', 'products', 'orders', 'addresses', 'reviews', 'companies', 'stores']) {
    assert.equal(gen.generate(kind, 4).length, 4, kind);
  }
  assert.throws(() => gen.generate('widgets', 1), RangeError);
});

test('CJS dist build matches the ESM vectors', () => {
  const require = createRequire(import.meta.url);
  const cjs = require('../../packages/js/dist/index.cjs');
  const gen = cjs.createGenerator({ seed: 42, locale: 'ar-SA' });
  assert.deepEqual(
    [gen.person(), gen.person(), gen.person()],
    vectors.seed42SA.persons
  );
  assert.equal(typeof cjs.toJSON, 'function');
  assert.equal(typeof cjs.toCSV, 'function');
  assert.equal(typeof cjs.toSQL, 'function');
});
