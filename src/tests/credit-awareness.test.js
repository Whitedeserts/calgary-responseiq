import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateServiceArea, estimateOptimizedRoute, estimateSimpleRoute, estimateClosestFacility } from '../services/credit-awareness.js';

test('service area estimate uses active facility count once for multiple breaks', () => {
  const result = estimateServiceArea({ facilityCount: 43, thresholds: [4, 8, 12] });
  assert.equal(result.estimatedCredits, 21.5);
  assert.match(result.breakdown[1], /one service-area request/);
});

test('optimized route estimate totals OD pairs and final simple route', () => {
  const result = estimateOptimizedRoute({ originCount: 43, destinationCount: 1 });
  assert.equal(result.primaryEstimatedCredits, 0.0265);
  assert.equal(result.contingencyEstimatedCredits, 0.5);
  assert.equal(result.estimatedCredits, 0.5265);
  assert.match(result.breakdown.at(-1), /Maximum estimated exposure/);
});

test('assigned route and closest facility use documented transaction rates', () => {
  assert.equal(estimateSimpleRoute().estimatedCredits, 0.005);
  assert.equal(estimateClosestFacility().estimatedCredits, 0.5);
});

test('missing inputs produce an explicit unknown estimate', () => {
  const result = estimateServiceArea({ facilityCount: undefined, thresholds: [4] });
  assert.equal(result.estimateAvailable, false);
  assert.equal(result.estimatedCredits, null);
  assert.match(result.warning, /unavailable/);
});
