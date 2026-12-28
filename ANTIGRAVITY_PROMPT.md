# Antigravity Task Prompt — SM Construction Premium Light Theme Upgrade

You are a senior frontend developer and UI/UX designer. Modify the current open
project (`sm construction`, a MERN website for S.M Engineering & Construction)
into a proper, premium-level website with a warm, human, light theme and rich
scroll animations. Work autonomously. Do not ask questions unless truly blocked.

## Step 1 — Audit before editing
- Read `README.md`, `frontend/src/App.jsx`, `frontend/src/index.css`,
  `frontend/src/data/siteData.js`, `frontend/src/components/House3D.jsx`,
  `frontend/src/components/Reveal.jsx`, and `frontend/src/components/TiltCard.jsx`.
- Understand the existing sections, data flow, and the enquiry form fallback
  before changing anything. Reuse what works; upgrade, don't rewrite blindly.

## Hard rules — do not break these
- Preserve ALL client data exactly as it is in `siteData.js`: business name,
  proprietor, services, package names and prices, phone numbers, email,
  website, address, and the Tamil tagline.
- Do NOT invent testimonials, awards, years of experience, project counts,
  client names, or any factual claim that is not already in the project.
- Do not change the backend API (`backend/`) or the enquiry form behaviour
  (API submit with WhatsApp fallback must keep working).
- Do not delete `sm-construction-site.zip` or any existing assets.
- Keep the interactive 3D house hero (Three.js). Improve it, don't remove it.

## Design direction — premium light, human theme
- Light, warm, human feel throughout. No dark hero, no neon, no generic
  purple/blue gradients, no stock-template look.
- Palette:
  - Background: warm ivory `#FAF6EE` / `#FFF9F0`, soft white `#FFFFFF` cards
  - Primary: deep emerald green `#0B4F3A` (from the SM logo)
  - Accent: warm amber `#D9A441`, small terracotta touches `#C96F4A`
  - Text: soft charcoal `#1F2A24`; muted sage for secondary text
  - Only the footer may be deep emerald; everything else stays light.
- Typography: keep Fraunces (display) + Manrope (body). Refine the type scale,
  line-height, and letter-spacing so headings feel editorial and premium.
- Surfaces: generous whitespace, 20–28px rounded corners, soft layered shadows,
  thin warm borders, subtle grain or radial-glow background accents.
- Navigation: light glassmorphism sticky header (blur + ivory translucency),
  clear active-section state, smooth mobile menu animation.

## Scroll animations — the headline upgrade
Implement smooth, tasteful, performant scroll motion. Prefer a custom
IntersectionObserver hook + CSS transforms/transitions; avoid adding heavy
animation libraries unless clearly justified.
- Reveal system: fade-up + slight scale/blur-in for sections, with staggered
  delays for card grids (services, packages, gallery, process steps).
- Section headings: eyebrow label, title reveal, and an amber underline/accent
  line that draws in on scroll.
- Hero: layered parallax (background glow, 3D house, headline, price strip move
  at different rates), gentle floating badges, scroll-down indicator.
- Scroll progress bar at the very top in emerald→amber gradient.
- Process section: vertical/horizontal timeline whose progress line fills as
  the user scrolls, steps activating one by one.
- Package cards: hover lift + light sheen sweep; "Most popular" card elevated
  with an animated amber border/glow. Price numbers count up when revealed.
- Cost calculator: animated number transitions when sq.ft or package changes.
- Gallery: image zoom + caption slide on hover; subtle parallax inside frames.
- Buttons: hover shine sweep and arrow slide; WhatsApp/call buttons always easy
  to reach. Add a sticky mobile bottom bar (Call | WhatsApp | Enquire).
- Back-to-top button that appears after scrolling.
- Scrollspy: nav link highlights for the section currently in view.
- Smooth anchor scrolling with correct offset for the sticky header.

## 3D hero polish
- Lighten the 3D scene to match the ivory theme (soft daylight feel, warm
  shadows, sky-cream background blending into the page).
- Keep mouse parallax and slow idle motion; pause rendering off-screen;
  cap pixel ratio; lazy-load the Three.js chunk as it already is.

## Quality bar
- Fully responsive at 360px, 768px, 1024px, and 1440px. No horizontal
  overflow, no overlapping text, tap targets at least 44px.
- Accessibility: WCAG AA contrast on the light theme, visible focus states,
  semantic headings in order, alt text on images, `prefers-reduced-motion`
  disables parallax/tilt/reveal transforms.
- Performance: lazy-load below-fold images, avoid layout shift, keep animations
  on `transform`/`opacity` only (GPU-friendly), disable heavy tilt/parallax on
  touch devices.
- Warm, human copy touches are welcome, but keep every fact unchanged.

## Verify before finishing
1. Run `npm run build` in `frontend/` and fix every error/warning you caused.
2. Ensure the dev server runs at http://localhost:5173 with no console errors.
3. Check hero, packages, calculator, enquiry form, and mobile menu manually
   in the rendered page if browser preview is available.
4. Finish with a concise summary: what changed visually, which files were
   modified, and how to run the site.
