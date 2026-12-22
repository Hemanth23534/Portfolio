/**
 * Route-based depth and environment mapping for the interactive portfolio.
 * Navigating between routes smoothly transitions depth, fog density, lighting,
 * torch intensity, HUD telemetry, and generative Web Audio cutoff.
 */
export const ABYSS_ZONES = {
  '/': {
    id: 'sunlight',
    index: 0,
    name: 'LAYER 01 // IDENTITY',
    rangeLabel: '0–200 m',
    depthMeters: 110,
    depthNormalized: 0.01,
    pressureAtm: 12,
    tempC: 18.4,
    daylightPct: 78,
    fogDensity: 0.042,
    ambientIntensity: 0.9,
    torchStrength: 0.0,
    torchCursor: false,
    // Hydrophone audio settings
    cutoffHz: 2200,
    droneHz: 65.4, // C2
    noiseGain: 0.16,
  },
  '/experience': {
    id: 'twilight',
    index: 1,
    name: 'LAYER 02 // EXPERIENCE & SKILLS',
    rangeLabel: '200–1,000 m',
    depthMeters: 640,
    depthNormalized: 0.06,
    pressureAtm: 65,
    tempC: 6.8,
    daylightPct: 9,
    fogDensity: 0.056,
    ambientIntensity: 0.56,
    torchStrength: 0.25,
    torchCursor: false,
    cutoffHz: 1150,
    droneHz: 51.9, // G#1
    noiseGain: 0.19,
  },
  '/projects': {
    id: 'midnight',
    index: 2,
    name: 'LAYER 03 // PROJECTS',
    rangeLabel: '1,000–4,000 m',
    depthMeters: 2480,
    depthNormalized: 0.23,
    pressureAtm: 249,
    tempC: 2.6,
    daylightPct: 0,
    fogDensity: 0.072,
    ambientIntensity: 0.24,
    torchStrength: 1.0,
    torchCursor: true,
    cutoffHz: 540,
    droneHz: 41.2, // E1
    noiseGain: 0.21,
  },
  '/certifications': {
    id: 'abyssal',
    index: 3,
    name: 'LAYER 04 // CREDENTIALS',
    rangeLabel: '4,000–6,000 m',
    depthMeters: 4920,
    depthNormalized: 0.45,
    pressureAtm: 493,
    tempC: 1.4,
    daylightPct: 0,
    fogDensity: 0.08,
    ambientIntensity: 0.22,
    torchStrength: 0.85,
    torchCursor: true,
    cutoffHz: 350,
    droneHz: 36.7, // D1
    noiseGain: 0.22,
  },
  '/contact': {
    id: 'hadal',
    index: 4,
    name: 'LAYER 05 // CONTACT',
    rangeLabel: '6,000–10,935 m',
    depthMeters: 10935,
    depthNormalized: 1.0,
    pressureAtm: 1086,
    tempC: 1.1,
    daylightPct: 0,
    fogDensity: 0.088,
    ambientIntensity: 0.16,
    torchStrength: 0.9,
    torchCursor: true,
    cutoffHz: 220,
    droneHz: 30.87, // B0
    noiseGain: 0.24,
  },
};

export const ZONE_ORDER = ['/', '/experience', '/projects', '/certifications', '/contact'];

export function getZoneByPath(pathname) {
  if (ABYSS_ZONES[pathname]) return ABYSS_ZONES[pathname];
  const matched = ZONE_ORDER.find((p) => p !== '/' && pathname.startsWith(p));
  return matched ? ABYSS_ZONES[matched] : ABYSS_ZONES['/'];
}
