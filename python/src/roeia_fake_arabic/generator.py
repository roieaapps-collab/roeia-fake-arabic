"""Seeded generator for Roeia Fake Arabic (mulberry32 PRNG).

The same seed + locale always yields the same sequence, identical to the
JS and PHP ports (shared test vectors pin the outputs). Method draw order
follows the frozen implementation contract exactly. Returned dicts use
the same camelCase keys as the other ports.
"""

import math

from . import data

MASK = 0xFFFFFFFF


def _pad2(n):
    return str(n).zfill(2)


def _mod97(numeric):
    remainder = 0
    for ch in numeric:
        remainder = (remainder * 10 + (ord(ch) - 48)) % 97
    return remainder


def _luhn_check_digit(payload):
    total = 0
    for i in range(len(payload)):
        d = ord(payload[len(payload) - 1 - i]) - 48
        if i % 2 == 0:
            d *= 2
            if d > 9:
                d -= 9
        total += d
    return (10 - (total % 10)) % 10


def _gregorian_to_jdn(year, month, day):
    a = (14 - month) // 12
    y = year + 4800 - a
    m = month + 12 * a - 3
    return (
        day
        + (153 * m + 2) // 5
        + 365 * y
        + y // 4
        - y // 100
        + y // 400
        - 32045
    )


def _hijri_to_jdn(year, month, day):
    return (
        day
        + math.ceil(29.5 * (month - 1))
        + (year - 1) * 354
        + (3 + 11 * year) // 30
        + 1948439
    )


def _jdn_to_hijri(jdn):
    year = (30 * (jdn - 1948440)) // 10631 + 1
    while _hijri_to_jdn(year + 1, 1, 1) <= jdn:
        year += 1
    while _hijri_to_jdn(year, 1, 1) > jdn:
        year -= 1
    month = 1
    while month < 12 and _hijri_to_jdn(year, month + 1, 1) <= jdn:
        month += 1
    day = jdn - _hijri_to_jdn(year, month, 1) + 1
    return {"year": year, "month": month, "day": day}


