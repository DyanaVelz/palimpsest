# PALIMPSEST — Product & Technical Blueprint — v0.1

*Dyv0iD vFx Lab*

## Purpose

A personal, browser-based tool for applying a Dyv0iD's visual language to video footage using real-time effects, overlays, distortion, colour manipulation (and optional audio effects (TBD)).

## Primary goal

Take ordinary footage and transform it into something that looks
unmistakably like it came from Dyv0iD's odd little universe.

## Non-goals

The application is **not** intended to:

- perform full video editing
- copy nor imitate video editors
- become a timeline-based NLE
- provide professional colour grading
- support every possible video format
- become an enormous general-purpose creative suite

## Visual Identity

### Concept: the inverted palimpsest

A traditional palimpsest erases old text and writes new text over it, with
ghost traces of the erased layer bleeding through. PALIMPSEST inverts this:
the surface layer is contemporary — VHS decay, glitch, digital simulation —
and what bleeds through underneath are older visual languages: Victorian
lace and engraving, blueprint/schematic drawing, vaporwave poster design,
and a glitch that occasionally reveals a few lines of code before it
vanishes again.

This is a filtering question for every future asset, effect, or UI
decision, not just a mood description: **which era's trace is this, and is
it bleeding through or sitting on top?**

The typography system already embodies the concept without needing extra
ornament:

- **UnifrakturMaguntia** — a genuine 1901-rooted blackletter revival — the
  Victorian trace
- **Geist Mono** — terminal/schematic register — the blueprint trace
- **Geist Pixel** — unmistakably digital-native — the simulation/glitch
  trace

No single typeface tries to carry the whole concept on its own — the
concept lives in the relationship between the three.

### Naming

**Canonical name, used everywhere it needs to function as language**
(repo, filenames, docs, code, accessibility labels, spoken reference):
**PALIMPSEST**.

**Stylized wordmark treatment** (splash screen / major dividers only, set
in UnifrakturMaguntia): the wordmark reads "Palimpsest" cleanly, then
glitches — on a burst/corruption beat, using the app's own glitch effect
vocabulary (§5) — into **P4L1MPS3ST**, then snaps back. This is not meant
to read as a seamless leetspeak disguise: blackletter faces historically
don't have blackletter-style numerals, so the digits won't visually rhyme
with the letterforms the way leetspeak does in geometric type. That's the
point — it should read as visible rupture, the technological trace
literally tearing through the historical layer for a beat, at the level of
a single glyph.

Static fallback (no animation / reduced-motion): plain **PALIMPSEST** in
UnifrakturMaguntia. The leet form must never be the only accessible
version of the wordmark.

### Typography

| Role | Typeface | Notes |
|---|---|---|
| Wordmark / major dividers only | UnifrakturMaguntia | Never below ~24px. Never for menus, effect names, parameter labels, or anything read at a glance mid-task. |
| Subtitles / short display strings | Geist Pixel | Lock sizes to multiples of its native grid unit; set `image-rendering: pixelated` on any container that might scale it. |
| Body / entire working UI | Geist Mono | Effect names, parameter values, timecodes, tooltips, descriptions, UI copy. If long-form prose is ever needed (docs, onboarding), add Geist Sans for that case only — same family as Geist Mono, costs nothing to add later. |

All three: SIL Open Font License 1.1 (OFL) — free for commercial use,
modification, and redistribution.

### Colour

Stole from Dyv0iD's brand palette. 
Pink monochromatic (hue 308°, saturation 40%, lightness varies) is the
entire primary scale. Lilac is the sole interactive/active accent. 
Teal is reserved exclusively for warning/error states, its scarcity is
what keeps it legible as "something needs attention" the instant it
appears. Greys are structural (borders, dividers, disabled states) and
available for miscellaneous UI needs that don't carry brand or semantic
meaning.

