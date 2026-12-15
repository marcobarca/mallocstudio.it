# mallocstudio.it

The website of malloc studio: a single static page, served by GitHub Pages from
the `main` branch on the custom domain in `CNAME`.

No build step, no dependencies: plain HTML, CSS and JavaScript.

## Structure

```
index.html            page markup (sections, inline SVG drawings)
privacy/index.html    privacy policy (URL also set in the Meta app)
404.html              not-found page (served by GitHub Pages)
assets/css/site.css   all styles
assets/js/
  ui.js               solid navbar, reveal on scroll, magnetic buttons
  services.js         "Cosa facciamo": list and drawings
  process.js          "Come lavoriamo": pinned section, scenes played per phase
  scroll.js           step scrolling on desktop, side dots, in-page links
  hero-art.js         hero drawing: scenes cycled with a "kneading" transition
  background.js       WebGL marble background
favicon.*, apple-touch-icon.png
robots.txt, sitemap.xml
CNAME                 custom domain for GitHub Pages
```

## Run locally

Paths are root-relative (`/assets/...`), so serve the folder instead of opening
the file directly:

```sh
python -m http.server 8000
```

Then open http://localhost:8000.

## Conventions

- Brand: colours, type and tone of voice are defined in the `brand/` folder of the
  studio (palette: ink `#0E0E08`, on-dark `#E5E5DF`, amber `#F2B111`; Inter Tight,
  DM Mono, Montserrat for the logo).
- Copy is in Italian, formal "voi", no technology names in drawings.
- All motion respects `prefers-reduced-motion`; step scrolling and the pinned
  section are desktop only (wider than 860px).
- The booking buttons ("Fissa un incontro") link to the Google Calendar booking
  page; change the URL in `index.html` (three occurrences).
- Work on a branch and open a pull request; `main` is what is online.
- Commit messages in English.
