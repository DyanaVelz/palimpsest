# Development Log

Per the blueprint (§16–17): one record of the project's actual process.

Theory and concepts worth remembering live in [`LEARNING.md`](LEARNING.md),
referenced by tag at the end of each entry — this file stays about *what
happened*, not the full explanation of *why*.

---

### 2026-08-25 — Why this?

**What I wanted:** To turn a scattered idea for a personal VFX tool into a real, buildable project, and to actually learn to build software properly along the way.

**What I asked the AI for:** Help reorganising the original idea into a proper blueprint, scaffolding the repo structure, and setting up the logging system itself.

**AI proposed:** Splitting the docs into `BLUEPRINT.md` (the spec), `ROADMAP.md` (phase tracking), and a log system to capture process alongside code.

**Implementation:** `docs/` folder structure, README, placeholder files.

**What I changed / what failed:** —

**What I created or decided myself:** The entire product vision, the effect taxonomy, and the rule that AI gets bounded tasks, not blank checks (§19 of the blueprint).

**What I learned:** How much confidence AI assistance gives you to actually commit a scattered idea to a real spec.

**What happens next:** Phase 0 — build the actual skeleton (video import, canvas preview, empty pipeline).

---

### 2026-08-26 — Phase 0: WebGL2 rendering skeleton

**What I wanted:** Local video import, live WebGL2 preview, play/pause, record, export as WebM — architected so future effects don't require rewriting the core loop.

**What I asked the AI for:** Implement Phase 0, after first talking through the WebGL vs WebGL2 vs WebGPU decision and GLSL fundamentals (fragment vs. vertex shaders, the type system, swizzling, `uniform`/`in`/`out`).

**AI proposed:** A ping-pong (double) framebuffer pipeline rather than a single-pass renderer, so chained effects have somewhere to write intermediate output; a shared pass-through vertex shader reused by every future effect; an explicit `Pipeline.createEffectProgram()` entry point for Phase 1 to hook into; error handling at every browser-API boundary (context creation, shader compile/link, video load, MediaRecorder mime-type support) instead of silent console failures.

**Implementation:** `index.html`, `css/styles.css`, `js/core/state.js`, `js/core/pipeline.js`, `js/core/video-import.js`, `js/core/export.js`, `js/main.js`, `shaders/passthrough.vert`, `shaders/passthrough.frag` (all new — Phase 0 scaffold).

**What I changed / what failed:** Added `js/core/state.js` — not in the original file list — to keep the parameter object as plain data, separate from WebGL plumbing. Flagged for confirmation rather than assumed.

**What I created or decided myself:** Prioritising WebGL2 over WebGPU for this project's stage, after weighing the trade-offs myself — WebGPU is broadly supported now, but the effect taxonomy is almost entirely render-shader shaped, and the GLSL/Shadertoy tutorial ecosystem is deeper than WGSL's.

**What I learned:** Why fragment shaders run per-pixel in parallel with no shared state, why pipelines chain effects via ping-pong buffers, why GPU resources need manual disposal. See LEARNING.md → [Graphics & GPU Programming].

**What happens next:** Phase 1 — brightness, chromatic aberration, enable/disable + reset controls, preserving the source audio track on export.

---

### 2026-08-26 — Visual identity, orientation fix, preview fit/zoom

**What I wanted:** Bring the interface up to BLUEPRINT.md's finalised typography and colour system; understand (not just fix) the upside-down video so I could fix it myself; fix portrait video overflowing the preview panel.

**What I asked the AI for:** An explanation of *why* the video renders upside-down, without being handed the fix outright; guidance or implementation for the preview overflow.

**AI proposed:** A semantic CSS variable layer between raw palette hex values and component styles, so no selector hardcodes a colour directly. For the flip: pointed at `gl.pixelStorei(UNPACK_FLIP_Y_WEBGL, true)` and why that's the correct location versus flipping UV coordinates in the shared vertex shader. For the preview: computing display size in JS from real video dimensions vs. available panel space, kept separate from `state.js` since zoom is a view concern, plus `place-items: safe center` to keep zoomed content scrollable.

**Implementation:** `css/styles.css` (colour tokens, typography, zoom-control styling, panel/canvas sizing), `js/main.js` (fit-scale calculation, zoom state and controls), `index.html` (zoom control markup, `preview-panel` id). `pipeline.js`'s flip fix was implemented independently, then AI-reviewed.

