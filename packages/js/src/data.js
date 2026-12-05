// Roeia Fake Arabic — datasets (frozen by the implementation contract).
// Array order matters: seeded vectors pin pick() results by index.

export const SA_MALE = ['محمد', 'عبدالله', 'خالد', 'فهد', 'سلمان', 'عبدالرحمن', 'فيصل', 'تركي', 'ناصر', 'سعد', 'ماجد', 'ريان', 'زياد', 'عمر', 'يوسف', 'إبراهيم', 'حسن', 'علي', 'أحمد', 'سامي'];
export const SA_MALE_LATIN = ['mohammed', 'abdullah', 'khaled', 'fahad', 'salman', 'abdulrahman', 'faisal', 'turki', 'nasser', 'saad', 'majed', 'rayan', 'ziyad', 'omar', 'yousef', 'ibrahim', 'hassan', 'ali', 'ahmed', 'sami'];
export const SA_FEMALE = ['نورة', 'سارة', 'ريم', 'لطيفة', 'هيا', 'الجوهرة', 'منيرة', 'أمل', 'دانة', 'لمى', 'شهد', 'رنا', 'عبير', 'حصة', 'موضي', 'العنود', 'سلمى', 'وعد', 'جود', 'لين'];
export const SA_FEMALE_LATIN = ['noura', 'sara', 'reem', 'latifa', 'haya', 'aljawhara', 'munira', 'amal', 'dana', 'lama', 'shahad', 'rana', 'abeer', 'hessa', 'modi', 'alanoud', 'salma', 'waad', 'joud', 'leen'];
export const SA_FAMILY = ['العتيبي', 'القحطاني', 'الشمري', 'الدوسري', 'المطيري', 'الغامدي', 'الزهراني', 'الحربي', 'الشهري', 'الأسمري', 'القاضي', 'السبيعي', 'الرشيدي', 'العنزي', 'المالكي', 'الحازمي', 'البقمي', 'الثبيتي', 'اليامي', 'الخالدي'];
export const SA_FAMILY_LATIN = ['alotaibi', 'alqahtani', 'alshammari', 'aldosari', 'almutairi', 'alghamdi', 'alzahrani', 'alharbi', 'alshehri', 'alasmari', 'alqadi', 'alsubaie', 'alrashidi', 'alanzi', 'almalki', 'alhazmi', 'albuqami', 'althubaiti', 'alyami', 'alkhaldi'];

export const EG_MALE = ['أحمد', 'محمد', 'محمود', 'كريم', 'عمر', 'يوسف', 'خالد', 'طارق', 'سامح', 'هاني', 'عمرو', 'مصطفى', 'إسلام', 'وليد', 'حسام', 'أشرف', 'مينا', 'جورج', 'باسم', 'شريف'];
export const EG_MALE_LATIN = ['ahmed', 'mohamed', 'mahmoud', 'karim', 'omar', 'youssef', 'khaled', 'tarek', 'sameh', 'hany', 'amr', 'mostafa', 'islam', 'walid', 'hossam', 'ashraf', 'mina', 'george', 'bassem', 'sherif'];
export const EG_FEMALE = ['فاطمة', 'مريم', 'نورهان', 'آية', 'سارة', 'هبة', 'دينا', 'رنا', 'منى', 'هالة', 'ياسمين', 'ندى', 'شيماء', 'إسراء', 'أسماء', 'مروة', 'ريهام', 'دعاء', 'سلمى', 'حبيبة'];
export const EG_FEMALE_LATIN = ['fatma', 'mariam', 'nourhan', 'aya', 'sara', 'heba', 'dina', 'rana', 'mona', 'hala', 'yasmin', 'nada', 'shaimaa', 'esraa', 'asmaa', 'marwa', 'reham', 'doaa', 'salma', 'habiba'];
export const EG_FAMILY = ['السيد', 'حسن', 'علي', 'إبراهيم', 'محمود', 'عبدالرحمن', 'الشاذلي', 'النجار', 'عوض', 'سليم', 'فؤاد', 'رمضان', 'عثمان', 'الشرقاوي', 'الحسيني', 'عبدالله', 'منصور', 'زكي', 'بدوي', 'الهواري'];
export const EG_FAMILY_LATIN = ['elsayed', 'hassan', 'ali', 'ibrahim', 'mahmoud', 'abdelrahman', 'elshazly', 'elnaggar', 'awad', 'selim', 'fouad', 'ramadan', 'osman', 'elsharkawy', 'elhusseiny', 'abdullah', 'mansour', 'zaki', 'badawi', 'elhossary'];

