import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  decodeOrderPayload,
  encodeOrderPayload,
  ensureEmailPayloadLimit,
  escapeHtml,
  formatDeliveryFee,
  formatMoney,
  generateOrderRef,
  minifyHtml,
} from '../src/lib/orderUtils.js';
import { categories, products } from '../src/data/products.js';
import { customFeatureImage, galleryImages, heroImage, logoUrl } from '../src/data/media.js';

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

console.log('Running Sugar Petals Confectioneries test suite...\n');

test('orderUtils: UTF-8 base64url encode/decode roundtrip', () => {
  const order = {
    id: 'SP-261203-ABCD',
    ref: 'SP-261203-ABCD',
    status: 'pending_admin_review',
    customer: { name: 'Aisha & <Friends>', city: 'Doha' },
    items: [{ id: 'sp-truffle-cream', name: 'Truffle Chocolate Cream Cake (Eggless) 🍫', quantity: 2, price_in_cents: 12000 }],
    subtotal_in_cents: 24000,
    total_in_cents: 24000,
  };
  const encoded = encodeOrderPayload(order);
  assert.ok(!encoded.includes('+') && !encoded.includes('/') && !encoded.includes('='));
  const decoded = decodeOrderPayload(encoded);
  assert.equal(decoded.ref, order.ref);
  assert.equal(decoded.customer.name, 'Aisha & <Friends>');
  assert.equal(decoded.items[0].name, 'Truffle Chocolate Cream Cake (Eggless) 🍫');
});

test('orderUtils: escapeHtml & minifyHtml sanitize safely', () => {
  assert.equal(escapeHtml('<script>"\'&</script>'), '&lt;script&gt;&quot;&#39;&amp;&lt;/script&gt;');
  assert.equal(minifyHtml('<div>\n  <span>  Hi  </span>\n</div>'), '<div><span> Hi </span></div>');
});

test('orderUtils: QAR currency & delivery fee formatting', () => {
  assert.equal(formatMoney(0, 'QAR'), 'Price on request');
  assert.equal(formatMoney(15000, 'QAR'), 'QAR 150');
  assert.equal(formatMoney(15050, 'QAR'), 'QAR 150.50');
  assert.equal(formatDeliveryFee(null, 'QAR'), 'Pending Review');
  assert.equal(formatDeliveryFee(0, 'QAR'), 'Free Delivery');
  assert.equal(formatDeliveryFee(2500, 'QAR'), 'QAR 25');
});

test('orderUtils: EmailJS 42KB payload cap trims large HTML keys', () => {
  const big = { order_ref: 'SP-1', invoice_html: 'x'.repeat(45000) };
  const trimmed = ensureEmailPayloadLimit(big, 42000);
  assert.equal('invoice_html' in trimmed, false);
  assert.equal(trimmed.order_ref, 'SP-1');
  assert.match(generateOrderRef(), /^SP-\d{6}-[A-Z0-9]{4}$/);
});

test('catalog & media: all referenced local images exist in public/', () => {
  assert.ok(categories.includes('All') && products.length === 12);
  const paths = new Set([
    logoUrl,
    heroImage.src,
    customFeatureImage.src,
    ...galleryImages.map((g) => g.src),
    ...products.map((p) => p.image).filter(Boolean),
  ]);
  for (const rel of paths) {
    const full = path.join('public', rel.replace(/^\//, ''));
    assert.ok(fs.existsSync(full), `Missing asset: ${full}`);
  }
});

test('palette: strictly only the 5 brand hex colors across src/, index.html, and favicon.svg', () => {
  const allowed = new Set(['#C59860', '#FEF6EF', '#592814', '#616C50', '#A84C5B']);
  const files = ['index.html', 'public/favicon.svg'];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else files.push(full);
    }
  };
  walk('src');
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const matches = text.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    for (const hex of matches) {
      assert.ok(allowed.has(hex.toUpperCase()), `Stray hex ${hex} found in ${file}`);
    }
  }
});

test('checkout sends only admin alert and admin can delete orders in schema', () => {
  const checkoutSrc = fs.readFileSync('src/pages/CheckoutPage.jsx', 'utf8');
  assert.ok(checkoutSrc.includes('sendAdminOrderAlert'));
  assert.ok(!checkoutSrc.includes('sendCustomerOrderReceivedEmail'));

  const schemaSql = fs.readFileSync('supabase/schema.sql', 'utf8');
  assert.ok(schemaSql.includes('Admin deletes orders'));
  assert.ok(schemaSql.includes('GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders TO authenticated'));
});

console.log(`\nAll ${passed} tests passed!`);
