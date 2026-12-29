# Production build

The portfolio stays a static React site. Visitors receive compiled JavaScript;
Babel is used only during the build. The versioned compiler in `vendor/` is the
only build dependency, so no package installation or new framework is needed.

With Node.js available, run from the repository root:

```sh
node build_site.cjs
node build_site.cjs --check
node tests/music-newsletter.cjs
node tests/contact.cjs
node tests/startup-build.cjs
node tests/gallery-input.cjs
node tests/download-counts.cjs
node tests/multipart-downloads.cjs
node tests/lost-signal.cjs
node tests/tower-defense.cjs
node tests/rovnice.cjs
node tests/catalog.cjs
node tests/uvod3d.cjs
node tests/vykon.cjs
```

`python3 build_jsx.py` remains a compatibility entry point and invokes the same
complete build (Node.js is still required).

Edit the individual JSX modules, `data.js`, `supabase-data.js`, `boot.js`, or the
parts of `index.html` / `sw.js` outside their `site-runtime` markers. The build
regenerates `combined.jsx`, three fingerprinted files in `site-assets/`, and the
marked HTML / worker blocks. Commit all those outputs together with the sources.
Never edit generated assets by hand. `--check` fails if committed outputs are
stale. A missing module or compile error aborts the build.

`vercel.json` runs `node build_site.cjs` before deployment and serves the existing
repository root. Redirects, installer files, admin and RT Asistent stay in their
existing locations. Hashed assets can be cached for a year; HTML revalidates and
the service worker is not cached by HTTP. Admin's existing JSX setup is separate
and is not migrated here; do not remove its vendored compiler.

The worker cache name combines the release family and a fingerprint of compiled
code, catalog scripts, startup code, HTML and worker source. Installation must
finish precaching before activation. Old portfolio caches are removed only on
successful activation; RT Asistent and other caches are preserved. There is no
forced page reload that would interrupt currently playing music. After a
successful new React mount, only `jw_jsx_version` and `jw_jsx_cache_*` localStorage
entries are removed. Preferences, likes and saved content remain intact.

The startup message and retry button are outside the React root. Script failures
and a React error boundary show a readable message; a slow start offers retry
without preventing later success. Successful mounting hides it. Retry reloads
the current address without clearing storage or changing the fragment.

The test scripts use isolated Node environments and simulated browser events,
network replies and caches. They do not send mail, play production audio, alter
statistics, or prove behavior on a physical phone. Before publishing, also verify
real keyboard input, both color modes, 320–430 px layouts, script-failure/retry,
and an existing installed PWA update in a permitted browser test environment.

Catalog images are served as smaller WebP copies next to the originals. After
adding or replacing an icon, cover or screenshot, run `python3 tools/obrazky/zmensi.py`
(needs Pillow) and then the build. An image without a copy still works, only larger.
Every newly published app also needs a category in `APP_CATEGORIES` in `shared.jsx`,
otherwise it is missing from the catalog filters; `tests/catalog.cjs` checks this.

The 3D world behind the page lives in `uvod3d/`: `svet.js` (time of day, sky, sea, reflections),
`efekty.js` (glow, particles), `modely.js` (shapes and terrain), `ostrovy.js` (name, boats, six islands,
lighthouse), `ostrovy2.js` (the other eight islands), `zivot.js` with
`zvirata.js` (seagulls and dolphins, models generated in Blender by `tools/zvirata/model.py`), `pismo.js` (letter outlines) and `let.js` (camera, quality levels, input). The build joins
them into `site-assets/uvod3d.<hash>.js` and puts its address into a meta tag; `SeaWorld` in
`nav-hero.jsx` loads it only after the page has finished loading. It imports the versioned
`vendor/three-0.160.1.module.min.js`.

Camera stops are the `STOPS` and `ISLES` in `let.js`; each `id` matches a `data-stop` attribute on the
page. App islands are listed in the same order in `SEA_ISLES` in `nav-hero.jsx`. Every published app has
its own island: a new app needs a model, a line in both lists and in `APP_CATEGORIES`, and its database
row number in `APP_KEYS` (`shared.jsx`), so that renaming it in the admin does not break the pairing. An app that is removed from the catalog is skipped
in the flight as well; `tests/uvod3d.cjs` checks that both lists agree with the catalog.

The page first shows a still image (`uvod3d/*.webp`) with a text heading. Without WebGL or a graphics
card, with reduced motion, with data saving on, with 2 GB of memory or less, or when the scene turns out
too slow, the still image stays in the intro and the catalog follows without the flight. After a visual
change of the intro regenerate the stills: `node tools/uvod3d/snimky.cjs`, then
`python3 tools/uvod3d/webp.py` (needs Playwright and Pillow), then run the build.
`?uvodtest=0` to `?uvodtest=5` in the address starts a fixed quality step that draws only on request.

Smoothness rules (`uvod3d/vykon.js`, `uvod3d/let.js`, checked by `tests/vykon.cjs`):

- Quality starts in the middle and `governor` moves it by real frame times; the result is kept in
  `localStorage`. `?vykon` shows a performance panel on the page, `&kvalita=0` to `5` locks the step.
- Islands are generators: `yield` between statements lets `let.js` split the work between frames.
- Programs must be compiled with a render target set (`into`). Compiled for the canvas they get a
  different variant and the right one would be linked in the middle of the flight. Metal and some phones also
  prepare a separate state per sample count, so `preview` draws once with the picture's samples and once
  without them for the reflection.
- Per-material numbers go into the `uK` uniform in `dress`, not into the shader text.
- The sea draws after the islands and the sky last, so hidden pixels cost nothing.

Islands modelled in Blender live in `tools/ostrovy/` (`spolecne.py` = shared shapes, baked corner shading and
packing; `priroda.py` = terrain class `Isle` with rocks, trees, grass and flowers; `veci.py` = reusable props;
`zaklad.py` = nature shapes shared by all islands, run it first when they change; then one script per island).
Island numbers (`r`, `seed`, `h`, `tilt`, `plat`) must match `let.js` and the island function. Keep each data file under 650 kB
(tested). `nature(g, D, …)` in `modely.js` draws the shared part, the island function adds what moves. `python tools/ostrovy/sesit.py` (needs `pip install bpy numpy`)
writes `uvod3d/data/sesit.js`; the build publishes it as `site-assets/ostrov-sesit.<hash>.js` and the page
downloads it only when the island is being built. In `ISLES` such an island has `need:'sesit'`; when the file
cannot be loaded, the island is skipped and the rest works. Grass and flowers go through `fine()` in
`modely.js`: they are left out of the sea reflection and thinned at lower quality. Repeated pieces (stone blocks,
roof tiles, leaves, blossoms) are stored once with a list of places: `field()` for equal scale, `place()` for
pieces with their own size and tilt.