export const SA_CITIES = [
  { name: 'الرياض', districts: ['النرجس', 'الياسمين', 'حطين', 'الملقا', 'العليا', 'الروضة'] },
  { name: 'جدة', districts: ['الروضة', 'السلامة', 'الحمراء', 'أبحر', 'الصفا', 'النزهة'] },
  { name: 'الدمام', districts: ['الشاطئ', 'الفيصلية', 'النور', 'الجامعيين'] },
  { name: 'مكة المكرمة', districts: ['العزيزية', 'الشوقية', 'العوالي', 'النسيم'] },
  { name: 'المدينة المنورة', districts: ['العوالي', 'قربان', 'العزيزية', 'الخالدية'] },
  { name: 'الخبر', districts: ['العقربية', 'الراكة', 'الكورنيش', 'الجسر'] },
];
export const EG_CITIES = [
  { name: 'القاهرة', districts: ['مدينة نصر', 'المعادي', 'الزمالك', 'مصر الجديدة', 'حلوان', 'شبرا'] },
  { name: 'الجيزة', districts: ['الدقي', 'المهندسين', 'فيصل', 'الهرم', 'أكتوبر'] },
  { name: 'الإسكندرية', districts: ['سموحة', 'محرم بك', 'سيدي بشر', 'العصافرة', 'المنتزه'] },
  { name: 'المنصورة', districts: ['حي الجامعة', 'توريل', 'جديلة', 'سندوب'] },
  { name: 'طنطا', districts: ['حي أول', 'حي ثان', 'الاستاد'] },
];

export const STREETS = ['الملك فهد', 'الأمير سلطان', 'التحلية', 'العروبة', 'الجامعة', 'النيل', 'الجمهورية', 'التحرير', 'البحر', 'النصر'];

export const CATEGORIES = ['إلكترونيات', 'أزياء', 'أغذية ومشروبات', 'المنزل والمطبخ', 'الجمال والعناية', 'رياضة'];