class Generator:
    """Deterministic fake Arabic commerce data generator."""

    def __init__(self, seed=1, locale="ar-SA"):
        if locale not in ("ar-SA", "ar-EG"):
            raise ValueError("Generator: locale must be 'ar-SA' or 'ar-EG'")
        self._state = seed & MASK
        self._is_sa = locale == "ar-SA"

    def _next(self):
        self._state = (self._state + 0x6D2B79F5) & MASK
        t = self._state
        t = ((t ^ (t >> 15)) * (t | 1)) & MASK
        t = (t ^ ((t + (((t ^ (t >> 7)) * (t | 61)) & MASK)) & MASK)) & MASK
        return ((t ^ (t >> 14)) & MASK) / 4294967296

    def _pick(self, arr):
        return arr[int(self._next() * len(arr))]

    def _int(self, lo, hi):
        return lo + int(self._next() * (hi - lo + 1))

    def _digit(self):
        return self._int(0, 9)

    def _digits(self, n):
        return "".join(str(self._digit()) for _ in range(n))

    def _chance(self, p):
        return self._next() < p

    @property
    def _cities(self):
        return data.SA_CITIES if self._is_sa else data.EG_CITIES

    def phone(self):
        if self._is_sa:
            return "05" + self._digits(8)
        return self._pick(data.EG_PHONE_PREFIXES) + self._digits(8)

    def person(self):
        gender = "male" if self._next() < 0.5 else "female"
        first_idx = self._int(0, 19)
        fam_idx = self._int(0, 19)
        email_num = self._int(1, 99)
        if self._is_sa:
            first_name = data.SA_MALE[first_idx] if gender == "male" else data.SA_FEMALE[first_idx]
            latin_first = data.SA_MALE_LATIN[first_idx] if gender == "male" else data.SA_FEMALE_LATIN[first_idx]
            last_name = data.SA_FAMILY[fam_idx]
            latin_last = data.SA_FAMILY_LATIN[fam_idx]
        else:
            first_name = data.EG_MALE[first_idx] if gender == "male" else data.EG_FEMALE[first_idx]
            latin_first = data.EG_MALE_LATIN[first_idx] if gender == "male" else data.EG_FEMALE_LATIN[first_idx]
            last_name = data.EG_FAMILY[fam_idx]
            latin_last = data.EG_FAMILY_LATIN[fam_idx]
        return {
            "firstName": first_name,
            "lastName": last_name,
            "fullName": first_name + " " + last_name,
            "gender": gender,
            "email": latin_first + "." + latin_last + str(email_num) + "@example.com",
            "phone": self.phone(),
        }

    def email(self):
        gender = "male" if self._next() < 0.5 else "female"
        first_idx = self._int(0, 19)
        fam_idx = self._int(0, 19)
        email_num = self._int(1, 99)
        if self._is_sa:
            latin_first = data.SA_MALE_LATIN[first_idx] if gender == "male" else data.SA_FEMALE_LATIN[first_idx]
            latin_last = data.SA_FAMILY_LATIN[fam_idx]
        else:
            latin_first = data.EG_MALE_LATIN[first_idx] if gender == "male" else data.EG_FEMALE_LATIN[first_idx]
            latin_last = data.EG_FAMILY_LATIN[fam_idx]
        return latin_first + "." + latin_last + str(email_num) + "@example.com"

    def address(self):
        city_obj = self._pick(self._cities)
        district = self._pick(city_obj["districts"])
        street = "شارع " + self._pick(data.STREETS)
        building = self._int(1, 999)
        postal_code = self._digits(5)
        return {
            "city": city_obj["name"],
            "district": district,
            "street": street,
            "building": building,
            "postalCode": postal_code,
            "full": city_obj["name"] + ", " + district + ", " + street + ", مبنى " + str(building),
        }

    def category(self):
        return self._pick(data.CATEGORIES)

    def product(self):
        cat = self.category()
        item = self._pick(data.PRODUCTS[cat])
        price = self._int(item["min"], item["max"])
        has_old = self._chance(0.4)
        old_price = price + self._int(10, 200) if has_old else None
        rating = self._int(35, 50) / 10
        stock = self._int(0, 200)
        sku = "SKU-" + str(self._int(1000, 9999))
        return {
            "name": item["name"],
            "category": cat,
            "price": price,
            "oldPrice": old_price,
            "currency": "SAR" if self._is_sa else "EGP",
            "rating": rating,
            "stock": stock,
            "sku": sku,
        }

    def order(self):
        num = self._int(10000, 99999)
        cust = self.person()
        items = self._int(1, 5)
        total = self._int(50, 5000)
        status = self._pick(data.ORDER_STATUSES)
        pay = self._pick(data.PAYMENTS_SA if self._is_sa else data.PAYMENTS_EG)
        return {
            "orderNumber": "ORD-" + str(num),
            "customer": cust["fullName"],
            "items": items,
            "total": total,
            "status": status,
            "paymentMethod": pay,
        }

    def store(self):
        name = self._pick(data.STORE_PARTS) + " " + self._pick(data.STORE_SUFFIX)
        city = self._pick(self._cities)["name"]
        rating = self._int(35, 50) / 10
        return {"name": name, "city": city, "rating": rating}

    def iban(self):
        if self._is_sa:
            bank = "80"
            acct = self._digits(18)
            check = 98 - _mod97(bank + acct + "2810" + "00")
            return "SA" + _pad2(check) + bank + acct
        bank = "0019"
        branch = self._digits(4)
        acct = self._digits(17)
        check = 98 - _mod97(bank + branch + acct + "1416" + "00")
        return "EG" + _pad2(check) + bank + branch + acct

    def vat_number(self):
        if self._is_sa:
            return "3" + self._digits(13) + "3"
        return self._digits(9)

    def national_id(self):
        if not self._is_sa:
            century = self._int(2, 3)
            yy = self._int(60, 99) if century == 2 else self._int(0, 24)
            mm = self._int(1, 12)
            dd = self._int(1, 28)
            gov = self._pick(data.EG_GOV_CODES)
            serial = self._digits(3)
            g = self._int(0, 9)
            last = self._digit()
            return (
                str(century) + _pad2(yy) + _pad2(mm) + _pad2(dd)
                + gov + serial + str(g) + str(last)
            )
        first = self._int(1, 2)
        body = self._digits(8)
        payload = str(first) + body
        return payload + str(_luhn_check_digit(payload))

    def hijri_date(self):
        y = self._int(2024, 2026)
        m = self._int(1, 12)
        d = self._int(1, 28)
        hijri = _jdn_to_hijri(_gregorian_to_jdn(y, m, d))
        return {
            "gregorian": str(y) + "-" + _pad2(m) + "-" + _pad2(d),
            "hijri": hijri,
            "formatted": str(hijri["day"]) + " " + data.HIJRI_MONTHS[hijri["month"] - 1] + " " + str(hijri["year"]) + " هـ",
        }

    def review(self):
        rating = self._int(1, 5)
        if rating >= 4:
            pool = data.REVIEWS_POS
        elif rating == 3:
            pool = data.REVIEWS_NEU
        else:
            pool = data.REVIEWS_NEG
        text = self._pick(pool)
        author = self.person()["fullName"]
        return {"author": author, "rating": rating, "text": text}

    def company(self):
        name = "شركة " + self._pick(data.COMPANY_WORDS) + " " + self._pick(data.COMPANY_SUFFIX)
        cr = self._digits(10)
        return {"name": name, "commercialRegistration": cr}

    def generate(self, kind, count):
        makers = {
            "persons": self.person,
            "products": self.product,
            "orders": self.order,
            "addresses": self.address,
            "reviews": self.review,
            "companies": self.company,
            "stores": self.store,
        }
        if kind not in makers:
            raise ValueError(
                "generate: kind must be one of persons|products|orders|addresses|reviews|companies|stores"
            )
        return [makers[kind]() for _ in range(max(0, int(count)))]


def create_generator(seed=1, locale="ar-SA"):
    """Create a deterministic fake-data generator."""
    return Generator(seed=seed, locale=locale)
