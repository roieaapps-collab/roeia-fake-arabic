// Identifier validity over large samples + exporter behavior.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGenerator, toJSON, toCSV, toSQL } from '../../packages/js/src/index.js';

const EG_GOV_CODES = new Set([
  '01', '02', '03', '04', '11', '12', '13', '14', '15', '16', '17', '18', '19',
  '21', '22', '23', '24', '25', '26', '27', '28', '29', '31', '32', '33', '34', '35',
]);

function ibanMod97Valid(iban) {
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let numeric = '';
  for (const ch of rearranged) {
    numeric += ch >= '0' && ch <= '9' ? ch : String(ch.charCodeAt(0) - 55);
  }
  let remainder = 0;
  for (const ch of numeric) remainder = (remainder * 10 + (ch.charCodeAt(0) - 48)) % 97;
  return remainder === 1;
}

function luhnValid(digits) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = digits.charCodeAt(digits.length - 1 - i) - 48;
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

function egNationalIdValid(id) {
  if (!/^\d{14}$/.test(id)) return false;
  const century = id[0];
  if (century !== '2' && century !== '3') return false;
  const year = (century === '2' ? 1900 : 2000) + Number(id.slice(1, 3));
  const month = Number(id.slice(3, 5));
  const day = Number(id.slice(5, 7));
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return false;
  }
  return EG_GOV_CODES.has(id.slice(7, 9));
}

test('1000 SA phones match ^05\\d{8}$', () => {
  const gen = createGenerator({ seed: 100, locale: 'ar-SA' });
  for (let i = 0; i < 1000; i++) assert.match(gen.phone(), /^05\d{8}$/);
});

test('1000 EG phones match ^(010|011|012|015)\\d{8}$', () => {
  const gen = createGenerator({ seed: 100, locale: 'ar-EG' });
  for (let i = 0; i < 1000; i++) assert.match(gen.phone(), /^(010|011|012|015)\d{8}$/);
});

test('200 SA IBANs are mod-97 valid with SA24 shape', () => {
  const gen = createGenerator({ seed: 200, locale: 'ar-SA' });
  for (let i = 0; i < 200; i++) {
    const iban = gen.iban();
    assert.match(iban, /^SA\d{22}$/);
    assert.ok(ibanMod97Valid(iban), iban);
  }
});

test('200 EG IBANs are mod-97 valid with EG29 shape', () => {
  const gen = createGenerator({ seed: 200, locale: 'ar-EG' });
  for (let i = 0; i < 200; i++) {
    const iban = gen.iban();
    assert.match(iban, /^EG\d{27}$/);
    assert.ok(ibanMod97Valid(iban), iban);
  }
});

test('200 SA national IDs are Luhn-valid, 10 digits, first digit 1/2', () => {
  const gen = createGenerator({ seed: 300, locale: 'ar-SA' });
  for (let i = 0; i < 200; i++) {
    const id = gen.nationalId();
    assert.match(id, /^[12]\d{9}$/);
    assert.ok(luhnValid(id), id);
  }
});

test('200 EG national IDs are structurally valid', () => {
  const gen = createGenerator({ seed: 300, locale: 'ar-EG' });
  for (let i = 0; i < 200; i++) {
    const id = gen.nationalId();
    assert.ok(egNationalIdValid(id), id);
  }
});

test('VAT numbers: SA is 15-digit 3…3, EG is 9 digits', () => {
  const sa = createGenerator({ seed: 400, locale: 'ar-SA' });
  const eg = createGenerator({ seed: 400, locale: 'ar-EG' });
  for (let i = 0; i < 200; i++) assert.match(sa.vatNumber(), /^3\d{13}3$/);
  for (let i = 0; i < 200; i++) assert.match(eg.vatNumber(), /^\d{9}$/);
});

test('toJSON round-trips and is pretty-printed', () => {
  const gen = createGenerator({ seed: 5, locale: 'ar-SA' });
  const rows = gen.generate('products', 3);
  const text = toJSON(rows);
  assert.ok(text.includes('\n  '));
  assert.deepEqual(JSON.parse(text), rows);
});

test('toCSV quotes commas, quotes and newlines; null becomes empty', () => {
  const rows = [
    { name: 'a,b', note: 'say "hi"', memo: 'line1\nline2', price: 10, old: null },
    { name: 'plain', note: 'ok', memo: '', price: 0, old: 5 },
  ];
  const csv = toCSV(rows);
  const lines = csv.split('\n');
  assert.equal(lines[0], 'name,note,memo,price,old');
  assert.equal(lines[1], '"a,b","say ""hi""","line1');
  assert.equal(lines[2], 'line2",10,');
  assert.equal(lines[3], 'plain,ok,,0,5');
  assert.equal(toCSV([]), '');
});

test('toSQL escapes quotes, emits NULL for null, keeps numbers bare', () => {
  const rows = [
    { name: "o'clock", price: 12.5, old: null },
    { name: 'تمر', price: 30, old: 40 },
  ];
  assert.equal(
    toSQL('products', rows),
    "INSERT INTO `products` (`name`,`price`,`old`) VALUES ('o''clock',12.5,NULL),('تمر',30,40);"
  );
  assert.equal(toSQL('products', []), '');
});

test('toSQL rejects invalid table names', () => {
  for (const bad of ['x; DROP TABLE y', 'a b', '1abc', 'a-b', '', 'a`b']) {
    assert.throws(() => toSQL(bad, [{ a: 1 }]), RangeError, bad);
  }
  assert.doesNotThrow(() => toSQL('_ok_1', [{ a: 1 }]));
});
