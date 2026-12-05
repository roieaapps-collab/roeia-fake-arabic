// Roeia Fake Arabic — Node.js example.
// Run: node examples/node.js
import { createGenerator, toCSV, toSQL } from '../packages/js/src/index.js';

const gen = createGenerator({ seed: 42, locale: 'ar-SA' });

const products = gen.generate('products', 5);
console.log('--- 5 products (seed 42, ar-SA) ---');
for (const p of products) {
  console.log(`${p.sku}  ${p.name}  —  ${p.price} ${p.currency}  ★${p.rating}`);
}

console.log('\n--- CSV ---');
console.log(toCSV(products));

console.log('\n--- SQL ---');
console.log(toSQL('products', products));

console.log('\n--- A person, an order, a valid IBAN ---');
console.log(gen.person());
console.log(gen.order());
console.log(gen.iban(), gen.vatNumber(), gen.nationalId());
