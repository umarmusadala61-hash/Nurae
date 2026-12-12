import { toWords } from './words.js';
import assert from 'node:assert';
assert.strictEqual(toWords(1923000), 'One Million, Nine Hundred and Twenty-Three Thousand Naira Only.');
assert.strictEqual(toWords(390000), 'Three Hundred and Ninety Thousand Naira Only.');
assert.strictEqual(toWords(0), 'Zero Naira Only.');
assert.strictEqual(toWords(1000050), 'One Million and Fifty Naira Only.');
assert.strictEqual(toWords(2800.5), 'Two Thousand, Eight Hundred Naira and Fifty Kobo Only.');
console.log('words tests passed');