export const PRODUCTS = {
  'إلكترونيات': [
    { name: 'سماعات لاسلكية بعزل ضوضاء', min: 149, max: 899 },
    { name: 'ساعة ذكية بشاشة أموليد', min: 299, max: 1499 },
    { name: 'هاتف ذكي 256 جيجا', min: 999, max: 4999 },
    { name: 'شاحن سريع 65 واط', min: 49, max: 199 },
    { name: 'مكبر صوت محمول', min: 99, max: 599 },
    { name: 'لوحة مفاتيح ميكانيكية', min: 199, max: 799 },
  ],
  'أزياء': [
    { name: 'عباية سوداء مطرزة', min: 199, max: 899 },
    { name: 'حذاء رياضي خفيف', min: 149, max: 649 },
    { name: 'حقيبة جلد طبيعي', min: 249, max: 1299 },
    { name: 'ساعة يد كلاسيكية', min: 299, max: 1999 },
    { name: 'قميص قطني صيفي', min: 79, max: 299 },
    { name: 'نظارة شمسية', min: 99, max: 499 },
  ],
  'أغذية ومشروبات': [
    { name: 'قهوة عربية فاخرة 500 جرام', min: 39, max: 129 },
    { name: 'تمر سكري فاخر كيلو', min: 45, max: 180 },
    { name: 'عسل طبيعي 500 مل', min: 59, max: 249 },
    { name: 'زيت زيتون بكر لتر', min: 35, max: 120 },
    { name: 'شوكولاتة بلجيكية', min: 25, max: 99 },
    { name: 'أرز بسمتي 5 كيلو', min: 49, max: 159 },
  ],
  'المنزل والمطبخ': [
    { name: 'طقم قدور جرانيت', min: 199, max: 899 },
    { name: 'مصباح مكتب ذكي', min: 79, max: 349 },
    { name: 'كرسي مكتب مريح', min: 349, max: 1499 },
    { name: 'منظم أدراج خشبي', min: 59, max: 249 },
    { name: 'غلاية كهربائية', min: 89, max: 399 },
    { name: 'طقم مفارش قطن', min: 149, max: 599 },
  ],
  'الجمال والعناية': [
    { name: 'عطر شرقي فاخر', min: 149, max: 899 },
    { name: 'سيروم فيتامين سي', min: 69, max: 299 },
    { name: 'كريم ترطيب طبيعي', min: 39, max: 149 },
    { name: 'زيت أرغان للشعر', min: 49, max: 199 },
    { name: 'مجموعة مكياج متكاملة', min: 129, max: 549 },
    { name: 'صابون طبيعي بالعسل', min: 19, max: 79 },
  ],
  'رياضة': [
    { name: 'سجادة يوغا سميكة', min: 59, max: 249 },
    { name: 'دمبل قابل للتعديل', min: 149, max: 699 },
    { name: 'حقيبة رياضية مقاومة للماء', min: 89, max: 349 },
    { name: 'زجاجة ماء رياضية لتر', min: 29, max: 99 },
    { name: 'حبل قفز احترافي', min: 25, max: 89 },
    { name: 'قفازات تدريب', min: 39, max: 149 },
  ],
};

export const STORE_PARTS = ['نور', 'الأصالة', 'الخليج', 'النخبة', 'الرواد', 'المتميز', 'الأفق', 'الواحة', 'الصفوة', 'الريان'];
export const STORE_SUFFIX = ['ستور', 'ماركت', 'شوب', 'بازار', 'مول', 'متجر'];

export const REVIEWS_POS = ['جودة ممتازة وتوصيل سريع، أنصح فيه بقوة', 'تجربة رائعة من الطلب للتسليم', 'المنتج مطابق للوصف تماماً وسعره مناسب', 'تعامل راقي وتغليف محترم', 'وصلني بسرعة وجودته فاقت توقعاتي'];
export const REVIEWS_NEU = ['المنتج جيد لكن التوصيل تأخر يومين', 'جودة مقبولة مقابل السعر', 'تجربة عادية، لا بأس بها', 'المنتج كما هو موصوف لكن التغليف يحتاج تحسين'];
export const REVIEWS_NEG = ['وصلني منتج مختلف عن الصورة', 'الجودة أقل مما توقعت', 'تأخر التوصيل كثيراً عن الموعد', 'خدمة العملاء لم ترد على استفساري'];

export const COMPANY_WORDS = ['النور', 'الأفق', 'الريادة', 'الخليج', 'المستقبل', 'الإتقان', 'التميز', 'البناء', 'التقنية', 'الرقمية'];
export const COMPANY_SUFFIX = ['للتجارة', 'للتقنية', 'للاستثمار', 'للخدمات', 'للمقاولات', 'للتجارة والتوزيع'];

export const ORDER_STATUSES = ['جديد', 'قيد التجهيز', 'تم الشحن', 'تم التوصيل', 'ملغي'];
export const PAYMENTS_SA = ['مدى', 'Apple Pay', 'STC Pay', 'بطاقة ائتمانية', 'الدفع عند الاستلام'];
export const PAYMENTS_EG = ['بطاقة بنكية', 'فودافون كاش', 'إنستاباي', 'الدفع عند الاستلام'];
export const EG_PHONE_PREFIXES = ['010', '011', '012', '015'];
export const EG_GOV_CODES = ['01', '02', '03', '04', '11', '12', '13', '14', '15', '16', '17', '18', '19', '21', '22', '23', '24', '25', '26', '27', '28', '29', '31', '32', '33', '34', '35'];

export const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني', 'جمادى الأولى', 'جمادى الثانية', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
