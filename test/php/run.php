<?php

declare(strict_types=1);

// Plain-PHP test runner (no Composer/PHPUnit needed):
//   php test/php/run.php
// Exits non-zero on the first failing group summary.

require_once __DIR__ . '/../../php/src/Generator.php';
require_once __DIR__ . '/../../php/src/Exporters.php';

use Roeia\FakeArabic\Generator;
use Roeia\FakeArabic\Exporters;

$checks = 0;
$failures = 0;

function ok(bool $condition, string $label): void
{
    global $checks, $failures;
    $checks++;
    if (!$condition) {
        $failures++;
        fwrite(STDERR, "FAIL: $label\n");
    }
}

function deepEqual(mixed $a, mixed $b): bool
{
    if (is_array($a) && is_array($b)) {
        if (array_keys($a) !== array_keys($b)) {
            return false;
        }
        foreach ($a as $key => $value) {
            if (!deepEqual($value, $b[$key])) {
                return false;
            }
        }
        return true;
    }
    if ((is_float($a) || is_int($a)) && (is_float($b) || is_int($b))) {
        return abs((float) $a - (float) $b) < 1e-9;
    }
    return $a === $b;
}

function ibanMod97Valid(string $iban): bool
{
    $rearranged = substr($iban, 4) . substr($iban, 0, 4);
    $numeric = '';
    foreach (str_split($rearranged) as $ch) {
        $numeric .= ctype_digit($ch) ? $ch : (string) (ord($ch) - 55);
    }
    $remainder = 0;
    foreach (str_split($numeric) as $ch) {
        $remainder = ($remainder * 10 + (ord($ch) - 48)) % 97;
    }
    return $remainder === 1;
}

function luhnValid(string $digits): bool
{
    $sum = 0;
    $len = strlen($digits);
    for ($i = 0; $i < $len; $i++) {
        $d = ord($digits[$len - 1 - $i]) - 48;
        if ($i % 2 === 1) {
            $d *= 2;
            if ($d > 9) {
                $d -= 9;
            }
        }
        $sum += $d;
    }
    return $sum % 10 === 0;
}

function egNationalIdValid(string $id, array $govCodes): bool
{
    if (preg_match('/^\d{14}$/', $id) !== 1) {
        return false;
    }
    $century = $id[0];
    if ($century !== '2' && $century !== '3') {
        return false;
    }
    $year = ($century === '2' ? 1900 : 2000) + (int) substr($id, 1, 2);
    $month = (int) substr($id, 3, 2);
    $day = (int) substr($id, 5, 2);
    if (!checkdate($month, $day, $year)) {
        return false;
    }
    return in_array(substr($id, 7, 2), $govCodes, true);
}

// ---- Shared seeded vectors (fresh generator per section) ----
$vectors = json_decode((string) file_get_contents(__DIR__ . '/../vectors.json'), true);
$sectionMethods = [
    'persons' => 'person',
    'products' => 'product',
    'phones' => 'phone',
    'addresses' => 'address',
    'orders' => 'order',
    'ibans' => 'iban',
    'vatNumbers' => 'vatNumber',
    'nationalIds' => 'nationalId',
    'reviews' => 'review',
    'companies' => 'company',
    'stores' => 'store',
    'hijriDates' => 'hijriDate',
];
$groups = [
    ['seed42SA', 42, 'ar-SA'],
    ['seed7EG', 7, 'ar-EG'],
];
foreach ($groups as [$group, $seed, $locale]) {
    foreach ($vectors[$group] as $section => $expected) {
        $gen = Generator::create($seed, $locale);
        $method = $sectionMethods[$section];
        $got = [];
        foreach ($expected as $_) {
            $got[] = $gen->$method();
        }
        ok(deepEqual($got, $expected), "vectors $group.$section");
    }
}

// ---- Determinism ----
$run = static function (): array {
    $gen = Generator::create(123, 'ar-EG');
    return [$gen->person(), $gen->product(), $gen->order(), $gen->iban(), $gen->review(), $gen->hijriDate()];
};
ok(deepEqual($run(), $run()), 'determinism: same seed reproduces sequence');
$a = Generator::create(1, 'ar-SA');
$b = Generator::create(2, 'ar-SA');
$seqA = [];
$seqB = [];
for ($i = 0; $i < 5; $i++) {
    $seqA[] = $a->person();
    $seqB[] = $b->person();
}
ok(!deepEqual($seqA, $seqB), 'determinism: different seed differs');

try {
    Generator::create(1, 'en-US');
    ok(false, 'unsupported locale throws');
} catch (InvalidArgumentException) {
    ok(true, 'unsupported locale throws');
}

// ---- Identifier validity ----
$gen = Generator::create(100, 'ar-SA');
$all = true;
for ($i = 0; $i < 1000; $i++) {
    $all = $all && preg_match('/^05\d{8}$/', $gen->phone()) === 1;
}
ok($all, '1000 SA phones match ^05\d{8}$');

