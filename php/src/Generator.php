<?php

declare(strict_types=1);

namespace Roeia\FakeArabic;

/**
 * Seeded, deterministic fake Arabic commerce data (Saudi & Egyptian).
 *
 * Uses the mulberry32 PRNG; the same seed + locale always yields the same
 * sequence, identical to the JS and Python ports (shared test vectors pin
 * the outputs). Method draw order follows the frozen implementation
 * contract exactly.
 */
final class Generator
{
    private int $state;
    private bool $isSA;

    private const SA_MALE = ['محمد', 'عبدالله', 'خالد', 'فهد', 'سلمان', 'عبدالرحمن', 'فيصل', 'تركي', 'ناصر', 'سعد', 'ماجد', 'ريان', 'زياد', 'عمر', 'يوسف', 'إبراهيم', 'حسن', 'علي', 'أحمد', 'سامي'];
    private const SA_MALE_LATIN = ['mohammed', 'abdullah', 'khaled', 'fahad', 'salman', 'abdulrahman', 'faisal', 'turki', 'nasser', 'saad', 'majed', 'rayan', 'ziyad', 'omar', 'yousef', 'ibrahim', 'hassan', 'ali', 'ahmed', 'sami'];
    private const SA_FEMALE = ['نورة', 'سارة', 'ريم', 'لطيفة', 'هيا', 'الجوهرة', 'منيرة', 'أمل', 'دانة', 'لمى', 'شهد', 'رنا', 'عبير', 'حصة', 'موضي', 'العنود', 'سلمى', 'وعد', 'جود', 'لين'];
    private const SA_FEMALE_LATIN = ['noura', 'sara', 'reem', 'latifa', 'haya', 'aljawhara', 'munira', 'amal', 'dana', 'lama', 'shahad', 'rana', 'abeer', 'hessa', 'modi', 'alanoud', 'salma', 'waad', 'joud', 'leen'];
    private const SA_FAMILY = ['العتيبي', 'القحطاني', 'الشمري', 'الدوسري', 'المطيري', 'الغامدي', 'الزهراني', 'الحربي', 'الشهري', 'الأسمري', 'القاضي', 'السبيعي', 'الرشيدي', 'العنزي', 'المالكي', 'الحازمي', 'البقمي', 'الثبيتي', 'اليامي', 'الخالدي'];
    private const SA_FAMILY_LATIN = ['alotaibi', 'alqahtani', 'alshammari', 'aldosari', 'almutairi', 'alghamdi', 'alzahrani', 'alharbi', 'alshehri', 'alasmari', 'alqadi', 'alsubaie', 'alrashidi', 'alanzi', 'almalki', 'alhazmi', 'albuqami', 'althubaiti', 'alyami', 'alkhaldi'];

    private const EG_MALE = ['أحمد', 'محمد', 'محمود', 'كريم', 'عمر', 'يوسف', 'خالد', 'طارق', 'سامح', 'هاني', 'عمرو', 'مصطفى', 'إسلام', 'وليد', 'حسام', 'أشرف', 'مينا', 'جورج', 'باسم', 'شريف'];
    private const EG_MALE_LATIN = ['ahmed', 'mohamed', 'mahmoud', 'karim', 'omar', 'youssef', 'khaled', 'tarek', 'sameh', 'hany', 'amr', 'mostafa', 'islam', 'walid', 'hossam', 'ashraf', 'mina', 'george', 'bassem', 'sherif'];
    private const EG_FEMALE = ['فاطمة', 'مريم', 'نورهان', 'آية', 'سارة', 'هبة', 'دينا', 'رنا', 'منى', 'هالة', 'ياسمين', 'ندى', 'شيماء', 'إسراء', 'أسماء', 'مروة', 'ريهام', 'دعاء', 'سلمى', 'حبيبة'];
    private const EG_FEMALE_LATIN = ['fatma', 'mariam', 'nourhan', 'aya', 'sara', 'heba', 'dina', 'rana', 'mona', 'hala', 'yasmin', 'nada', 'shaimaa', 'esraa', 'asmaa', 'marwa', 'reham', 'doaa', 'salma', 'habiba'];
    private const EG_FAMILY = ['السيد', 'حسن', 'علي', 'إبراهيم', 'محمود', 'عبدالرحمن', 'الشاذلي', 'النجار', 'عوض', 'سليم', 'فؤاد', 'رمضان', 'عثمان', 'الشرقاوي', 'الحسيني', 'عبدالله', 'منصور', 'زكي', 'بدوي', 'الهواري'];
    private const EG_FAMILY_LATIN = ['elsayed', 'hassan', 'ali', 'ibrahim', 'mahmoud', 'abdelrahman', 'elshazly', 'elnaggar', 'awad', 'selim', 'fouad', 'ramadan', 'osman', 'elsharkawy', 'elhusseiny', 'abdullah', 'mansour', 'zaki', 'badawi', 'elhossary'];