**What I changed / what failed:** Replaced the Phase 0 placeholder colour system in `styles.css` entirely with BLUEPRINT.md's real palette and semantic token layer — this also caught that my own earlier placeholder CSS had misused teal for the "recording" state (teal is warning/error only per the blueprint; recording is just an active toggle), corrected to lilac. Zoom/fit state deliberately kept out of `state.js` — it's a view concern, not a reproducible preset parameter.

**What I created or decided myself:** The upside-down fix in `pipeline.js`), applied correctly on the first attempt, after being pointed at *why* rather than handed the *what*. The font-face declarations for both variable fonts, including the weight-range syntax.

**What I learned:** Row-order vs. texture-coordinate convention; a canvas has two independent sizes; the CSS `safe` alignment keyword; variable-font weight ranges in `@font-face`; semantic token layering. See LEARNING.md → [Graphics & GPU Programming, Browser & CSS].

**What happens next:** Phase 1 — brightness and chromatic aberration as the first real effects.

---

### 2026-08-26 — Phase 1: brightness, chromatic aberration, and effect uniforms

**What I wanted:** The first two real effects — brightness and chromatic aberration — running through the effect chain from Phase 0, with enable/disable and reset controls per the roadmap.

**What I asked the AI for:** Extend the pipeline so an effect can carry its own parameters onto the GPU, then implement both effects. Confirmed the `runPass` extension's argument order out loud before any code was written, and asked specifically how the uniform type-dispatch would work rather than taking it on faith.

