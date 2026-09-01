# PALIMPSEST

**Dyv0iD vFx Lab: a browser-based effects machine for video, v0.1**

Palimpsest takes ordinary footage and transforms it into something that looks
unmistakably like it came from Dyv0iD's strange little universe: chromatic
aberration, CRT/VHS decay, glitch, pixel/dither systems, ASCII rendering, and
a growing library of hand-made overlays, all running live in the browser,
with local export. No server, no upload, no account.

Full product philosophy and roadmap: [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md)

## Non-goals

It is not a timeline-based editor, a colour-grading suite, or a general-purpose creative
tool. It does one thing: applies a coherent visual language to existing footage. See `docs/BLUEPRINT.md` for the full "Do Not Build" list.

## Running it locally

PALIMPSEST, read as palimpsest, has no build step and no server dependency for its core
functionality. Everything runs client-side.

```bash
# any static file server works, e.g.:
npx serve .
# or
python3 -m http.server 8000
```

Then open `index.html` in the browser it prints.

## Project structure

```
PALIMPSEST/
├── index.html                # entry point — imports css/js, hosts the canvas + UI
├── css/
│   └── styles.css            # all interface styling
├── js/
│   ├── core/                 # pipeline plumbing — not effects themselves
│   │   ├── pipeline.js       # decode → effect chain → render loop
│   │   ├── video-import.js   # file picker, <video> element wiring
│   │   ├── export.js         # canvas → WebM export
│   │   └── presets.js        # save/load parameter sets as JSON
│   ├── effects/              # one file per effect family, kept independent
│   │   ├── colour.js
│   │   ├── crt-vhs.js
│   │   ├── glitch.js
│   │   ├── pixel-dither.js
│   │   └── ascii.js
│   └── main.js               # wires UI controls to the pipeline
├── shaders/
│   ├── chromatic-aberration.frag
│   ├── crt.frag
│   └── ...                   # one shader file per effect, referenced by js/effects/
├── assets/
│   ├── fonts/                # custom + display typefaces used in the UI and ASCII mode
│   │   ├──Geist/
│   │   ├──Geist_Mono/
│   │   ├──Geist_Pixel/
│   │   └──UnifrakturMaguntia/
│   ├── palette/              # colour palette definitions (see palette/README.md)
│   ├── images/
│   │   └── overlays/         # Dyvoid overlay library: greek busts, botanical, terminal, etc.
│   └── presets/              # saved effect-configuration presets (.json)
└── docs/
    ├── BLUEPRINT.md          # the full v0.1 product & technical spec
    ├── ROADMAP.md            # phase-by-phase build plan (extracted from the blueprint)
    ├── PROJECT_LOG.md        # what I wanted / tried / learned, entry by entry
    └── AI_LOG.md             # what AI helped with, per §17 of the blueprint
```

**Guiding rule for the structure:** `core/` knows nothing about specific
effects, and `effects/` know nothing about the UI. Each effect is a shader
in `shaders/` plus a small JS wrapper in `js/effects/` that exposes its
parameters. This is what lets us add one effect at a time without touching
the rest of the app: see the AI development protocol below.

## Working with AI on this project

This project is being built collaboratively with Claude (free version for now), 
and the process is part of the point (see `docs/BLUEPRINT.md` §17, §20–21). 
The short version:

- Every AI task should be **bounded** — e.g. "implement the chromatic
  aberration shader without changing import, preview, export, or the
  parameter system."
- Before implementing, explain the plan. Only implement after it's understood.
- Every session gets an entry in `docs/PROJECT_LOG.md` and, where relevant,
  `docs/AI_LOG.md`.
- Check `docs/BLUEPRINT.md`'s "Do Not Build" list before scope creep.

## Status

**Phase 0 — Architecture.** See `docs/ROADMAP.md` for what's next.

## License

TBD — decide before any public sharing. MIT is a reasonable default for the
core engine if this stays open; but might consider separating asset licensing
(Dyvoid overlays, palettes, fonts) since those may need different terms.