    private const SA_CITIES = [
        ['name' => 'الرياض', 'districts' => ['النرجس', 'الياسمين', 'حطين', 'الملقا', 'العليا', 'الروضة']],
        ['name' => 'جدة', 'districts' => ['الروضة', 'السلامة', 'الحمراء', 'أبحر', 'الصفا', 'النزهة']],
        ['name' => 'الدمام', 'districts' => ['الشاطئ', 'الفيصلية', 'النور', 'الجامعيين']],
        ['name' => 'مكة المكرمة', 'districts' => ['العزيزية', 'الشوقية', 'العوالي', 'النسيم']],
        ['name' => 'المدينة المنورة', 'districts' => ['العوالي', 'قربان', 'العزيزية', 'الخالدية']],
        ['name' => 'الخبر', 'districts' => ['العقربية', 'الراكة', 'الكورنيش', 'الجسر']],
    ];
    private const EG_CITIES = [
        ['name' => 'القاهرة', 'districts' => ['مدينة نصر', 'المعادي', 'الزمالك', 'مصر الجديدة', 'حلوان', 'شبرا']],
        ['name' => 'الجيزة', 'districts' => ['الدقي', 'المهندسين', 'فيصل', 'الهرم', 'أكتوبر']],
        ['name' => 'الإسكندرية', 'districts' => ['سموحة', 'محرم بك', 'سيدي بشر', 'العصافرة', 'المنتزه']],
        ['name' => 'المنصورة', 'districts' => ['حي الجامعة', 'توريل', 'جديلة', 'سندوب']],
        ['name' => 'طنطا', 'districts' => ['حي أول', 'حي ثان', 'الاستاد']],
    ];

    private const STREETS = ['الملك فهد', 'الأمير سلطان', 'التحلية', 'العروبة', 'الجامعة', 'النيل', 'الجمهورية', 'التحرير', 'البحر', 'النصر'];
    private const CATEGORIES = ['إلكترونيات', 'أزياء', 'أغذية ومشروبات', 'المنزل والمطبخ', 'الجمال والعناية', 'رياضة'];

