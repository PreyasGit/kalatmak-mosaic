# કલાત્મક Mosaic

A small art gallery for Preyas Mistry, built with Next.js App Router, React, TypeScript, and Tailwind CSS 3.

## Requirements

- Node.js 24 LTS (see `.nvmrc`); minimum supported version is 22.13.
- npm 10 or newer.

The older Node 22.3 installation does not meet the updated lint tooling requirements.

## Getting started

Run these commands from the `art` directory:

```bash
nvm use
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). No environment variables or external services are required.

## Validation and production

```bash
npm run lint       # ESLint, with no warnings allowed
npm run typecheck  # Generate route types and check TypeScript
npm run build     # Production build
npm start         # Serve the production build
npm run check     # Lint, types, and build together
npm audit         # Check installed dependency advisories
```

## Project structure

- `app/page.tsx`: gallery and an Origin navigation link.
- `app/layout.tsx`: root layout and page metadata.
- `app/globals.css`: Tailwind directives and shared theme variables.
- `public/`: static assets, including the gallery placeholder.
- `lib/utils.ts`: class-name helper for future UI components.

## Gallery walk

Anime.js 5 animates a continuous gallery wall from right to left as the visitor travels horizontally. Vertical wheel input is mapped to horizontal movement, and native horizontal touch, trackpad, and keyboard scrolling remain available. A short, time-based smoothing pass drives paused Anime.js animations for camera travel along the complete wall. Frames are requested only during scrolling and settling. The room uses CSS sticky positioning and recalculates travel on resize. Frames keep a constant scale and orientation, with spacing that brings the next artwork into view while the final 70% of the current frame is still visible. The wall and lighting remain continuous behind the translated artwork scene; the header and entrance control stay steady. No floor or baseboard partition is visible.

The gallery stops at the last artwork, with no footer or closing section beneath it. The OS reduced-motion preference keeps horizontal navigation while disabling camera easing.

The four images were copied from your local animation reference project into `public/artworks/`; the reference project is unchanged. The visible titles are descriptive working labels, not source artwork credits. Update the `artworks` array in `lib/artworks.ts` with your final titles, alternative text, categories, and credits. Replace those local files to curate the collection.

Tailwind stays on version 3 to preserve the existing theme and component configuration. `tailwind-merge` uses the compatible version 2 series. ESLint stays on version 9 for plugin peer compatibility. System fonts keep builds independent of Google Fonts downloads.

## Origin

`/origin` presents the gallery story directly on the shared plaster wall with a subtle, reduced-motion-aware sideways transition while the logo and navigation stay steady. The Origin link opens in the same tab. Returning through the logo, the return link, or browser Back restores the saved gallery position. Position is stored in session storage for the current tab, with proportional restoration if the viewport width changes. If browser storage is disabled, normal browser history remains available.

### Series catalogue

Edit `lib/artworks.ts` to rename the placeholder collections, change introductions or cover artwork IDs, and assign artworks using `collectionId`. An artwork with `collectionId: null` appears in Selected Works. Stable collection IDs determine `/series/[slug]` URLs, so display names can change without breaking links. The Series index lists each group once with its artwork count; each group opens its own collection page. The home gallery keeps its existing featured selection and scrolling behavior. The bottom-left banner has been removed. Artwork boards carry static title and collection links, without hover animation. Titles link to the artwork’s anchor on its collection page; collection names link to that collection. Each catalogue entry has a stable `labelSide` (bottom, bottom-right, left, or right). Label dimensions scale with the artwork, and longer sample descriptions use side boards. Descriptions and material lines are temporary layout samples.


### Horizontal navigation

All rooms use horizontal scroll surfaces; the document does not scroll vertically. Vertical mouse-wheel input maps to horizontal travel, while trackpad horizontal input, horizontal swipes, and keyboard scrolling remain available. The home gallery retains its eased Anime.js camera and artwork spacing, with its saved position stored as a horizontal offset. Origin text flows into horizontal columns when it cannot fit the viewport height. Series and collection artworks use a single horizontal row. Collection pages share a left-aligned introduction and a Back to Series link with a reverse return transition.