| Scale | Name | Hex | Role |
|---|---|---|---|
| Pink — primary | Blush Mist | `#F9F1F8` | rare light surface / inverted text |
| | Petal Pink | `#F0DBED` | rare light surface |
| | Orchid Pink | `#E0B8DB` | light accent text on dark surfaces |
| | Mulberry | `#6B2E63` | raised / hover surfaces (fill only) |
| | Deep Berry | `#401C3B` | panel backgrounds (fill only) |
| | Wine Shadow | `#200E1E` | base app background |
| Lilac — accent (interactive/active only) | Dusty Lilac | `#C7B9DF` | active text, icons, borders |
| | Deep Amethyst | `#452F6A` | selected-state fill (fill only) |
| Teal — warning/error only, never decorative | Aqua Sorbet | `#AFD8DE` | critical/error text, or text on a Deep Tide fill |
| | Harbor Teal | `#51AAB8` | warning text, icon, border |
| | Deep Tide | `#26575E` | error badge/toast fill only — fails contrast as text, never use as text colour |
| Neutrals — structure / misc. | Fog Grey | `#CED0D4` | borders on dark surfaces |
| | Stone Grey | `#8D919A` | secondary text, disabled states |
| | Slate Shadow | `#4D4F56` | dividers, low-emphasis chrome (fill only) |

Contrast has been checked against the two dark app surfaces (Wine Shadow,
Deep Berry): every colour designated above as a *text* colour clears WCAG
AA (4.5:1) for normal text, several clear AAA (7:1+). Colours marked
"fill only" intentionally fail as text and must never be used as a text
colour — Blue (`#F0F2F9` → `#0D1121` scale) remains unused for now,
reserved for a future semantic need (e.g. an "info" or "success" state)
precisely so it stays distinct when it's introduced.

---

## 1. The core philosophy

**Principle 1: Browser first.** 
The application should run locally in the user's browser.

```
GitHub Pages
      ↓
HTML / CSS / JavaScript
      ↓
Browser GPU
      ↓
Video processing
      ↓
Local export
```

No server should be required for the core functionality.

**Principle 2: Local media.** 
Video files are selected from the user's device. They are not uploaded to a server (helps with privacy, cost, and eventually scalability).

**Principle 3: Effects, not editing.** 
The user brings original footage or footage already edited elsewhere. PALIMPSEST modifies it.

```
DaVinci / phone / camera → footage → Palimpsest (Dyv0iD's vFx Lab) → processed → final editor
```

**Principle 4: Real-time experimentation.** 
The central interaction should be:  *change parameter → immediately see result*
Not: configure → render → wait → discover it looks terrible → render again

**Principle 5: Reproducibility.** 
If I discover a beautiful effect combination, I should be able to save it. Every effect configuration should be representable as data.

## 2. The conceptual architecture

Processing pipeline:

```
VIDEO FILE
   ↓
DECODE
COLOUR
CRT / VHS
DISTORTION
GLITCH
PIXEL / DITHER
OVERLAYS
   ↓
FINAL FRAME → WEBM
```

Stages are modular. New stages can be added later without rebuilding everything.

## 3. The effect taxonomy

### A. Colour

Brightness, Contrast, Saturation, Exposure, Gamma, Temperature, Tint, Shadows, Highlights, Fade, Colour curves (eventually), Custom palette.

**Special: Chromatic Aberration.** 
Parameters: intensity, direction, radius, red/pink channel, blue/cyan channel, edge sensitivity, blend.

Selectable presets:

- Classic: red ↔ cyan
- Dream: pink ↔ blue
- Violet: magenta ↔ purple
- Aquatic: cyan ↔ deep blue
- Neon: pink ↔ electric blue
- (or custom colour selection, eventually)

### 4. CRT / VHS

scanlines, vignette, curvature, glow, phosphor simulation, screen roll, horizontal displacement, flicker, RGB separation, tracking noise, horizontal tearing, tape noise, colour bleeding, chroma instability, dropout, jitter, blur, ghosting, tape warping.

Each should have **intensity** and, where appropriate: frequency, speed, randomness.

### 5. Glitch

**Basic:** 
glitch burst, block displacement, RGB displacement, frame corruption, pixel displacement, static bursts.

**Temporal:** 
frame repetition, frame skipping, frame echo, freeze, temporal
smear, random frame displacement.

**Advanced:** 
corruption probability, block size, duration, frequency, seed.

A glitch should be reproducible: random seed control (e.g. `Seed: 381729`).
If you find something wonderful: **Save Preset**, to recreate it later.

### 6. Pixel systems

- **Pixelation** 
  pixel size, aspect ratio, nearest-neighbour rendering, colour reduction.
- **Dithering**
  Bayer, Floyd–Steinberg, Atkinson, random, ordered.
- **Palette**
  allow custom palettes, but blue/pink/purple is the fundamental default palette of the tool.

### 7. ASCII / character rendering

Parameters: character set, character size, brightness threshold, contrast, colour, density, foreground colour, background colour, opacity, inversion, CRT glow.

