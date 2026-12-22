/**
 * Route-aware choreography targets for the persistent Obsidian Prism 3D scene.
 * Keeping a single WebGL canvas eliminates context loss and keeps transitions seamless.
 */
export const ROUTE_SCENE_CONFIG = {
  '/': {
    position: [2.35, 0.12, 0],
    mobilePosition: [0.35, 0.85, -1.6],
    scale: 1.06,
    mobileScale: 0.72,
    coreColor: '#00FF66',
    ringOpacity: 0.68,
    spinSpeed: 0.34,
    shardOpacity: 0.45,
    cameraZ: 7.4,
  },
  '/projects': {
    position: [3.75, 1.35, -2.5],
    mobilePosition: [1.4, 1.8, -3.5],
    scale: 0.72,
    mobileScale: 0.46,
    coreColor: '#00FF66',
    ringOpacity: 0.34,
    spinSpeed: 0.22,
    shardOpacity: 0.32,
    cameraZ: 8.1,
  },
  '/certifications': {
    position: [-3.8, 0.75, -2.8],
    mobilePosition: [-1.1, 1.9, -3.6],
    scale: 0.68,
    mobileScale: 0.44,
    coreColor: '#FF2A5F',
    ringOpacity: 0.38,
    spinSpeed: 0.2,
    shardOpacity: 0.3,
    cameraZ: 8.2,
  },
  '/experience': {
    position: [3.95, -0.55, -2.9],
    mobilePosition: [1.2, 1.6, -3.8],
    scale: 0.66,
    mobileScale: 0.42,
    coreColor: '#00E5FF',
    ringOpacity: 0.36,
    spinSpeed: 0.26,
    shardOpacity: 0.34,
    cameraZ: 8.4,
  },
  '/contact': {
    position: [3.15, 0.25, -1.7],
    mobilePosition: [0.85, 1.7, -3.2],
    scale: 0.82,
    mobileScale: 0.48,
    coreColor: '#FF2A5F',
    ringOpacity: 0.56,
    spinSpeed: 0.38,
    shardOpacity: 0.38,
    cameraZ: 7.7,
  },
};

export function getSceneConfig(pathname) {
  return ROUTE_SCENE_CONFIG[pathname] ?? ROUTE_SCENE_CONFIG['/'];
}
