import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canDeselect,
  emptyMapClickShouldDeselect,
  escapeShouldDeselect,
  featureClickAction,
} from '../utils/selection-policy.js';

test('empty map click deselects in inspection mode', () => {
  assert.equal(emptyMapClickShouldDeselect({
    clickMode: 'inspect',
    relocatingIncident: null,
    featureHit: false,
  }), true);
});

test('feature click replaces selection instead of triggering empty-map deselection', () => {
  assert.equal(emptyMapClickShouldDeselect({
    clickMode: 'inspect',
    relocatingIncident: null,
    featureHit: true,
  }), false);
});

test('empty map click does not deselect during placement or relocation', () => {
  for (const clickMode of ['incident', 'station', 'closure']) {
    assert.equal(emptyMapClickShouldDeselect({ clickMode, relocatingIncident: null, featureHit: false }), false);
  }
  assert.equal(emptyMapClickShouldDeselect({
    clickMode: 'inspect',
    relocatingIncident: 12,
    featureHit: false,
  }), false);
});

test('Escape deselects in inspection mode', () => {
  assert.equal(escapeShouldDeselect({
    key: 'Escape',
    defaultPrevented: false,
    clickMode: 'inspect',
    relocatingIncident: null,
  }), true);
});

test('Escape respects prevented events and active map tools', () => {
  assert.equal(escapeShouldDeselect({ key: 'Escape', defaultPrevented: true, clickMode: 'inspect', relocatingIncident: null }), false);
  assert.equal(escapeShouldDeselect({ key: 'Enter', defaultPrevented: false, clickMode: 'inspect', relocatingIncident: null }), false);
  assert.equal(escapeShouldDeselect({ key: 'Escape', defaultPrevented: false, clickMode: 'incident', relocatingIncident: null }), false);
  assert.equal(escapeShouldDeselect({ key: 'Escape', defaultPrevented: false, clickMode: 'inspect', relocatingIncident: 12 }), false);
});

test('clicking the selected feature again deselects it', () => {
  assert.equal(featureClickAction({ activeKey: 'camera:80', clickedKey: 'camera:80', clickMode: 'inspect', relocatingIncident: null }), 'deselect');
});

test('clicking a different feature replaces the selection', () => {
  assert.equal(featureClickAction({ activeKey: 'camera:80', clickedKey: 'station:12', clickMode: 'inspect', relocatingIncident: null }), 'select');
});

test('feature toggle is ignored while a map editing tool is active', () => {
  assert.equal(featureClickAction({ activeKey: 'camera:80', clickedKey: 'camera:80', clickMode: 'incident', relocatingIncident: null }), 'ignore');
  assert.equal(featureClickAction({ activeKey: 'camera:80', clickedKey: 'camera:80', clickMode: 'inspect', relocatingIncident: 7 }), 'ignore');
});

test('shared deselection policy requires inspection mode without relocation', () => {
  assert.equal(canDeselect({ clickMode: 'inspect', relocatingIncident: null }), true);
  assert.equal(canDeselect({ clickMode: 'closure', relocatingIncident: null }), false);
  assert.equal(canDeselect({ clickMode: 'inspect', relocatingIncident: 3 }), false);
});
