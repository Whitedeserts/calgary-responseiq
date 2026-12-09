export function canDeselect({ clickMode, relocatingIncident }) {
  return clickMode === 'inspect' && !relocatingIncident;
}

export function emptyMapClickShouldDeselect({ clickMode, relocatingIncident, featureHit }) {
  return canDeselect({ clickMode, relocatingIncident }) && !featureHit;
}

export function escapeShouldDeselect({ key, defaultPrevented, clickMode, relocatingIncident }) {
  return key === 'Escape' && !defaultPrevented && canDeselect({ clickMode, relocatingIncident });
}

export function featureClickAction({ activeKey, clickedKey, clickMode, relocatingIncident }) {
  if (!canDeselect({ clickMode, relocatingIncident }) || !clickedKey) return 'ignore';
  return activeKey === clickedKey ? 'deselect' : 'select';
}
