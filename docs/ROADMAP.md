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

## PHASE 2 — CRT / VHS

- 💟 CRT curvature
- 💟 scanline variation
- 💟 VHS tracking
- 💟 colour bleed
- 💟 preset system

**Acceptance test:** Can you create three visibly different aesthetics
without touching the code?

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

---

See [`BLUEPRINT.md`](BLUEPRINT.md) for the full spec behind each phase, and the "Do Not Build" list (§21) for what's explicitly out of scope regardless of phase.
