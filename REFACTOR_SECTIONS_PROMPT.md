# Antigravity Task — Split Website Sections Into Separate Files

You are a senior React developer. Refactor the current SM Construction frontend
so every page section/module lives in its own separate file. This is a
structure-only refactor: the website must look and behave exactly as it does
now after the premium light-theme + scroll-animation upgrade.

## Current state (verified)
- `frontend/src/App.jsx` is a ~30 KB monolith containing all sections.
- `frontend/src/index.css` is ~43 KB of global styles.
- Existing separate files to keep: `components/House3D.jsx`,
  `components/Reveal.jsx`, `components/TiltCard.jsx`,
  `components/AnimatedNumber.jsx`, `data/siteData.js`, and `hooks/`.

## Target structure
Create `frontend/src/sections/` with one file per section, named clearly, e.g.:
- `Header.jsx` — sticky nav, mobile menu, scrollspy
- `Hero.jsx` — headline, Tamil tagline, CTAs, 3D house, price strip
- `TrustBar.jsx` — trust points strip
- `About.jsx` — about R. Siva / company
- `Services.jsx` — services grid
- `Packages.jsx` — package cards with count-up prices
- `CostCalculator.jsx` — sq.ft calculator + WhatsApp quote link
- `Process.jsx` — steps timeline with scroll fill
- `Gallery.jsx` — project styles gallery
- `Enquiry.jsx` — enquiry form (API submit + WhatsApp fallback)
- `Footer.jsx` — contact/footer
- Small shared UI (scroll progress bar, back-to-top, sticky mobile
  Call/WhatsApp/Enquire bar, floating WhatsApp) goes in
  `frontend/src/components/` as its own file(s), e.g. `SiteChrome.jsx`
  or separate small components — your judgement, keep it tidy.

Adapt names to the actual sections present in App.jsx; do not drop, merge,
reorder, or rename any visible section, heading, id/anchor, or copy.

## Rules
- `App.jsx` becomes composition only: imports sections and renders them in
  the same order. Target under ~120 lines. No section markup left in App.jsx.
- Shared state (e.g. selected package shared by Packages, CostCalculator and
  Enquiry) is lifted to App.jsx and passed via props, or a small context if
  cleaner. No duplicated state, no behaviour change.
- Keep all client data in `data/siteData.js` exactly as-is: names, prices,
  phone numbers, email, address, Tamil tagline. No invented content.
- Keep scroll animations, reveal/stagger, parallax, count-ups, tilt,
  scrollspy, smooth-scroll offsets, and `prefers-reduced-motion` behaviour
  identical.
- CSS: keep design tokens/base/utilities in `index.css`. You may split
  section-specific CSS into `frontend/src/styles/sections/*.css` imported in
  the correct cascade order ONLY if you can verify no visual change;
  otherwise keep `index.css` as the single global stylesheet and say so in
  your summary. Do not use CSS modules or rename classes in this refactor.
- No new dependencies. No backend changes. Do not delete
  `sm-construction-site.zip`, `ANTIGRAVITY_PROMPT.md`, or this file.
- Each section file: default-export one component, clear props, imports only
  what it uses. Remove now-unused imports everywhere.

## Verify before finishing
1. `npm run build` in `frontend/` passes with no errors.
2. Dev server at http://localhost:5173 renders every section in order,
   anchors/scrollspy work, calculator + enquiry + WhatsApp links work,
   mobile menu works, no console errors, no visual regression vs before.
3. Finish with a summary listing the new section files, App.jsx line count
   before/after, and build/test results.

Work autonomously; the owner has pre-authorized in-project edits, build and
dev commands. Do not ask for permission.
