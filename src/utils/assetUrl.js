/**
 * Resolves a public asset path cleanly under Vite's `base` URL
 * so assets work identically on localhost (`/`) and GitHub Pages (`/Portfolio/`).
 */
export function assetUrl(path) {
  const cleanPath = String(path).replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}
