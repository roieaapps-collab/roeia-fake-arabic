# بيانات تجريبية عربية — Roeia Fake Arabic Data

<div dir="rtl">

**بيانات تجارة عربية تبدو حقيقية لاختباراتك وتصاميمك: منتجات وعملاء وطلبات وعناوين وتقييمات سعودية ومصرية، تجهز في سطر واحد. وتقدر تثبّت النتيجة برقم بداية تختاره: نفس الرقم يعطيك نفس البيانات بالضبط في كل لغة.**

[![Version](https://img.shields.io/badge/version-1.0.0-green)](https://github.com/roieaapps-collab/roeia-fake-arabic/releases)
[![Tests](https://github.com/roieaapps-collab/roeia-fake-arabic/actions/workflows/tests.yml/badge.svg)](https://github.com/roieaapps-collab/roeia-fake-arabic/actions/workflows/tests.yml)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Demo](https://img.shields.io/badge/demo-live-B4003A)](https://roieaapps-collab.github.io/roeia-fake-arabic/)

> جرّبها بنفسك في [المعاينة الحية](https://roieaapps-collab.github.io/roeia-fake-arabic/) — قسم تجربة تفاعلي بجدول وتنزيل JSON وCSV وSQL، وبطاقات أرقام بصيغة صحيحة، وواجهة متجر صغيرة.

</div>

## اللغات

| اللغة | التثبيت |
|---|---|
| Node.js / TypeScript / المتصفح | `npm install roeia-fake-arabic` |
| PHP | `composer require roeia/fake-arabic` |
| Python | `pip install roeia-fake-arabic` |

<div dir="rtl">

## ليه المكتبة دي؟

مكتبات البيانات التجريبية العالمية تولّد أسماء وعناوين أجنبية لا تشبه مستخدميك، وتغيّر نتائجها كل تشغيل فتتقلب اختباراتك. هذه المكتبة صُممت للمشاريع العربية:

| قبل المكتبة | مع المكتبة |
|---|---|
| أسماء وعناوين أجنبية في واجهة عربية | أسماء ومدن وأحياء سعودية ومصرية حقيقية الشكل |
| كل تشغيل بيانات مختلفة والاختبارات تتقلب | نفس رقم البداية = نفس البيانات بالضبط، دائماً |
| أرقام عشوائية ترفضها نماذج التحقق عندك | آيبان وهوية ورقم قومي بصيغ صحيحة تنجح في الفحص |
| نتائج مختلفة بين الواجهة والخادم | نفس التسلسل في JS وPHP وPython، مثبت باختبارات مشتركة |
| إدخال البيانات في قاعدة البيانات يدوياً | تنزيل JSON وCSV وSQL جاهز للإدخال |

## ما الذي تولّده؟

- **أشخاص:** اسم أول وعائلة (ذكر/أنثى)، بريد إلكتروني على `example.com`، ورقم جوال بصيغة صحيحة.
- **منتجات:** اسم عربي وتصنيف وسعر بالريال أو الجنيه وسعر قبل الخصم وتقييم ومخزون وSKU.
- **طلبات:** رقم طلب وعميل وعدد عناصر وإجمالي وحالة ووسيلة دفع محلية (مدى، STC Pay، فودافون كاش، إنستاباي…).
- **عناوين:** مدينة وحي وشارع ومبنى ورمز بريدي، بصيغة كاملة جاهزة للعرض.
- **تقييمات:** نصوص عربية إيجابية ومحايدة وسلبية مرتبطة بالتقييم.
- **شركات ومتاجر:** أسماء عربية مع سجل تجاري أو مدينة وتقييم.
- **معرفات بصيغة صالحة:** جوال، آيبان يجتاز Mod-97، رقم ضريبي سعودي (15 رقماً يبدأ وينتهي بـ 3)، هوية سعودية برقم تحقق Luhn، رقم قومي مصري بتاريخ ميلاد وكود محافظة صحيحين، وتواريخ هجرية.

> كل البيانات مولّدة حسابياً ولا تعود لأي شخص أو حساب حقيقي.

## بداية سريعة

### JavaScript / TypeScript

```js
import { createGenerator, toCSV } from 'roeia-fake-arabic';

const gen = createGenerator({ seed: 42, locale: 'ar-SA' });

gen.product().name;        // «كرسي مكتب مريح» — دائماً مع الرقم 42
gen.person().fullName;     // اسم عميل سعودي كامل
gen.iban();                // آيبان سعودي يجتاز Mod-97
gen.nationalId();          // هوية سعودية برقم تحقق Luhn

const products = gen.generate('products', 100);
const csv = toCSV(products);
```

الدولة المصرية: `createGenerator({ seed: 7, locale: 'ar-EG' })` — أسعار بالجنيه وأسماء ومدن ووسائل دفع مصرية.

### PHP

```php
<?php
use Roeia\FakeArabic\Generator;
use Roeia\FakeArabic\Exporters;

$gen = new Generator(seed: 42, locale: 'ar-SA');

$gen->product()['name'];   // «كرسي مكتب مريح» — نفس نتيجة JavaScript
$gen->person()['fullName'];
$gen->iban();              // آيبان يجتاز Mod-97

$products = $gen->generate('products', 100);
$sql = Exporters::toSQL('products', $products);
```

### Python

```python
from roeia_fake_arabic import create_generator, to_csv

gen = create_generator(seed=42, locale="ar-SA")

gen.product()["name"]     # «كرسي مكتب مريح» — نفس نتيجة JavaScript
gen.person()["fullName"]
gen.iban()                # آيبان يجتاز Mod-97

products = gen.generate("products", 100)
csv_text = to_csv(products)
```

## تثبيت النتيجة برقم البداية

المولّد يعتمد خوارزمية `mulberry32` واحدة في اللغات الثلاث، وكل دالة تسحب من التسلسل نفسه بترتيب ثابت. النتيجة:

- **نفس رقم البداية + نفس الدولة = نفس البيانات بالضبط**، في كل مرة وفي كل لغة. هكذا تبقى اختباراتك ثابتة، وتقدر تعيد أي حالة برقم واحد.
- **ترتيب الاستدعاءات مهم:** كل استدعاء يأخذ العنصر التالي في التسلسل. أنشئ مولّداً جديداً بنفس الرقم متى أردت البدء من الأول.
- ملف اختبارات مشترك واحد (`test/vectors.json`) يتأكد أن النتائج متطابقة في اللغات الثلاث، وCI يشغّلها جميعاً عند كل تعديل.

```js
const a = createGenerator({ seed: 42, locale: 'ar-SA' });
const b = createGenerator({ seed: 42, locale: 'ar-SA' });
a.product().name === b.product().name; // true — «كرسي مكتب مريح»
```

## التوليد الجماعي والتصدير

```js
gen.generate('persons', 50);    // persons | products | orders | addresses
gen.generate('reviews', 20);    // reviews | companies | stores
```

دوال التصدير تعمل على أي مصفوفة صفوف:

| الدالة | الناتج |
|---|---|
| `toJSON(rows)` | JSON منسّق بمسافتين |
| `toCSV(rows)` | CSV بصف عناوين من مفاتيح أول صف، مع اقتباس آمن للفواصل وعلامات الاقتباس |
| `toSQL(table, rows)` | عبارة `INSERT` واحدة؛ النصوص مقتبسة بعلامات مفردة مع هروب آمن، و`null` يصبح `NULL` |

اسم الجدول في `toSQL` يجب أن يطابق `^[A-Za-z_][A-Za-z0-9_]*$` وإلا تُرمى استثناءات — حماية من حقن SQL عبر اسم الجدول.

## الدوال المتاحة

| الدالة | الوصف |
|---|---|
| `person()` | شخص: اسم أول وعائلة واسم كامل ونوع وبريد وجوال |
| `phone()` / `email()` | جوال بصيغة الدولة / بريد على `example.com` |
| `address()` | مدينة وحي وشارع ومبنى ورمز بريدي وعنوان كامل |
| `product()` / `category()` | منتج كامل بالسعر والتقييم والمخزون / تصنيف عشوائي |
| `order()` | طلب برقم وعميل وحالة ووسيلة دفع محلية |
| `store()` / `company()` | متجر بمدينة وتقييم / شركة بسجل تجاري |
| `review()` | تقييم بنص عربي يناسب درجته |
| `iban()` | آيبان يجتاز Mod-97 (SA24 / EG29) |
| `vatNumber()` | رقم ضريبي سعودي 15 رقماً (3…3) / سجل ضريبي مصري 9 أرقام |
| `nationalId()` | هوية سعودية Luhn / رقم قومي مصري 14 رقماً |
| `hijriDate()` | تاريخ ميلادي وهجري مقابل بصيغة عربية |
| `generate(kind, count)` | توليد جماعي لأي نوع |

في Python أسماء الدوال بصيغة `snake_case` (`vat_number`، `national_id`، `hijri_date`) ومفاتيح القواميس تبقى كما هي (`fullName`…).

## الترخيص

MIT © 2026 [شركة رؤية](https://roeia.com) — استخدمها بحرية في مشاريعك التجارية والشخصية.

</div>

---

## English summary

**Roeia Fake Arabic Data** is a zero-dependency, seeded fake-data library for Arabic commerce apps. It generates realistic Saudi (`ar-SA`) and Egyptian (`ar-EG`) people, products, orders, addresses, reviews, companies, stores and Hijri dates — deterministically: the same seed and locale always produce the identical sequence in JavaScript/TypeScript, PHP and Python, pinned by one shared test-vector file. Identifiers are format-valid (mod-97 IBANs, Luhn-checked Saudi IDs, structurally valid Egyptian national IDs, Saudi VAT numbers), and built-in exporters serialize any rows to JSON, CSV or SQL `INSERT` statements with Arabic-safe escaping.

```js
import { createGenerator, toCSV } from 'roeia-fake-arabic';

const gen = createGenerator({ seed: 42, locale: 'ar-SA' });
gen.product().name;              // «كرسي مكتب مريح» — always, for seed 42
const csv = toCSV(gen.generate('products', 100));
```

Install: `npm install roeia-fake-arabic` · `composer require roeia/fake-arabic` · `pip install roeia-fake-arabic`. MIT © 2026 Roeia.