    private const PRODUCTS = [
        'إلكترونيات' => [
            ['name' => 'سماعات لاسلكية بعزل ضوضاء', 'min' => 149, 'max' => 899],
            ['name' => 'ساعة ذكية بشاشة أموليد', 'min' => 299, 'max' => 1499],
            ['name' => 'هاتف ذكي 256 جيجا', 'min' => 999, 'max' => 4999],
            ['name' => 'شاحن سريع 65 واط', 'min' => 49, 'max' => 199],
            ['name' => 'مكبر صوت محمول', 'min' => 99, 'max' => 599],
            ['name' => 'لوحة مفاتيح ميكانيكية', 'min' => 199, 'max' => 799],
        ],
        'أزياء' => [
            ['name' => 'عباية سوداء مطرزة', 'min' => 199, 'max' => 899],
            ['name' => 'حذاء رياضي خفيف', 'min' => 149, 'max' => 649],
            ['name' => 'حقيبة جلد طبيعي', 'min' => 249, 'max' => 1299],
            ['name' => 'ساعة يد كلاسيكية', 'min' => 299, 'max' => 1999],
            ['name' => 'قميص قطني صيفي', 'min' => 79, 'max' => 299],
            ['name' => 'نظارة شمسية', 'min' => 99, 'max' => 499],
        ],
        'أغذية ومشروبات' => [
            ['name' => 'قهوة عربية فاخرة 500 جرام', 'min' => 39, 'max' => 129],
            ['name' => 'تمر سكري فاخر كيلو', 'min' => 45, 'max' => 180],
            ['name' => 'عسل طبيعي 500 مل', 'min' => 59, 'max' => 249],
            ['name' => 'زيت زيتون بكر لتر', 'min' => 35, 'max' => 120],
            ['name' => 'شوكولاتة بلجيكية', 'min' => 25, 'max' => 99],
            ['name' => 'أرز بسمتي 5 كيلو', 'min' => 49, 'max' => 159],
        ],
        'المنزل والمطبخ' => [
            ['name' => 'طقم قدور جرانيت', 'min' => 199, 'max' => 899],
            ['name' => 'مصباح مكتب ذكي', 'min' => 79, 'max' => 349],
            ['name' => 'كرسي مكتب مريح', 'min' => 349, 'max' => 1499],
            ['name' => 'منظم أدراج خشبي', 'min' => 59, 'max' => 249],
            ['name' => 'غلاية كهربائية', 'min' => 89, 'max' => 399],
            ['name' => 'طقم مفارش قطن', 'min' => 149, 'max' => 599],
        ],
        'الجمال والعناية' => [
            ['name' => 'عطر شرقي فاخر', 'min' => 149, 'max' => 899],
            ['name' => 'سيروم فيتامين سي', 'min' => 69, 'max' => 299],
            ['name' => 'كريم ترطيب طبيعي', 'min' => 39, 'max' => 149],
            ['name' => 'زيت أرغان للشعر', 'min' => 49, 'max' => 199],
            ['name' => 'مجموعة مكياج متكاملة', 'min' => 129, 'max' => 549],
            ['name' => 'صابون طبيعي بالعسل', 'min' => 19, 'max' => 79],
        ],
        'رياضة' => [
            ['name' => 'سجادة يوغا سميكة', 'min' => 59, 'max' => 249],
            ['name' => 'دمبل قابل للتعديل', 'min' => 149, 'max' => 699],
            ['name' => 'حقيبة رياضية مقاومة للماء', 'min' => 89, 'max' => 349],
            ['name' => 'زجاجة ماء رياضية لتر', 'min' => 29, 'max' => 99],
            ['name' => 'حبل قفز احترافي', 'min' => 25, 'max' => 89],
            ['name' => 'قفازات تدريب', 'min' => 39, 'max' => 149],
        ],
    ];

    private const STORE_PARTS = ['نور', 'الأصالة', 'الخليج', 'النخبة', 'الرواد', 'المتميز', 'الأفق', 'الواحة', 'الصفوة', 'الريان'];
    private const STORE_SUFFIX = ['ستور', 'ماركت', 'شوب', 'بازار', 'مول', 'متجر'];
    private const REVIEWS_POS = ['جودة ممتازة وتوصيل سريع، أنصح فيه بقوة', 'تجربة رائعة من الطلب للتسليم', 'المنتج مطابق للوصف تماماً وسعره مناسب', 'تعامل راقي وتغليف محترم', 'وصلني بسرعة وجودته فاقت توقعاتي'];
    private const REVIEWS_NEU = ['المنتج جيد لكن التوصيل تأخر يومين', 'جودة مقبولة مقابل السعر', 'تجربة عادية، لا بأس بها', 'المنتج كما هو موصوف لكن التغليف يحتاج تحسين'];
    private const REVIEWS_NEG = ['وصلني منتج مختلف عن الصورة', 'الجودة أقل مما توقعت', 'تأخر التوصيل كثيراً عن الموعد', 'خدمة العملاء لم ترد على استفساري'];
    private const COMPANY_WORDS = ['النور', 'الأفق', 'الريادة', 'الخليج', 'المستقبل', 'الإتقان', 'التميز', 'البناء', 'التقنية', 'الرقمية'];
    private const COMPANY_SUFFIX = ['للتجارة', 'للتقنية', 'للاستثمار', 'للخدمات', 'للمقاولات', 'للتجارة والتوزيع'];
    private const ORDER_STATUSES = ['جديد', 'قيد التجهيز', 'تم الشحن', 'تم التوصيل', 'ملغي'];
    private const PAYMENTS_SA = ['مدى', 'Apple Pay', 'STC Pay', 'بطاقة ائتمانية', 'الدفع عند الاستلام'];
    private const PAYMENTS_EG = ['بطاقة بنكية', 'فودافون كاش', 'إنستاباي', 'الدفع عند الاستلام'];
    private const EG_PHONE_PREFIXES = ['010', '011', '012', '015'];
    private const EG_GOV_CODES = ['01', '02', '03', '04', '11', '12', '13', '14', '15', '16', '17', '18', '19', '21', '22', '23', '24', '25', '26', '27', '28', '29', '31', '32', '33', '34', '35'];
    private const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني', 'جمادى الأولى', 'جمادى الثانية', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];

