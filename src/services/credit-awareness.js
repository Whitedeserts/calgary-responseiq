export const CREDIT_DOCUMENTATION_URL = 'https://doc.arcgis.com/en/arcgis-online/administer/credits.htm';

export const CREDIT_RATES = Object.freeze({
  serviceAreaPerFacility: 0.5,
  odPair: 0.0005,
  simpleRoute: 0.005,
  closestFacilityRoute: 0.5,
});

const validCount = (value) => Number.isFinite(Number(value)) && Number(value) >= 0;
const rounded = (value) => Math.round(value * 1000000) / 1000000;

export function estimateServiceArea({ facilityCount, thresholds = [] }) {
  if (!validCount(facilityCount)) return unknown('Service Area', 'The number of facilities is unavailable.');
  const count = Number(facilityCount);
  const credits = rounded(count * CREDIT_RATES.serviceAreaPerFacility);
  return plan('Service Area', 'Calculate dissolved driving-time coverage from the active fire stations.', credits, [
    `${count} active facilities × ${CREDIT_RATES.serviceAreaPerFacility} credits per service area = ${credits} estimated credits.`,
    `${thresholds.length || 0} break values (${thresholds.join(', ') || 'none'} minutes) are submitted in one service-area request and do not multiply the facility count.`,
  ]);
}

export function estimateOptimizedRoute({ originCount, destinationCount = 1 }) {
  if (!validCount(originCount) || !validCount(destinationCount)) return unknown('Optimized OD + Route', 'Origin or destination count is unavailable.');
  const origins = Number(originCount), destinations = Number(destinationCount), pairs = origins * destinations;
  const odCredits = rounded(pairs * CREDIT_RATES.odPair), primaryCredits = rounded(odCredits + CREDIT_RATES.simpleRoute), contingencyCredits = CREDIT_RATES.closestFacilityRoute, credits = rounded(primaryCredits + contingencyCredits);
  return plan('Fastest Station Route', 'Screen active stations with an Origin-Destination matrix and route the fastest station. If OD Matrix is unavailable, use one Closest Facility solve so the route workflow still completes.', credits, [
    `${origins} origins × ${destinations} destination × ${CREDIT_RATES.odPair} credits per OD pair = ${odCredits} credits.`,
    `Primary path: 1 final simple route × ${CREDIT_RATES.simpleRoute} credits = ${CREDIT_RATES.simpleRoute} credits; primary-path estimate = ${primaryCredits} credits.`,
    `Contingency disclosed before execution: up to 1 Closest Facility route × ${CREDIT_RATES.closestFacilityRoute} credits = ${contingencyCredits} credits, used only if OD Matrix is unavailable.`,
    `Maximum estimated exposure for the complete workflow = ${credits} credits.`,
  ], { primaryEstimatedCredits: primaryCredits, contingencyEstimatedCredits: contingencyCredits });
}

export function estimateSimpleRoute() {
  return plan('Assigned Station Route', 'Calculate one route from the assigned fire station to the selected incident.', CREDIT_RATES.simpleRoute, [
    `1 simple route × ${CREDIT_RATES.simpleRoute} credits = ${CREDIT_RATES.simpleRoute} estimated credits.`,
  ]);
}

export function estimateClosestFacility({ routeCount = 1 } = {}) {
  if (!validCount(routeCount)) return unknown('Closest Facility', 'The requested route count is unavailable.');
  const count = Number(routeCount), credits = rounded(count * CREDIT_RATES.closestFacilityRoute);
  return plan('Closest Facility', 'Find and return the closest available fire station route to the selected incident.', credits, [
    `${count} returned route × ${CREDIT_RATES.closestFacilityRoute} credits per closest-facility route = ${credits} estimated credits.`,
  ]);
}

function plan(name, description, estimatedCredits, breakdown, details = {}) {
  return { name, description, estimatedCredits, breakdown, estimateAvailable: true, rateBasis: 'Esri documented ArcGIS Online standard credit rates; estimate only.', ...details };
}

function unknown(name, warning) {
  return { name, description: name, estimatedCredits: null, breakdown: [], estimateAvailable: false, warning, rateBasis: 'Credit consumption could not be estimated.' };
}
