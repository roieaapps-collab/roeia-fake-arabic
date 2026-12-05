// Roeia Fake Arabic — seeded generator (mulberry32 PRNG).
// Method draw order follows the frozen implementation contract exactly so
// that JS, PHP and Python ports produce identical sequences per seed+locale.
import {
  SA_MALE, SA_MALE_LATIN, SA_FEMALE, SA_FEMALE_LATIN, SA_FAMILY, SA_FAMILY_LATIN,
  EG_MALE, EG_MALE_LATIN, EG_FEMALE, EG_FEMALE_LATIN, EG_FAMILY, EG_FAMILY_LATIN,
  SA_CITIES, EG_CITIES, STREETS, CATEGORIES, PRODUCTS,
  STORE_PARTS, STORE_SUFFIX, REVIEWS_POS, REVIEWS_NEU, REVIEWS_NEG,
  COMPANY_WORDS, COMPANY_SUFFIX, ORDER_STATUSES, PAYMENTS_SA, PAYMENTS_EG,
  EG_PHONE_PREFIXES, EG_GOV_CODES, HIJRI_MONTHS,
} from './data.js';

function pad2(n) {
  return String(n).padStart(2, '0');
}

function mod97(numeric) {
  let remainder = 0;
  for (let i = 0; i < numeric.length; i++) {
    remainder = (remainder * 10 + (numeric.charCodeAt(i) - 48)) % 97;
  }
  return remainder;
}

