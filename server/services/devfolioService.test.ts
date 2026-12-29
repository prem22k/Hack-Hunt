import { test } from 'node:test';
import assert from 'node:assert';
import { normalizeDevfolio } from './devfolioService';

const item = {
  name: 'Innerve 11.0',
  slug: 'innerve-11',
  starts_at: '2027-01-29T04:30:00+00:00',
  ends_at: '2027-01-30T04:30:00+00:00',
  is_online: false,
  location: 'Army Institute of Technology, Pune',
  themes: [{ name: 'No Restrictions' }]
};

test('keeps the real dates and venue', () => {
  const result = normalizeDevfolio(item);
  assert.strictEqual(result?.startDate.toISOString(), '2027-01-29T04:30:00.000Z');
  assert.strictEqual(result?.endDate.toISOString(), '2027-01-30T04:30:00.000Z');
  assert.strictEqual(result?.mode, 'offline');
  assert.strictEqual(result?.location, 'Army Institute of Technology, Pune');
  assert.strictEqual(result?.registrationUrl, 'https://innerve-11.devfolio.co/');
});

test('skips events without dates and private events', () => {
  assert.strictEqual(normalizeDevfolio({ ...item, ends_at: null }), null);
  assert.strictEqual(normalizeDevfolio({ ...item, private: true }), null);
});
