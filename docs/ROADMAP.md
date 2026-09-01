# Roadmap

Status legend: 💟 not started · 🅿️ in progress · ☑️ done

## PHASE 0 — Architecture

Goal: establish the skeleton.

- ☑️ project structure
- ☑️ UI shell
- ☑️ video import
- ☑️ video preview
- ☑️ basic rendering pipeline
- ☑️ effect system
- ☑️ parameter system
- ☑️ export architecture

## PHASE 1 — The Minimal Palimpsest Machine

- ☑️ effect: brightness
- ☑️ effect: chromatic aberration
- ☑️ controls: enable/disable, reset
- ☑️ export: original audio preserved

**Acceptance test:** Can you produce something you would genuinely use?

### PHASE 1.1 — Preview UI batch

- ☑️ fit-to-canvas

### PHASE 1.2 - Loop playback & focus mode
- ☑️ loop playback
- ☑️ focus mode

### PHASE 1.3 — Custom chromatic aberration colours

- ☑️ rewrite `chromatic-aberration.frag` to tint offset samples toward
  two chosen colours (duotone-tint-and-screen-blend, not literal
  channel-offsetting)
- ☑️ `u_colourA` / `u_colourB` uniforms (vec3), UI colour pickers
- ☑️ named presets (Classic/Dream/Violet/Aquatic/Neon) + Custom via dropdown

**Acceptance test:** Can you pick two arbitrary colours and get a
chromatic aberration effect tinted toward that pair, without breaking
the existing intensity/angle controls? — **Passed.**

### PHASE 1.4 — Collapsible effect groups

- ☑️ generic collapsible wrapper (reusable, not tied to any specific
  effect), applied first to chromatic aberration's now-fuller panel

## PHASE 2 — CRT / VHS

Two independent effect lineages, developed together as one phase because
both belong to the same "surface decay" stratum of the inverted-palimpsest
concept (BLUEPRINT.md, Visual Identity) — but built, toggled, and reset as
fully separate effects, per Phase 2 planning: a CRT and a VHS deck are
different physical machines with different failure modes, and you should
be able to run either alone.

**Build order — two axes:**
- *Narrative axis:* CRT → VHS → temporal effects
- *Capability axis:* within each group, stateless (pure function of the
  current frame) effects before stateful ones (need a `u_time` uniform or
  a feedback buffer reading a previous frame) — avoids building time/
  feedback infrastructure before it's earned

### 2.1 — Control architecture
- 💟 shared plumbing multiple CRT/VHS effects will need (uniform
  patterns, UI group conventions) — scope TBD once 2.2 is underway

### 2.2 — CRT simulation (stateless first)
- 🅿️ scanlines (fine, flat darkening at row intervals)
- 💟 vignette
- 💟 curvature (geometric barrel-distortion warp of the whole image —
  independent from moiré below, see note)
- 💟 glow
- 💟 phosphor simulation
- 💟 **moiré** — interference pattern from two near-matching periodic
  frequencies beating against each other; own effect, own parameters
  (mask/line frequency, radial modulation strength, per-channel frequency
  offset for rainbow fringing). Visually curvature-like but *not*
  computationally dependent on the curvature effect above — moiré's
  radial bending comes from modulating pattern frequency by distance from
  centre, not from warping pixel position the way curvature does. Kept
  separately toggleable.
- 💟 flicker *(stateful — needs `u_time`, sequenced after the above)*
- 💟 RGB separation *(display-artefact version — distinct from Phase 1's
  chromatic aberration effect, which is a colour-grading tool, not a CRT
  simulation)*

### 2.3 — VHS simulation (stateless first)
- 💟 vhs-scanlines (coarse, flat — visually distinct from CRT's fine
  moiré-coupled scanlines; NOT the same shader at a different setting)
- 💟 horizontal displacement
- 💟 colour bleeding
- 💟 tape noise
- 💟 blur
- 💟 tracking noise *(stateful)*
- 💟 horizontal tearing *(stateful)*
- 💟 chroma instability *(stateful)*
- 💟 dropout *(stateful)*
- 💟 jitter *(stateful)*
- 💟 ghosting *(stateful — likely needs a feedback buffer, not just
  `u_time`)*
- 💟 tape warping *(stateful)*
- ➡️ on-screen display / deck character readout (e.g. "PLAY ▶") moved
  OUT of this phase — it's not a signal artefact, it's the deck
  deliberately drawing clean text on purpose. Belongs with Phase 5's
  Technology overlay category instead.

### 2.4 — Temporal effects
- 💟 whatever cross-cuts CRT/VHS state over time beyond what's already
  folded into individual stateful effects above — scope TBD once 2.2/2.3
  reveal what's still missing

### 2.5 — Preset system
- 💟 named preset combinations across CRT + VHS + temporal parameters

**Acceptance test:** Can you create three visibly different aesthetics
without touching the code? (e.g. CRT-only, VHS-only, CRT+VHS combined —
satisfied structurally by independent `enabled` flags per effect,
ARCHITECTURE.md §2)

## PHASE 3 — Glitch Laboratory

- 💟 glitch bursts
- 💟 displacement
- 💟 temporal effects
- 💟 random seed

**Acceptance test:** Can you produce controlled randomness?

## PHASE 4 — Pixel Laboratory

- 💟 pixelation
- 💟 dithering
- 💟 palettes
- 💟 posterisation
- 💟 ASCII (if performance permits)

**Acceptance test:** Can you create recognisably different low-resolution
aesthetics?

## PHASE 5 — Dyvoid Assets

- 💟 images / overlays / ornaments library (palms, books, code, symbols,
  custom typography)
- 💟 position, scale, rotation, blend mode controls

## PHASE 6 — Temporal Composition

Only consider once Phases 0–5 are solid:

- 💟 seek/scrub control — let recording begin at an arbitrary point in
  the source clip (playhead positioning only)
- 💟 event markers
- 💟 effect timing
- 💟 overlay timing
- 💟 animated parameters

e.g. *"the statue appears at 00:07"*

## PHASE 8 — Audio Laboratory

Optional: evaluate performance cost before committing to this phase.
(Phase 7 intentionally left open in the original blueprint for anything that emerges between Phase 6 and audio work.)

## WISHLIST

- 💟 *(wishlist, deferred)* shortcut legend/tooltip for discoverability
- 💟 *(wishlist, deferred)* shareable preset tokens/URLs
- 💟 *(wishlist, deferred)* palette swatches (blocked on Phase 4)
- 💟 *(wishlist, deferred)* before/after drag-compare on canvas
- 💟 *(scope decision, undecided)* image mode

---

See [`BLUEPRINT.md`](BLUEPRINT.md) for the full spec behind each phase, and the "Do Not Build" list (§21) for what's explicitly out of scope regardless of phase.