**AI proposed:** One additive argument on `runPass` (an effect's `{ name: value }` uniforms, defaulting to `{}` so every existing call site stays untouched) plus a type-dispatching `setUniform` helper. Effect descriptors as a consistent `{ id, enabled, program, uniforms, defaults }` shape, with `defaults` kept as a separate, never-mutated copy so Reset is a one-line `Object.assign`.

**Implementation:** `js/core/pipeline.js` (`runPass` extension, `setUniform`, render-loop wiring), `shaders/brightness.frag`, `shaders/chromatic-aberration.frag`, `js/effects/colour.js` (new — effect factories), `js/main.js` (effect creation, control binding, reset wiring), `index.html` (effect control markup), `css/styles.css` (effect-group and range-input styling).

**What I changed / what failed:** Nothing outside the bounded scope — `renderFrame()`'s loop shape and the final pass-through blit are untouched; existing call sites just gained one new optional argument.

**What I created or decided myself:** Confirmed the exact `runPass` call-site ordering unprompted, correctly, before implementation started.

**What I learned:** Bridging JS's dynamic typing with WebGL's strict uniform typing; why a `null` uniform location isn't automatically a bug; why a separate `defaults` object makes Reset trivial; unit conversion belongs at the UI boundary (degrees in, radians in the uniform). See LEARNING.md → [Graphics & GPU Programming, General Software Design].

**What happens next:** `export: original audio preserved` — the one Phase 1 item left. Then Phase 2 — CRT/VHS.

---

### 2026-08-27 — Phase 1: audio-preserving export

**What I wanted:** The last open Phase 1 item — exported WebM files should include the original video's audio, not just picture.

**What I asked the AI for:** An explanation of the trade-off between `videoElement.captureStream()` and a Web Audio API route before any code, since this decision would shape whether Phase 8's audio effects chain is easy or painful to add later.

**AI proposed:** Routing audio through `createMediaElementSource()` + `createMediaStreamDestination()` instead of the simpler `captureStream()`, specifically so Phase 8 (bitcrush, reverb, flutter, etc.) can later insert more Web Audio nodes between source and destination rather than requiring a rebuild. Building the audio graph *lazily*, on the first call to `start()`, and keeping it alive for every export after — `createMediaElementSource()` can only be called once per `<video>` element for its whole lifetime. On audio-graph failure: block the export entirely with a clear error, rather than degrading to video-only.

**Implementation:** `js/core/export.js` (`Exporter` constructor now takes `videoElement`; new private `#ensureAudioGraph()`; `start()` now `async`, resumes the `AudioContext` before recording, merges the canvas's video track with the audio-destination node's audio track into one combined stream), `js/main.js` (one-line constructor call change: `new Exporter(canvas, videoElement)`).

**What I changed / what failed:** Nothing outside scope — `pipeline.js`, `state.js`, effects, and all UI markup untouched, per the bounded-task rule (§19).

**What I created or decided myself:** Chose *blocking* over graceful degradation for audio-graph failure, reasoning that a `createMediaElementSource`/`createMediaStreamDestination` failure is
almost always a whole-environment support problem rather than a transient one, and that offering a live choice would require `export.js` to start asking the user something instead of only ever
reporting outward — a boundary that's been clean since Phase 0.

**What I learned:** Why `createMediaElementSource()` is a one-time-only call and what that implies for lazy initialisation; why routing a `<video>` through Web Audio silences its native output unless you explicitly reconnect to `audioContext.destination`; why an `AudioContext` starts suspended and needs a user-gesture-triggered `resume()`; combining tracks from two different `MediaStream` objects into one. See LEARNING.md → [Graphics & GPU Programming, General Software Design].

**What happens next:** Phase 2 — CRT/VHS. Note `crt.frag` is a Phase 2 stub not yet contract-compliant (see ARCHITECTURE.md §9) — needs a rewrite to `#version 300 es` before
any new CRT code is written around it.

---

### 2026-08-27 — Phase 1.1: preview UI batch (loop, fit, focus) — portrait fit bug still open

**What I wanted:** A small batch of view-layer UI improvements inspired by dithering-studio's UX: looped preview playback, an explicit fit-to-canvas action, and a Focus Mode that hides the controls panel. Bounded and view-only by design — none of it touches state.js, pipeline.js, or the effect/uniform contract.

**What I asked the AI for:** Guidance on scope (which of these were cheap/aligned vs. which needed a real decision first), then implementation guidance for each, starting with focus mode.

**AI proposed:** loop via `videoElement.loop = true` in video-import.js's constructor; fit-to-canvas as already covered by the existing zoom-reset button; focus mode as a body-level CSS class + `F` keydown, kept as main.js closure state alongside `zoomMultiplier`, not in state.js.

**Implementation:** none of the three actually landed yet — while confirming the zoom-reset button already worked as "fit," discovered it doesn't: portrait/vertical video renders badly oversized on first load. Debugging that took over the whole session.

**What I changed / what failed:** Ruled out, with logged evidence, across several rounds:
- Rotation metadata misreporting — ruled out; `videoWidth`/`videoHeight` correctly report portrait dimensions.
- Stale panel measurement from font-loading timing — ruled out via console logging.
- Confirmed: `previewPanel.clientHeight` genuinely differs by measurement moment within a single synchronous call of `onReady`, traced to reading layout geometry while the unstyled `<canvas>` briefly sits at its native attribute size, forcing a synchronous layout read mid-mutation.
- Tried `#preview-canvas { max-width: 100%; max-height: 100%; }` — insufficient alone.
- Tried explicit `grid-template-columns/rows: minmax(0, 1fr)` on `.panel--preview` — insufficient.
- Tried `ResizeObserver` watching `previewPanel` directly — caused an actual `ResizeObserver` feedback loop (canvas size change → panel size change → observer refires → repeat).
- Tried `ResizeObserver` watching `.app__main` instead — still did not fix the initial-load fit.

**Status: unresolved as of end of session.** Several confidently-proposed fixes turned out wrong — logging that honestly rather than smoothing it over.

**What I created or decided myself:** Ran every diagnostic round personally (console logging, dev tools inspection, exact-number screenshots) rather than taking a proposed fix on faith — this is what actually surfaced that two proposed CSS fixes didn't work, and that the naive `ResizeObserver` version caused a new, worse bug.

**What I learned:** Forced synchronous layout; an unstyled `<canvas>`'s intrinsic size; CSS Grid implicit `auto` track sizing and percentage circularity; `ResizeObserver` feedback loops. See LEARNING.md → [Browser & CSS].

**What happens next:** Phase 1.2 — continue the portrait-fit investigation. Next lead: inspecting how dithering-studio's (React-based) canvas-to-container sizing works, to see if it reveals something structural this approach is missing, rather than trying another CSS variant of the same idea.

---

Not too much at all. Here is a draft:

---

### 2026-08-28 — Fix preview panel overflow and zoom loop

What I wanted:  
Make the preview panel stay inside the viewport and fix the weird vertical empty block that appeared when zooming in.

What I asked the AI for:  
Help understanding why the preview panel kept overflowing the screen and why zooming created a blank vertical gap/block. I suspected it was related to `onReady`/`ResizeObserver` timing.

AI proposed:  
That the bug was not timing but layout:  
1. `.app { min-height: 100vh }` gives the page a floor, not a fixed size, so the flex panel has no definite height to shrink against.  
2. `canvas.width/height` must not be changed when zooming — zoom is view-only and should only affect `style.width/height` or `transform`. Otherwise changing the canvas changes the panel size, which changes the zoom, looping.

Implementation: (files touched)

- `styles.css`
- `index.html` (added a `#preview-canvas-wrapper` around the canvas)
- `js/main.js` (no code change needed — zoom was already correct)

What I changed / what failed:  
- Changed `.app` from `min-height: 100vh` to `height: 100vh; display: flex; flex-direction: column; overflow: hidden;` → fixed the overflow immediately.  
- Removed `max-width: 100%; max-height: 100%;` from `#preview-canvas` → removed the zoom gap/block.  
- Wrapped the canvas in `#preview-canvas-wrapper` with `min-width/height: 100%; display: flex; justify-content: center; align-items: flex-start;` so the zoomed canvas can be scrolled left/right/up/down and stays centered horizontally.  
- The first attempted diagnosis about timing/ResizeObserver was wrong.

What I created or decided myself:  
I had already written `updateCanvasDisplaySize()` correctly (only touching `canvas.style.width/height`, not `canvas.width/height`) and had already used `display: block` on the canvas. The real fix was in the CSS layout, not in `main.js`.

What I learned:  
- `min-height` lets an element grow; `height` locks it. Flex children need a definite parent height to shrink properly.  
- Zoom is purely view state. It should never touch the real pixel dimensions (`canvas.width/height`).  
- "View-only state" that keeps fighting back is often a sign that the state is being computed imperatively instead of declared in CSS.  
- `<canvas>` is inline by default, which can leave a small gap below it.

---

### 2026-08-28 — Phase 1.2: loop playback & focus mode

**What I wanted:** The two remaining items from the Phase 1.1 preview UI batch — looped playback and a Focus Mode that hides the controls panel — now that the underlying fit/overflow bug was resolved.

**What I asked the AI for:** A fully hands-on walkthrough in VSCode.

**AI proposed:** `videoElement.loop = true` set once in `VideoImporter`'s constructor. Focus mode as a `focusMode` boolean kept in `main()`'s closure alongside `zoomMultiplier` (view state, not preset data — same reasoning as ARCHITECTURE.md §8), toggled by both a visible button and an `F` keydown listener, driving an `.app--focus-mode` class that hides `.panel--controls` via CSS. Order mattered inside the toggle function: flip the class first, *then* call `updateCanvasDisplaySize()`, so the re-fit measures the panel after the controls column has actually disappeared.

**Implementation:** `js/core/video-import.js`, `index.html` (focus button), `js/main.js` (state, toggle function, button + keydown wiring), `css/styles.css` (`.app--focus-mode .panel--controls { display: none; }`).

**What I changed / what failed:** Nothing — worked first try.

**What I created or decided myself:** Typed and wired every line myself.

**What I learned:** A keyboard-only shortcut has no visual affordance — a control someone can't discover isn't really a control. See LEARNING.md → [General Software Design].

**What happens next:** Phase 2 — CRT/VHS. Backlog: surface available keyboard shortcuts somewhere in the UI (small legend/tooltip) next time these same files are already open for another reason — not urgent enough for its own session.

### 2026-08-31 — Phase 1.3: custom chromatic aberration colours

**What I wanted:** Chromatic aberration's colour pair (previously hardcoded
red/cyan by construction) made fully customisable — named presets
(Classic/Dream/Violet/Aquatic/Neon) plus arbitrary custom colours via
picker, without losing the existing intensity/angle/enable/reset controls.

