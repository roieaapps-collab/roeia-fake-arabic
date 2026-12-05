<?php

declare(strict_types=1);

// Roeia Fake Arabic — PHP example.
// Run: php examples/php.php
// (With Composer: require 'vendor/autoload.php' instead of the two lines below.)

require_once __DIR__ . '/../php/src/Generator.php';
require_once __DIR__ . '/../php/src/Exporters.php';

use Roeia\FakeArabic\Generator;
use Roeia\FakeArabic\Exporters;

$gen = Generator::create(42, 'ar-SA');

$products = $gen->generate('products', 5);
echo "--- 5 products (seed 42, ar-SA) ---\n";
foreach ($products as $p) {
    echo "{$p['sku']}  {$p['name']}  —  {$p['price']} {$p['currency']}  ★{$p['rating']}\n";
}

echo "\n--- CSV ---\n";
echo Exporters::toCSV($products), "\n";

echo "\n--- SQL ---\n";
echo Exporters::toSQL('products', $products), "\n";

echo "\n--- A person, an order, a valid IBAN ---\n";
print_r($gen->person());
print_r($gen->order());
echo $gen->iban(), ' ', $gen->vatNumber(), ' ', $gen->nationalId(), "\n";