Potential character sets: ASCII, Tech (`01<>[]{}();=>//`), Math, Literary, and eventually custom glyph sets.

### 8. Overlays / assets

A manually-curated asset library (ASCII or .png/.svg), potential categories:

- **Antiquity**
   Greek busts, statues, columns, marble fragments, classical ornaments
- **Victorian**
  frames, botanical illustrations, engravings, decorative borders, astronomical diagrams, typography ornaments, lace
- **Nature**
  flowers, palms, butterflies, moths, leaves
- **Technology** 
  terminal windows, cursors, loading indicators, error messages, floppy disks, Windows-like interfaces, pixel icons
- **Cosmic / scientific**
  equations, diagrams, stars, orbital lines, grids, mathematical symbols
- **Dyvoid**
  original symbols, logos, creatures, illustrations, visual motifs

### 9. Asset specifications

An Asset Manifest should describe every asset in terms of the visual language it belongs to.

### 11. Audio

- **Telephone**
  bandwidth, distortion, compression, noise, wow/flutter saturation, hiss, dropouts, pitch instability
- **Cassette**
  flutter, stereo width
- **CRT / digital**
  bitcrush, sample-rate reduction, digital noise, clipping
- **Environment**
  reverb, delay, echo

Every destructive-looking effect should ideally have a wet/dry mix -but consider dropping audio processing entirely if it compromises performance-

## 12. Interface

Preview on the right, effects controls on the left.

```
 PALIMPSEST                                         v0.4
 ────────────────────────────────────────────────────────
 EFFECTS                  │
   COLOUR                 │        VIDEO PREVIEW
     Chromatic Aberration │
     Saturation           │
   CRT                    │
     Scanlines            │
     Vignette             │
   GLITCH                 │
     Burst     [ ON ]     │
     Intensity  ─────●──  │
 ────────────────────────────────────────────────────────
[ Preview ]    [ Chaos / Randomise ]    [ Record & Export]
```

## 13. Preview versus export

**Preview mode** 
  optimised for responsiveness: potentially reduced resolution, lower frame rate, simplified expensive effects, GPU rendering.

**Export mode**
  uses the selected settings at the chosen output resolution: 480p / 720p, ideally up to 1080p / 4K if performance allows(skip if not). 720p is the default.

## 14. Export specification

Format: **WebM**
  Options: filename, resolution, include audio.
Default filename pattern: `plmpsst_vFx_001.webm`.

Later: bitrate, codec selection, MP4 investigation, image sequence export — to be considered.

## 15. Development roadmap

See [`ROADMAP.md`](ROADMAP.md).

## 16. Development log

Part of the project itself. See [`DEVLOG.md`](DEVLOG.md). Each entry documents:
what I wanted, what I asked the AI for, what AI proposed, what got built,
what I learned, what I created/decided myself, what's next.

## 17. Cumulative learning

A running, topic-organized record of programming and software theory
encountered along the way. See [`LEARNING.md`](LEARNING.md). Goal: not
"AI generated 4,000 mysterious lines of JavaScript" but a mental model
that grows over time.

## 18. The asset production pipeline

- **Procreate** 
  illustrations, botanical elements
- **Affinity Designer** 
  SVG assets, UI elements, geometric graphics, icons, typography compositions
- **Browser**
  shaders, compositing, animation, video processing
- **GitHub**
  source code, version control, deployment, documentation project history

## 19. Version-control strategy

- `main`: stable releases
- a development branch for current work
- feature branches, e.g. `feature/chromatic-aberration`,
  `feature/dithering`, `feature/ascii`, `feature/asset-system`

**The important rule:** never let an AI rewrite the whole application just because one new effect is wanted. Give bounded tasks, e.g.:

> Implement the chromatic aberration shader without changing the existing import, preview, export, or parameter architecture.

That one sentence can save considerable misery and credits imo.

## 20. The AI development protocol

**Since I would be working with the free version, before every session I must remind AI:**

- What the application does
- Current architecture
- What already works
- What must not change
- What I'm adding
- Acceptance criteria

**Then ask it to:**

1. Explain the proposed change first.
2. Only after the plan is understood: implement it.
3. Test it.
4. Document it.


## 21. The project's "Do Not Build" list

For now:

- timeline editor
- multi-track editing
- cloud storage
- accounts
- social network
- collaboration
- server rendering
- 4K processing (as a requirement)
- professional colour grading
- complicated transitions
- mobile optimisation
- every possible codec

After any new idea always ask: **does this make my effects machine better?**