**What I asked the AI for:** A plan first — specifically how an effect
built around per-channel offsetting could generalise to arbitrary colour
pairs at all, since "pink" isn't a colour channel the way red/blue are.

**AI proposed:** Rewriting the shader from channel-offsetting to a
duotone-tint-and-screen-blend approach: sample the full image at both
offset positions, tint each by its own brightness (luma) toward a chosen
colour, then screen-blend both tinted "ghosts" over the centre sample.
Explicitly named as a related-but-different algorithm from the original —
not a strict superset of it — so Classic (red/cyan) is now a preset choice
that looks similar, not a literal special case of the same maths.

**Implementation:** `shaders/chromatic-aberration.frag` (rewritten),
`js/effects/colour.js` (`u_colourA`/`u_colourB` added to
`createChromaticAberrationEffect`'s uniforms/defaults), `index.html`
(preset `<select>` + two `<input type="color">` added inside the existing
effect-group), `js/main.js` (`hexToVec3`, `ABERRATION_PRESETS` table,
preset/colour-picker wiring, extended reset handler).

**What I changed / what failed:** Confirmed `pipeline.js`'s `setUniform`
already dispatches length-3 arrays to `uniform3f` (ARCHITECTURE.md §5) —
zero changes needed there. Hit two unrelated bugs mid-session, both from
leftover/lost code rather than the new work itself:
- A `null`-reference crash: unfinished Phase 2 cleanup had left
  `getElementById` calls for scanlines/CRT-VHS elements that no longer
  existed in `index.html`. `const x = null` doesn't throw, but the first
  `.addEventListener` call on it does — and because that code ran early in
  `main()`, the crash silently killed everything below it, including the
  file-input listener that enables Play/Record. Fully removed all
  scanlines/CRT-VHS references from `main.js`.
- The `Promise.all([...])` block that actually creates the `brightness`
  and `aberration` effect objects had been lost somewhere in an
  over-eager multi-step undo while reverting the first Phase 2 attempt —
  restored it. Same undo also deleted `video-import.js`'s `loop = true`
  line, silently breaking looped playback until caught.

**What I learned:** Why one uncaught synchronous error partway through a
top-level `async function main()` halts everything after it, permanently,
for that page load; why array-valued uniforms need deliberate reassignment
discipline to keep `defaults` safe from `Object.assign`'s shallow copy.
See LEARNING.md → [General Software Design].

**What happens next:** Phase 1.4 — collapsible effect groups, starting
with chromatic aberration's now-fuller panel. CRT/VHS remains a clean
slate for Phase 2, including `crt.frag`'s still-unresolved GLSL-version
mismatch (ARCHITECTURE.md §9).

### 2026-09-01 — Phase 1.4: collapsible effect groups

**What I wanted:** A reusable collapsible wrapper for effect-groups (brightness
and chromatic aberration), applied to both rather than leaving one pending —
plus fixing the Record button's position to sit directly under Play.

**What I asked the AI for:** A plan first, specifically weighing native
`<details>`/`<summary>` against a custom JS toggle before any code. Also asked
whether the enable checkboxes were a performance necessity or a design choice,
since I wondered if effects could just always run and be visually indicated
instead.

**AI proposed:** `<details>`/`<summary>` over custom JS — correct
open/close and keyboard/accessibility behaviour for free, smaller diff, styling
handled via `list-style: none` + `::-webkit-details-marker` (two separate
mechanisms, one per browser engine) plus a custom `::after` chevron. On the
checkbox question: `enabled` stays necessary architecturally, not just for
performance — some future effects (dithering, ASCII) have no parameter value
that means "off," so a uniform boolean across every effect descriptor is more
consistent than relying on parameters alone, even though the performance
argument itself is currently negligible with only two effects.

**Implementation:** `index.html` (both effect-groups wrapped in
`<details><summary>`, stray dead `#crt-vhs-group` block removed, Record's
`control-group` moved to directly follow Play's), `css/styles.css`
(`.effect-group__header`/`.effect-group__body`/chevron rules), `js/main.js`
(checkbox `change` listeners now also set `.open = true` on enable;
`event.stopPropagation()` added to checkbox and Reset button `click`
listeners specifically, since `change` fires too late to stop `<summary>`'s
own click-triggered toggle).

**What I changed / what failed:** Also removed the leftover `#crt-vhs-group`
markup (checkbox + manual `▾` toggle button) discovered while implementing
this — a Phase 1.3 cleanup pass had removed its JS but missed the HTML.
Decided against an accordion (only one group open at a time) — enabling a
second effect leaves the first one's open/closed state untouched.

**What I created or decided myself:** Chose to wrap both existing
effect-groups in this session rather than aberration-only as ROADMAP
literally specifies, reasoning that leaving brightness pending would just be
picked back up piecemeal later — better to finish the pattern everywhere it
currently applies before Phase 2 adds more effects on top of it. Also
considered and explicitly declined reviving the pre-1.3 RGB-channel-offset
aberration algorithm as a second mode, after checking an old export against
it and preferring the current duotone approach.

**What I learned:** Why `<summary>` intercepts every click within it as an
open/close toggle regardless of what element was actually clicked, and why
that specifically requires stopping propagation on `click` (not `change`) to
fix. See LEARNING.md → [Browser & CSS].

**What happens next:** Phase 2 — CRT/VHS, starting fresh with `crt.frag`'s
GLSL-version rewrite (ARCHITECTURE.md §9) before any new code is written
around it.

<!-- Copy the template above for each new entry ❤︎ -->