    public function __construct(int $seed = 1, string $locale = 'ar-SA')
    {
        if ($locale !== 'ar-SA' && $locale !== 'ar-EG') {
            throw new \InvalidArgumentException("Generator: locale must be 'ar-SA' or 'ar-EG'");
        }
        $this->state = $seed & 0xFFFFFFFF;
        $this->isSA = $locale === 'ar-SA';
    }

    public static function create(int $seed = 1, string $locale = 'ar-SA'): self
    {
        return new self($seed, $locale);
    }

    /** 32-bit imul via 16-bit splitting (avoids 64-bit overflow). */
    private static function imul(int $a, int $b): int
    {
        return (($a & 0xFFFF) * ($b & 0xFFFF)
            + (((($a >> 16) * ($b & 0xFFFF)) + (($a & 0xFFFF) * ($b >> 16))) << 16)) & 0xFFFFFFFF;
    }

    private function next(): float
    {
        $this->state = ($this->state + 0x6D2B79F5) & 0xFFFFFFFF;
        $t = $this->state;
        $t = self::imul($t ^ ($t >> 15), $t | 1);
        $t = ($t ^ (($t + self::imul($t ^ ($t >> 7), $t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF;
        return (($t ^ ($t >> 14)) & 0xFFFFFFFF) / 4294967296.0;
    }

    private function pick(array $arr): mixed
    {
        return $arr[(int) floor($this->next() * count($arr))];
    }

    private function int(int $min, int $max): int
    {
        return $min + (int) floor($this->next() * ($max - $min + 1));
    }

    private function digit(): int
    {
        return $this->int(0, 9);
    }

    private function digits(int $n): string
    {
        $out = '';
        for ($i = 0; $i < $n; $i++) {
            $out .= (string) $this->digit();
        }
        return $out;
    }

    private function chance(float $p): bool
    {
        return $this->next() < $p;
    }

    private static function pad2(int $n): string
    {
        return str_pad((string) $n, 2, '0', STR_PAD_LEFT);
    }

    private static function mod97(string $numeric): int
    {
        $remainder = 0;
        $len = strlen($numeric);
        for ($i = 0; $i < $len; $i++) {
            $remainder = ($remainder * 10 + (ord($numeric[$i]) - 48)) % 97;
        }
        return $remainder;
    }

    private static function luhnCheckDigit(string $payload): int
    {
        $sum = 0;
        $len = strlen($payload);
        for ($i = 0; $i < $len; $i++) {
            $d = ord($payload[$len - 1 - $i]) - 48;
            if ($i % 2 === 0) {
                $d *= 2;
                if ($d > 9) {
                    $d -= 9;
                }
            }
            $sum += $d;
        }
        return (10 - ($sum % 10)) % 10;
    }

    private static function gregorianToJdn(int $year, int $month, int $day): int
    {
        $a = intdiv(14 - $month, 12);
        $y = $year + 4800 - $a;
        $m = $month + 12 * $a - 3;
        return $day
            + intdiv(153 * $m + 2, 5)
            + 365 * $y
            + intdiv($y, 4)
            - intdiv($y, 100)
            + intdiv($y, 400)
            - 32045;
    }

    private static function hijriToJdn(int $year, int $month, int $day): int
    {
        return $day
            + (int) ceil(29.5 * ($month - 1))
            + ($year - 1) * 354
            + intdiv(3 + 11 * $year, 30)
            + 1948439;
    }

    /** @return array{year:int, month:int, day:int} */
    private static function jdnToHijri(int $jdn): array
    {
        $year = intdiv(30 * ($jdn - 1948440), 10631) + 1;
        while (self::hijriToJdn($year + 1, 1, 1) <= $jdn) {
            $year++;
        }
        while (self::hijriToJdn($year, 1, 1) > $jdn) {
            $year--;
        }
        $month = 1;
        while ($month < 12 && self::hijriToJdn($year, $month + 1, 1) <= $jdn) {
            $month++;
        }
        $day = $jdn - self::hijriToJdn($year, $month, 1) + 1;
        return ['year' => $year, 'month' => $month, 'day' => $day];
    }

    public function phone(): string
    {
        if ($this->isSA) {
            return '05' . $this->digits(8);
        }
        return $this->pick(self::EG_PHONE_PREFIXES) . $this->digits(8);
    }

    /** @return array{firstName:string, lastName:string, fullName:string, gender:string, email:string, phone:string} */
    public function person(): array
    {
        $gender = $this->next() < 0.5 ? 'male' : 'female';
        $firstIdx = $this->int(0, 19);
        $famIdx = $this->int(0, 19);
        $emailNum = $this->int(1, 99);
        if ($this->isSA) {
            $firstName = $gender === 'male' ? self::SA_MALE[$firstIdx] : self::SA_FEMALE[$firstIdx];
            $latinFirst = $gender === 'male' ? self::SA_MALE_LATIN[$firstIdx] : self::SA_FEMALE_LATIN[$firstIdx];
            $lastName = self::SA_FAMILY[$famIdx];
            $latinLast = self::SA_FAMILY_LATIN[$famIdx];
        } else {
            $firstName = $gender === 'male' ? self::EG_MALE[$firstIdx] : self::EG_FEMALE[$firstIdx];
            $latinFirst = $gender === 'male' ? self::EG_MALE_LATIN[$firstIdx] : self::EG_FEMALE_LATIN[$firstIdx];
            $lastName = self::EG_FAMILY[$famIdx];
            $latinLast = self::EG_FAMILY_LATIN[$famIdx];
        }
        return [
            'firstName' => $firstName,
            'lastName' => $lastName,
            'fullName' => $firstName . ' ' . $lastName,
            'gender' => $gender,
            'email' => $latinFirst . '.' . $latinLast . $emailNum . '@example.com',
            'phone' => $this->phone(),
        ];
    }

    public function email(): string
    {
        $gender = $this->next() < 0.5 ? 'male' : 'female';
        $firstIdx = $this->int(0, 19);
        $famIdx = $this->int(0, 19);
        $emailNum = $this->int(1, 99);
        if ($this->isSA) {
            $latinFirst = $gender === 'male' ? self::SA_MALE_LATIN[$firstIdx] : self::SA_FEMALE_LATIN[$firstIdx];
            $latinLast = self::SA_FAMILY_LATIN[$famIdx];
        } else {
            $latinFirst = $gender === 'male' ? self::EG_MALE_LATIN[$firstIdx] : self::EG_FEMALE_LATIN[$firstIdx];
            $latinLast = self::EG_FAMILY_LATIN[$famIdx];
        }
        return $latinFirst . '.' . $latinLast . $emailNum . '@example.com';
    }

    /** @return array{city:string, district:string, street:string, building:int, postalCode:string, full:string} */
    public function address(): array
    {
        $cityObj = $this->pick($this->isSA ? self::SA_CITIES : self::EG_CITIES);
        $district = $this->pick($cityObj['districts']);
        $street = 'شارع ' . $this->pick(self::STREETS);
        $building = $this->int(1, 999);
        $postalCode = $this->digits(5);
        return [
            'city' => $cityObj['name'],
            'district' => $district,
            'street' => $street,
            'building' => $building,
            'postalCode' => $postalCode,
            'full' => $cityObj['name'] . ', ' . $district . ', ' . $street . ', مبنى ' . $building,
        ];
    }

    public function category(): string
    {
        return $this->pick(self::CATEGORIES);
    }

    /** @return array{name:string, category:string, price:int, oldPrice:?int, currency:string, rating:float, stock:int, sku:string} */
    public function product(): array
    {
        $cat = $this->category();
        $item = $this->pick(self::PRODUCTS[$cat]);
        $price = $this->int($item['min'], $item['max']);
        $hasOld = $this->chance(0.4);
        $oldPrice = $hasOld ? $price + $this->int(10, 200) : null;
        $rating = $this->int(35, 50) / 10;
        $stock = $this->int(0, 200);
        $sku = 'SKU-' . $this->int(1000, 9999);
        return [
            'name' => $item['name'],
            'category' => $cat,
            'price' => $price,
            'oldPrice' => $oldPrice,
            'currency' => $this->isSA ? 'SAR' : 'EGP',
            'rating' => $rating,
            'stock' => $stock,
            'sku' => $sku,
        ];
    }

    /** @return array{orderNumber:string, customer:string, items:int, total:int, status:string, paymentMethod:string} */
    public function order(): array
    {
        $num = $this->int(10000, 99999);
        $cust = $this->person();
        $items = $this->int(1, 5);
        $total = $this->int(50, 5000);
        $status = $this->pick(self::ORDER_STATUSES);
        $pay = $this->pick($this->isSA ? self::PAYMENTS_SA : self::PAYMENTS_EG);
        return [
            'orderNumber' => 'ORD-' . $num,
            'customer' => $cust['fullName'],
            'items' => $items,
            'total' => $total,
            'status' => $status,
            'paymentMethod' => $pay,
        ];
    }

    /** @return array{name:string, city:string, rating:float} */
    public function store(): array
    {
        $name = $this->pick(self::STORE_PARTS) . ' ' . $this->pick(self::STORE_SUFFIX);
        $city = $this->pick($this->isSA ? self::SA_CITIES : self::EG_CITIES)['name'];
        $rating = $this->int(35, 50) / 10;
        return ['name' => $name, 'city' => $city, 'rating' => $rating];
    }

    public function iban(): string
    {
        if ($this->isSA) {
            $bank = '80';
            $acct = $this->digits(18);
            $check = 98 - self::mod97($bank . $acct . '2810' . '00');
            return 'SA' . self::pad2($check) . $bank . $acct;
        }
        $bank = '0019';
        $branch = $this->digits(4);
        $acct = $this->digits(17);
        $check = 98 - self::mod97($bank . $branch . $acct . '1416' . '00');
        return 'EG' . self::pad2($check) . $bank . $branch . $acct;
    }

    public function vatNumber(): string
    {
        if ($this->isSA) {
            return '3' . $this->digits(13) . '3';
        }
        return $this->digits(9);
    }

    public function nationalId(): string
    {
        if (!$this->isSA) {
            $century = $this->int(2, 3);
            $yy = $century === 2 ? $this->int(60, 99) : $this->int(0, 24);
            $mm = $this->int(1, 12);
            $dd = $this->int(1, 28);
            $gov = $this->pick(self::EG_GOV_CODES);
            $serial = $this->digits(3);
            $g = $this->int(0, 9);
            $last = $this->digit();
            return $century . self::pad2($yy) . self::pad2($mm) . self::pad2($dd) . $gov . $serial . $g . $last;
        }
        $first = $this->int(1, 2);
        $body = $this->digits(8);
        $payload = $first . $body;
        return $payload . self::luhnCheckDigit($payload);
    }

    /** @return array{gregorian:string, hijri:array{year:int, month:int, day:int}, formatted:string} */
    public function hijriDate(): array
    {
        $y = $this->int(2024, 2026);
        $m = $this->int(1, 12);
        $d = $this->int(1, 28);
        $hijri = self::jdnToHijri(self::gregorianToJdn($y, $m, $d));
        return [
            'gregorian' => $y . '-' . self::pad2($m) . '-' . self::pad2($d),
            'hijri' => $hijri,
            'formatted' => $hijri['day'] . ' ' . self::HIJRI_MONTHS[$hijri['month'] - 1] . ' ' . $hijri['year'] . ' هـ',
        ];
    }

    /** @return array{author:string, rating:int, text:string} */
    public function review(): array
    {
        $rating = $this->int(1, 5);
        $text = $this->pick($rating >= 4 ? self::REVIEWS_POS : ($rating === 3 ? self::REVIEWS_NEU : self::REVIEWS_NEG));
        $author = $this->person()['fullName'];
        return ['author' => $author, 'rating' => $rating, 'text' => $text];
    }

    /** @return array{name:string, commercialRegistration:string} */
    public function company(): array
    {
        $name = 'شركة ' . $this->pick(self::COMPANY_WORDS) . ' ' . $this->pick(self::COMPANY_SUFFIX);
        $cr = $this->digits(10);
        return ['name' => $name, 'commercialRegistration' => $cr];
    }

    /**
     * @param string $kind persons|products|orders|addresses|reviews|companies|stores
     * @return array<int, mixed>
     */
    public function generate(string $kind, int $count): array
    {
        $makers = [
            'persons' => fn () => $this->person(),
            'products' => fn () => $this->product(),
            'orders' => fn () => $this->order(),
            'addresses' => fn () => $this->address(),
            'reviews' => fn () => $this->review(),
            'companies' => fn () => $this->company(),
            'stores' => fn () => $this->store(),
        ];
        if (!isset($makers[$kind])) {
            throw new \InvalidArgumentException(
                'generate: kind must be one of persons|products|orders|addresses|reviews|companies|stores'
            );
        }
        $out = [];
        for ($i = 0; $i < max(0, $count); $i++) {
            $out[] = $makers[$kind]();
        }
        return $out;
    }
}