$gen = Generator::create(100, 'ar-EG');
$all = true;
for ($i = 0; $i < 1000; $i++) {
    $all = $all && preg_match('/^(010|011|012|015)\d{8}$/', $gen->phone()) === 1;
}
ok($all, '1000 EG phones match ^(010|011|012|015)\d{8}$');

$gen = Generator::create(200, 'ar-SA');
$all = true;
for ($i = 0; $i < 200; $i++) {
    $iban = $gen->iban();
    $all = $all && preg_match('/^SA\d{22}$/', $iban) === 1 && ibanMod97Valid($iban);
}
ok($all, '200 SA IBANs mod-97 valid');

$gen = Generator::create(200, 'ar-EG');
$all = true;
for ($i = 0; $i < 200; $i++) {
    $iban = $gen->iban();
    $all = $all && preg_match('/^EG\d{27}$/', $iban) === 1 && ibanMod97Valid($iban);
}
ok($all, '200 EG IBANs mod-97 valid');

$gen = Generator::create(300, 'ar-SA');
$all = true;
for ($i = 0; $i < 200; $i++) {
    $id = $gen->nationalId();
    $all = $all && preg_match('/^[12]\d{9}$/', $id) === 1 && luhnValid($id);
}
ok($all, '200 SA national IDs Luhn-valid');

$govCodes = ['01', '02', '03', '04', '11', '12', '13', '14', '15', '16', '17', '18', '19', '21', '22', '23', '24', '25', '26', '27', '28', '29', '31', '32', '33', '34', '35'];
$gen = Generator::create(300, 'ar-EG');
$all = true;
for ($i = 0; $i < 200; $i++) {
    $all = $all && egNationalIdValid($gen->nationalId(), $govCodes);
}
ok($all, '200 EG national IDs structurally valid');

$sa = Generator::create(400, 'ar-SA');
$eg = Generator::create(400, 'ar-EG');
$all = true;
for ($i = 0; $i < 200; $i++) {
    $all = $all && preg_match('/^3\d{13}3$/', $sa->vatNumber()) === 1;
    $all = $all && preg_match('/^\d{9}$/', $eg->vatNumber()) === 1;
}
ok($all, 'VAT numbers: SA 3…3 (15), EG 9 digits');

// ---- Exporters ----
$gen = Generator::create(5, 'ar-SA');
$rows = $gen->generate('products', 3);
$text = Exporters::toJSON($rows);
ok(str_contains($text, "\n    ") || str_contains($text, "\n  "), 'toJSON pretty-printed');
ok(deepEqual(json_decode($text, true), $rows), 'toJSON round-trips');

$csvRows = [
    ['name' => 'a,b', 'note' => 'say "hi"', 'memo' => "line1\nline2", 'price' => 10, 'old' => null],
    ['name' => 'plain', 'note' => 'ok', 'memo' => '', 'price' => 0, 'old' => 5],
];
$lines = explode("\n", Exporters::toCSV($csvRows));
ok($lines[0] === 'name,note,memo,price,old', 'toCSV header');
ok($lines[1] === '"a,b","say ""hi""","line1', 'toCSV quoting line 1');
ok($lines[2] === 'line2",10,', 'toCSV quoting line 2 (null empty)');
ok($lines[3] === 'plain,ok,,0,5', 'toCSV plain row');
ok(Exporters::toCSV([]) === '', 'toCSV empty rows');

$sqlRows = [
    ['name' => "o'clock", 'price' => 12.5, 'old' => null],
    ['name' => 'تمر', 'price' => 30, 'old' => 40],
];
ok(
    Exporters::toSQL('products', $sqlRows)
        === "INSERT INTO `products` (`name`,`price`,`old`) VALUES ('o''clock',12.5,NULL),('تمر',30,40);",
    'toSQL escaping + NULL + bare numbers'
);
ok(Exporters::toSQL('products', []) === '', 'toSQL empty rows');
foreach (['x; DROP TABLE y', 'a b', '1abc', 'a-b', '', 'a`b'] as $bad) {
    try {
        Exporters::toSQL($bad, [['a' => 1]]);
        ok(false, "toSQL rejects table '$bad'");
    } catch (InvalidArgumentException) {
        ok(true, "toSQL rejects table '$bad'");
    }
}

// ---- Bulk generate ----
$gen = Generator::create(9, 'ar-SA');
foreach (['persons', 'products', 'orders', 'addresses', 'reviews', 'companies', 'stores'] as $kind) {
    ok(count($gen->generate($kind, 4)) === 4, "generate('$kind', 4)");
}
try {
    $gen->generate('widgets', 1);
    ok(false, 'generate unknown kind throws');
} catch (InvalidArgumentException) {
    ok(true, 'generate unknown kind throws');
}

echo "PHP: $checks checks, $failures failures\n";
exit($failures === 0 ? 0 : 1);