function luhnCheckDigit(payload) {
  let sum = 0;
  for (let i = 0; i < payload.length; i++) {
    let d = payload.charCodeAt(payload.length - 1 - i) - 48;
    if (i % 2 === 0) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return (10 - (sum % 10)) % 10;
}

function gregorianToJdn(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

function hijriToJdn(year, month, day) {
  return (
    day +
    Math.ceil(29.5 * (month - 1)) +
    (year - 1) * 354 +
    Math.floor((3 + 11 * year) / 30) +
    1948439
  );
}

function jdnToHijri(jdn) {
  let year = Math.floor((30 * (jdn - 1948440)) / 10631) + 1;
  while (hijriToJdn(year + 1, 1, 1) <= jdn) year++;
  while (hijriToJdn(year, 1, 1) > jdn) year--;
  let month = 1;
  while (month < 12 && hijriToJdn(year, month + 1, 1) <= jdn) month++;
  const day = jdn - hijriToJdn(year, month, 1) + 1;
  return { year, month, day };
}

/**
 * Create a deterministic fake-data generator.
 * @param {{seed?: number, locale?: 'ar-SA'|'ar-EG'}} [options]
 */
export function createGenerator(options) {
  const { seed = 1, locale = 'ar-SA' } = options ?? {};
  if (locale !== 'ar-SA' && locale !== 'ar-EG') {
    throw new RangeError("createGenerator: locale must be 'ar-SA' or 'ar-EG'");
  }
  const isSA = locale === 'ar-SA';
  let state = seed >>> 0;

  function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function pick(arr) {
    return arr[Math.floor(next() * arr.length)];
  }
  function int(min, max) {
    return min + Math.floor(next() * (max - min + 1));
  }
  function digit() {
    return int(0, 9);
  }
  function digits(n) {
    let out = '';
    for (let i = 0; i < n; i++) out += String(digit());
    return out;
  }
  function chance(p) {
    return next() < p;
  }

  const maleNames = isSA ? SA_MALE : EG_MALE;
  const maleLatin = isSA ? SA_MALE_LATIN : EG_MALE_LATIN;
  const femaleNames = isSA ? SA_FEMALE : EG_FEMALE;
  const femaleLatin = isSA ? SA_FEMALE_LATIN : EG_FEMALE_LATIN;
  const familyNames = isSA ? SA_FAMILY : EG_FAMILY;
  const familyLatin = isSA ? SA_FAMILY_LATIN : EG_FAMILY_LATIN;
  const cities = isSA ? SA_CITIES : EG_CITIES;
  const payments = isSA ? PAYMENTS_SA : PAYMENTS_EG;

  function phone() {
    if (isSA) return '05' + digits(8);
    return pick(EG_PHONE_PREFIXES) + digits(8);
  }

  function person() {
    const gender = next() < 0.5 ? 'male' : 'female';
    const firstIdx = int(0, 19);
    const famIdx = int(0, 19);
    const emailNum = int(1, 99);
    const firstName = gender === 'male' ? maleNames[firstIdx] : femaleNames[firstIdx];
    const latinFirst = gender === 'male' ? maleLatin[firstIdx] : femaleLatin[firstIdx];
    const lastName = familyNames[famIdx];
    const personPhone = phone();
    return {
      firstName,
      lastName,
      fullName: firstName + ' ' + lastName,
      gender,
      email: latinFirst + '.' + familyLatin[famIdx] + emailNum + '@example.com',
      phone: personPhone,
    };
  }

  function email() {
    const gender = next() < 0.5 ? 'male' : 'female';
    const firstIdx = int(0, 19);
    const famIdx = int(0, 19);
    const emailNum = int(1, 99);
    const latinFirst = gender === 'male' ? maleLatin[firstIdx] : femaleLatin[firstIdx];
    return latinFirst + '.' + familyLatin[famIdx] + emailNum + '@example.com';
  }

  function address() {
    const cityObj = pick(cities);
    const district = pick(cityObj.districts);
    const street = 'شارع ' + pick(STREETS);
    const building = int(1, 999);
    const postalCode = digits(5);
    return {
      city: cityObj.name,
      district,
      street,
      building,
      postalCode,
      full: cityObj.name + ', ' + district + ', ' + street + ', مبنى ' + building,
    };
  }

  function category() {
    return pick(CATEGORIES);
  }

  function product() {
    const cat = category();
    const item = pick(PRODUCTS[cat]);
    const price = int(item.min, item.max);
    const hasOld = chance(0.4);
    const oldPrice = hasOld ? price + int(10, 200) : null;
    const rating = int(35, 50) / 10;
    const stock = int(0, 200);
    const sku = 'SKU-' + int(1000, 9999);
    return {
      name: item.name,
      category: cat,
      price,
      oldPrice,
      currency: isSA ? 'SAR' : 'EGP',
      rating,
      stock,
      sku,
    };
  }

  function order() {
    const num = int(10000, 99999);
    const cust = person();
    const items = int(1, 5);
    const total = int(50, 5000);
    const status = pick(ORDER_STATUSES);
    const pay = pick(payments);
    return {
      orderNumber: 'ORD-' + num,
      customer: cust.fullName,
      items,
      total,
      status,
      paymentMethod: pay,
    };
  }

  function store() {
    const name = pick(STORE_PARTS) + ' ' + pick(STORE_SUFFIX);
    const city = pick(cities).name;
    const rating = int(35, 50) / 10;
    return { name, city, rating };
  }

  function iban() {
    if (isSA) {
      const bank = '80';
      const acct = digits(18);
      const check = 98 - mod97(bank + acct + '2810' + '00');
      return 'SA' + pad2(check) + bank + acct;
    }
    const bank = '0019';
    const branch = digits(4);
    const acct = digits(17);
    const check = 98 - mod97(bank + branch + acct + '1416' + '00');
    return 'EG' + pad2(check) + bank + branch + acct;
  }

  function vatNumber() {
    if (isSA) return '3' + digits(13) + '3';
    return digits(9);
  }

  function nationalId() {
    if (!isSA) {
      const century = int(2, 3);
      const yy = century === 2 ? int(60, 99) : int(0, 24);
      const mm = int(1, 12);
      const dd = int(1, 28);
      const gov = pick(EG_GOV_CODES);
      const serial = digits(3);
      const g = int(0, 9);
      const last = digit();
      return String(century) + pad2(yy) + pad2(mm) + pad2(dd) + gov + serial + g + last;
    }
    const first = int(1, 2);
    const body = digits(8);
    const payload = String(first) + body;
    return payload + luhnCheckDigit(payload);
  }

  function hijriDate() {
    const y = int(2024, 2026);
    const m = int(1, 12);
    const d = int(1, 28);
    const hijri = jdnToHijri(gregorianToJdn(y, m, d));
    return {
      gregorian: y + '-' + pad2(m) + '-' + pad2(d),
      hijri,
      formatted: hijri.day + ' ' + HIJRI_MONTHS[hijri.month - 1] + ' ' + hijri.year + ' هـ',
    };
  }

  function review() {
    const rating = int(1, 5);
    const text = pick(rating >= 4 ? REVIEWS_POS : rating === 3 ? REVIEWS_NEU : REVIEWS_NEG);
    const author = person().fullName;
    return { author, rating, text };
  }

  function company() {
    const name = 'شركة ' + pick(COMPANY_WORDS) + ' ' + pick(COMPANY_SUFFIX);
    const cr = digits(10);
    return { name, commercialRegistration: cr };
  }

  function generate(kind, count) {
    const makers = {
      persons: person,
      products: product,
      orders: order,
      addresses: address,
      reviews: review,
      companies: company,
      stores: store,
    };
    const make = makers[kind];
    if (!make) {
      throw new RangeError(
        "generate: kind must be one of persons|products|orders|addresses|reviews|companies|stores"
      );
    }
    const n = Math.max(0, Math.floor(count) || 0);
    const out = [];
    for (let i = 0; i < n; i++) out.push(make());
    return out;
  }

  return {
    person,
    phone,
    email,
    address,
    category,
    product,
    order,
    store,
    iban,
    vatNumber,
    nationalId,
    hijriDate,
    review,
    company,
    generate,
  };
}
