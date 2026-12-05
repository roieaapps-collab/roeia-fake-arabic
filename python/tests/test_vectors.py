"""Shared seeded vectors + identifier validity + exporter tests.

Run from the python/ directory:
    PYTHONPATH=src python3 -m unittest discover -s tests -v
"""

import json
import re
import unittest
from datetime import date
from pathlib import Path

from roeia_fake_arabic import create_generator, to_csv, to_json, to_sql

VECTORS_PATH = Path(__file__).resolve().parents[2] / "test" / "vectors.json"
VECTORS = json.loads(VECTORS_PATH.read_text(encoding="utf-8"))

SECTION_METHODS = {
    "persons": "person",
    "products": "product",
    "phones": "phone",
    "addresses": "address",
    "orders": "order",
    "ibans": "iban",
    "vatNumbers": "vat_number",
    "nationalIds": "national_id",
    "reviews": "review",
    "companies": "company",
    "stores": "store",
    "hijriDates": "hijri_date",
}

EG_GOV_CODES = {
    "01", "02", "03", "04", "11", "12", "13", "14", "15", "16", "17", "18", "19",
    "21", "22", "23", "24", "25", "26", "27", "28", "29", "31", "32", "33", "34", "35",
}


def iban_mod97_valid(iban):
    rearranged = iban[4:] + iban[:4]
    numeric = "".join(ch if ch.isdigit() else str(ord(ch) - 55) for ch in rearranged)
    remainder = 0
    for ch in numeric:
        remainder = (remainder * 10 + (ord(ch) - 48)) % 97
    return remainder == 1


def luhn_valid(digits):
    total = 0
    for i in range(len(digits)):
        d = ord(digits[len(digits) - 1 - i]) - 48
        if i % 2 == 1:
            d *= 2
            if d > 9:
                d -= 9
        total += d
    return total % 10 == 0


def eg_national_id_valid(nid):
    if not re.fullmatch(r"\d{14}", nid):
        return False
    if nid[0] not in ("2", "3"):
        return False
    year = (1900 if nid[0] == "2" else 2000) + int(nid[1:3])
    try:
        date(year, int(nid[3:5]), int(nid[5:7]))
    except ValueError:
        return False
    return nid[7:9] in EG_GOV_CODES


class TestVectors(unittest.TestCase):
    def test_seed42_sa_sections(self):
        for section, expected in VECTORS["seed42SA"].items():
            with self.subTest(section=section):
                gen = create_generator(seed=42, locale="ar-SA")
                method = getattr(gen, SECTION_METHODS[section])
                self.assertEqual([method() for _ in expected], expected)

    def test_seed7_eg_sections(self):
        for section, expected in VECTORS["seed7EG"].items():
            with self.subTest(section=section):
                gen = create_generator(seed=7, locale="ar-EG")
                method = getattr(gen, SECTION_METHODS[section])
                self.assertEqual([method() for _ in expected], expected)

    def test_determinism_same_seed(self):
        def run():
            gen = create_generator(seed=123, locale="ar-EG")
            return [gen.person(), gen.product(), gen.order(), gen.iban(), gen.review(), gen.hijri_date()]

        self.assertEqual(run(), run())

    def test_determinism_different_seed(self):
        a = create_generator(seed=1, locale="ar-SA")
        b = create_generator(seed=2, locale="ar-SA")
        self.assertNotEqual([a.person() for _ in range(5)], [b.person() for _ in range(5)])

    def test_unsupported_locale_throws(self):
        with self.assertRaises(ValueError):
            create_generator(seed=1, locale="en-US")

    def test_generate_bulk(self):
        gen = create_generator(seed=9, locale="ar-SA")
        for kind in ["persons", "products", "orders", "addresses", "reviews", "companies", "stores"]:
            self.assertEqual(len(gen.generate(kind, 4)), 4, kind)
        with self.assertRaises(ValueError):
            gen.generate("widgets", 1)


class TestValidity(unittest.TestCase):
    def test_sa_phones(self):
        gen = create_generator(seed=100, locale="ar-SA")
        for _ in range(1000):
            self.assertRegex(gen.phone(), r"^05\d{8}$")

    def test_eg_phones(self):
        gen = create_generator(seed=100, locale="ar-EG")
        for _ in range(1000):
            self.assertRegex(gen.phone(), r"^(010|011|012|015)\d{8}$")

    def test_sa_ibans(self):
        gen = create_generator(seed=200, locale="ar-SA")
        for _ in range(200):
            iban = gen.iban()
            self.assertRegex(iban, r"^SA\d{22}$")
            self.assertTrue(iban_mod97_valid(iban), iban)

    def test_eg_ibans(self):
        gen = create_generator(seed=200, locale="ar-EG")
        for _ in range(200):
            iban = gen.iban()
            self.assertRegex(iban, r"^EG\d{27}$")
            self.assertTrue(iban_mod97_valid(iban), iban)

    def test_sa_national_ids(self):
        gen = create_generator(seed=300, locale="ar-SA")
        for _ in range(200):
            nid = gen.national_id()
            self.assertRegex(nid, r"^[12]\d{9}$")
            self.assertTrue(luhn_valid(nid), nid)

    def test_eg_national_ids(self):
        gen = create_generator(seed=300, locale="ar-EG")
        for _ in range(200):
            nid = gen.national_id()
            self.assertTrue(eg_national_id_valid(nid), nid)

    def test_vat_numbers(self):
        sa = create_generator(seed=400, locale="ar-SA")
        eg = create_generator(seed=400, locale="ar-EG")
        for _ in range(200):
            self.assertRegex(sa.vat_number(), r"^3\d{13}3$")
            self.assertRegex(eg.vat_number(), r"^\d{9}$")


class TestExporters(unittest.TestCase):
    def test_to_json_round_trip(self):
        rows = create_generator(seed=5, locale="ar-SA").generate("products", 3)
        text = to_json(rows)
        self.assertIn("\n  ", text)
        self.assertEqual(json.loads(text), rows)

    def test_to_csv_quoting(self):
        rows = [
            {"name": "a,b", "note": 'say "hi"', "memo": "line1\nline2", "price": 10, "old": None},
            {"name": "plain", "note": "ok", "memo": "", "price": 0, "old": 5},
        ]
        lines = to_csv(rows).split("\n")
        self.assertEqual(lines[0], "name,note,memo,price,old")
        self.assertEqual(lines[1], '"a,b","say ""hi""","line1')
        self.assertEqual(lines[2], 'line2",10,')
        self.assertEqual(lines[3], "plain,ok,,0,5")
        self.assertEqual(to_csv([]), "")

    def test_to_sql_escaping(self):
        rows = [
            {"name": "o'clock", "price": 12.5, "old": None},
            {"name": "تمر", "price": 30, "old": 40},
        ]
        self.assertEqual(
            to_sql("products", rows),
            "INSERT INTO `products` (`name`,`price`,`old`) VALUES ('o''clock',12.5,NULL),('تمر',30,40);",
        )
        self.assertEqual(to_sql("products", []), "")

    def test_to_sql_rejects_bad_table(self):
        for bad in ["x; DROP TABLE y", "a b", "1abc", "a-b", "", "a`b"]:
            with self.assertRaises(ValueError, msg=bad):
                to_sql(bad, [{"a": 1}])


if __name__ == "__main__":
    unittest.main()
