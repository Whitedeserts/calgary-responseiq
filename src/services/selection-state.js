let activeFeatureKey = null;

export function getActiveFeatureKey() {
  return activeFeatureKey;
}

export function setActiveFeatureKey(key) {
  activeFeatureKey = key || null;
  return activeFeatureKey;
}

export function clearActiveFeatureKey() {
  activeFeatureKey = null;
}
