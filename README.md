# Addagada Hemanth — Obsidian Prism 3D Portfolio

Modern, multi-page 3D developer portfolio built with **Vite**, **React 19**, **Tailwind CSS v4**, **React Router DOM**, **Framer Motion**, **Lucide React**, and **React Three Fiber** (`@react-three/fiber`, `@react-three/drei`).

## Pages & Dedicated 3D Scenes
- `/` (**Home**) — `src/three/HeroCanvas.jsx`: 6 translucent iridescent crystal icosahedrons, cyan/violet parallax starfield, kinetic hero, role typewriter, and 3D mouse-tilt avatar card (`/assets/avatar-3d.png`).
- `/projects` (**Projects**) — `src/three/ProjectsCanvas.jsx`: Orbiting 3D ring of 4 clickable holographic glass monoliths + filterable 3D mouse-tilt cards (`TrustVault`, `Transpo`, `ServiceNow ITSM`, `Oxford VIT`).
- `/certifications` (**Certifications**) — `src/three/CertsCanvas.jsx`: Rotating wireframe globe with cyan/violet orbital rings + 5 interactive 3D-flipping metallic glass certification cards.
- `/experience` (**Experience**) — `src/three/TimelineCanvas.jsx`: Floating geometric nodes along vertical light beams + glowing circular portrait frame (`/assets/portrait-cutout.png`), 4-pillar skills grid, and vertical timeline.
- `/contact` (**Contact**) — `src/three/ContactCanvas.jsx`: Cursor-tracking iridescent torus knot + 3D mouse-tilt Digital ID card (`/assets/headshot.png`, copyable email/phone, GitHub/LinkedIn links) + validated glassmorphic contact form.

## Local Development
```bash
npm install
npm run dev
npm run build
npm run preview
```

## Deployment
### Vercel (Recommended)
1. Push this repository to GitHub.
2. Import the repository in Vercel — `vercel.json` is preconfigured with SPA rewrites for deep routes (`/projects`, `/certifications`, `/experience`, `/contact`) and long-term asset caching.
3. Build command: `npm run build`, Output directory: `dist`.

### GitHub Pages
- **User site (`<username>.github.io`)**: Build `dist/` and publish via GitHub Actions or `gh-pages`; `public/404.html` + `index.html` handle deep-route redirects automatically.
- **Project subpath (`<username>.github.io/<repo>/`)**: Set `base: '/<repo>/'` in `vite.config.js`, set `pathSegmentsToKeep = 1` in `public/404.html`, and update `BrowserRouter basename="/<repo>"` in `src/main.jsx` (and use `import.meta.env.BASE_URL` for `/assets/...` paths).

## Customization Checklist
- Replace placeholder starter files in `public/assets/` with your final files:
  - `Addagada_Hemanth_Resume.pdf`
  - `avatar-3d.png`
  - `portrait-cutout.png`
  - `headshot.png`
- Wire `Contact.jsx` form submission to Formspree, EmailJS, or your backend API for live email delivery.
