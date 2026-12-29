import { test } from 'node:test';
import assert from 'node:assert';
import { isOpen } from './openEvents';

const now = new Date('2026-12-29T12:00:00Z');

test('drops events that have ended', () => {
  assert.strictEqual(isOpen({ endDate: '2026-12-20T00:00:00Z' }, now), false);
  assert.strictEqual(isOpen({ startDate: '2026-12-01T00:00:00Z' }, now), false);
});

test('keeps running, upcoming and last-day events', () => {
  assert.strictEqual(isOpen({ startDate: '2026-12-01', endDate: '2027-01-05' }, now), true);
  assert.strictEqual(isOpen({ startDate: '2027-02-01', endDate: '2027-02-03' }, now), true);
  assert.strictEqual(isOpen({ endDate: '2026-12-29T00:00:00Z' }, now), true);
});

test('reads Firestore timestamps', () => {
  const at = (iso: string) => ({ toDate: () => new Date(iso) });
  assert.strictEqual(isOpen({ endDate: at('2026-12-01') }, now), false);
  assert.strictEqual(isOpen({ endDate: at('2027-01-01') }, now), true);
});

test('keeps events without a usable date', () => {
  assert.strictEqual(isOpen({}, now), true);
  assert.strictEqual(isOpen({ endDate: 'TBA' }, now), true);
});
