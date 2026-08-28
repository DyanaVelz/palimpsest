# Development Log

Record of the project's actual process.

Theory and concepts worth remembering live in [`LEARNING.md`](LEARNING.md),
referenced by tag at the end of each entry.

---

### 2026-08-25 — The odd idea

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

**What I changed / what failed:** Added `js/core/state.js` — not in the original file list — to keep the parameter object as plain data, separate from WebGL plumbing. Flagged for confirmation.

**What I created or decided myself:** Prioritising WebGL2 over WebGPU for this project's stage, after weighing the trade-offs myself — WebGPU is broadly supported now, but the effect taxonomy is almost entirely render-shader shaped, plus the GLSL/Shadertoy tutorial ecosystem is deeper than WGSL's.

**What I learned:** Why fragment shaders run per-pixel in parallel with no shared state, why pipelines chain effects via ping-pong buffers, why GPU resources need manual disposal. See LEARNING.md → [Graphics & GPU Programming].

**What happens next:** Phase 1 — brightness, chromatic aberration, enable/disable + reset controls, preserving the source audio track on export.

---

### 2026-08-26 — Visual identity, orientation fix, preview fit/zoom

**What I wanted:** Bring the interface up to BLUEPRINT.md's finalised typography and colour system; fix the upside-down video; fix portrait video overflowing the preview panel.

**What I asked the AI for:** An explanation of *why* the video renders upside-down and guidance for the preview overflow.

**AI proposed:** A semantic CSS variable layer between raw palette hex values and component styles, so no selector hardcodes a colour directly. For the flip: pointed at `gl.pixelStorei(UNPACK_FLIP_Y_WEBGL, true)`. For the preview: computing display size in JS from real video dimensions vs. available panel space, kept separate from `state.js` since zoom is a view concern, plus `place-items: safe center` to keep zoomed content scrollable.

**Implementation:** `css/styles.css` (colour tokens, typography, zoom-control styling, panel/canvas sizing), `js/main.js` (fit-scale calculation, zoom state and controls), `index.html` (zoom control markup, `preview-panel` id). `pipeline.js`'s flip fix was implemented independently, then AI-reviewed.

**What I changed / what failed:** Replaced the Phase 0 placeholder colour system in `styles.css` entirely with BLUEPRINT.md's real palette and semantic token layer — this also caught that my own earlier placeholder CSS had misused teal for the "recording" state (teal is warning/error only per the blueprint; recording is just an active toggle), corrected to lilac. Zoom/fit state deliberately kept out of `state.js` — it's a view concern, not a reproducible preset parameter.

**What I created or decided myself:** The upside-down fix in `pipeline.js`). The font-face declarations for both variable fonts, including the weight-range syntax.

**What I learned:** Row-order vs. texture-coordinate convention; a canvas has two independent sizes; the CSS `safe` alignment keyword; variable-font weight ranges in `@font-face`; semantic token layering. See LEARNING.md → [Graphics & GPU Programming, Browser & CSS].

**What happens next:** Phase 1 — brightness and chromatic aberration as the first real effects.

---

### 2026-08-26 — Phase 1: brightness, chromatic aberration, and effect uniforms

**What I wanted:** The first two real effects — brightness and chromatic aberration — running through the effect chain from Phase 0, with enable/disable and reset controls per the roadmap.

**What I asked the AI for:** Extend the pipeline so an effect can carry its own parameters onto the GPU, then implement both effects. Confirmed the `runPass` extension's argument order out loud before any code was written, and asked specifically how the uniform type-dispatch would work.

**AI proposed:** One additive argument on `runPass` (an effect's `{ name: value }` uniforms, defaulting to `{}` so every existing call site stays untouched) plus a type-dispatching `setUniform` helper. Effect descriptors as a consistent `{ id, enabled, program, uniforms, defaults }` shape, with `defaults` kept as a separate, never-mutated copy so Reset is a one-line `Object.assign`.

**Implementation:** `js/core/pipeline.js` (`runPass` extension, `setUniform`, render-loop wiring), `shaders/brightness.frag`, `shaders/chromatic-aberration.frag`, `js/effects/colour.js` (new — effect factories), `js/main.js` (effect creation, control binding, reset wiring), `index.html` (effect control markup), `css/styles.css` (effect-group and range-input styling).

**What I changed / what failed:** Nothing outside the bounded scope — `renderFrame()`'s loop shape and the final pass-through blit are untouched; existing call sites just gained one new optional argument.

**What I created or decided myself:** -

**What I learned:** Bridging JS's dynamic typing with WebGL's strict uniform typing; why a `null` uniform location isn't automatically a bug; why a separate `defaults` object makes Reset trivial; unit conversion belongs at the UI boundary (degrees in, radians in the uniform). See LEARNING.md → [Graphics & GPU Programming, General Software Design].

**What happens next:** `export: original audio preserved` — the one Phase 1 item left.

---

### 2026-08-27 — Phase 1: audio-preserving export

**What I wanted:** The last open Phase 1 item — exported WebM files should include the original video's audio, not just picture.

**What I asked the AI for:** An explanation of the trade-off between `videoElement.captureStream()` and a Web Audio API route before any code, since this decision would shape whether Phase 8's audio effects chain is easy or painful to add later.

**AI proposed:** Routing audio through `createMediaElementSource()` + `createMediaStreamDestination()` instead of the simpler `captureStream()`, specifically so Phase 8 (bitcrush, reverb, flutter, etc.) can later insert more Web Audio nodes between source and destination rather than requiring a rebuild. Building the audio graph *lazily*, on the first call to `start()`, and keeping it alive for every export after — `createMediaElementSource()` can only be called once per `<video>` element for its whole lifetime. On audio-graph failure: block the export entirely with a clear error, rather than degrading to video-only.

**Implementation:** `js/core/export.js` (`Exporter` constructor now takes `videoElement`; new private `#ensureAudioGraph()`; `start()` now `async`, resumes the `AudioContext` before recording, merges the canvas's video track with the audio-destination node's audio track into one combined stream), `js/main.js` (one-line constructor call change: `new Exporter(canvas, videoElement)`).

**What I changed / what failed:** Nothing outside scope — `pipeline.js`, `state.js`, effects, and all UI markup untouched, per the bounded-task rule (§19).

**What I created or decided myself:** Chose *blocking* over degradation for audio-graph failure, reasoning that a `createMediaElementSource`/`createMediaStreamDestination` failure is
almost always a whole-environment support problem rather than a transient one, and that offering a live choice would require `export.js` to start asking the user something instead of only ever
reporting outward.

**What I learned:** Why `createMediaElementSource()` is a one-time-only call and what that implies for lazy initialisation; why routing a `<video>` through Web Audio silences its native output unless you explicitly reconnect to `audioContext.destination`; why an `AudioContext` starts suspended and needs a user-gesture-triggered `resume()`; combining tracks from two different `MediaStream` objects into one. See LEARNING.md → [Graphics & GPU Programming, General Software Design].

**What happens next:** Phase 2 — CRT/VHS.

<!-- Copy the template above for each new entry ❤︎ -->
