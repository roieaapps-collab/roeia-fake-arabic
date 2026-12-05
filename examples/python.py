# Roeia Fake Arabic — Python example.
# Run: python3 examples/python.py
# (Or `pip install roeia-fake-arabic` and drop the sys.path lines.)

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "python" / "src"))

from roeia_fake_arabic import create_generator, to_csv, to_sql

gen = create_generator(seed=42, locale="ar-SA")

products = gen.generate("products", 5)
print("--- 5 products (seed 42, ar-SA) ---")
for p in products:
    print(f"{p['sku']}  {p['name']}  —  {p['price']} {p['currency']}  ★{p['rating']}")

print("\n--- CSV ---")
print(to_csv(products))

print("\n--- SQL ---")
print(to_sql("products", products))

print("\n--- A person, an order, a valid IBAN ---")
print(gen.person())
print(gen.order())
print(gen.iban(), gen.vat_number(), gen.national_id())
