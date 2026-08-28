# Things I'm Learning

Per the blueprint (§17): a running, topic-organized record of programming
and software-development theory encountered while building PALIMPSEST, like
what I'd actually understand if asked to explain it independently ❤︎

Unlike [`DEVLOG.md`](DEVLOG.md), this file isn't chronological, it's
meant to be searched by topic (I will be copying it to my obsidian vault actually), 
and to grow more detailed over time as the same concept resurfaces 
from a different angle. When an entry in DEVLOG teaches something new, 
it gets expanded here under the relevant headingn(new heading if none fits yet), 
not just appended at the bottom.

---

## Graphics & GPU Programming

**Parallel execution model.** A fragment shader is not a loop over
pixels — it's one function the GPU runs once per pixel, simultaneously,
with no access to neighbouring pixels except by explicitly sampling a
texture. This is *why* multi-pass pipelines (and ping-pong buffers) exist
at all.

**Ping-pong buffering.** A general pattern anywhere you need to chain N
transformations where each reads the previous one's full output — not
GPU-specific, the same idea shows up in audio DSP chains and some
data-pipeline designs.

**Explicit resource lifecycle.** `gl.createTexture()` / `gl.deleteTexture()`
etc. are not garbage-collected by JS the way objects are — GPU memory has
to be freed by hand. Same theme applies to `URL.revokeObjectURL()`
wherever JS talks to a lower-level system.

**The `in`/`out`/`uniform` data-flow model.** Per-vertex data flows in via
`in`, gets interpolated automatically across each triangle into the
fragment shader's `in`, while `uniform` values stay constant for an entire
draw call — three different "shapes" of data flowing into a shader, each
suited to a different kind of value (geometry vs. smoothly-varying surface
data vs. a single parameter).

**Fixed attribute locations across shared shaders.** `layout(location =
0/1)` — reusing one vertex buffer setup (VAO) across multiple shader
*programs* only works safely if every program agrees on which attribute
lives at which location.

**Row-order vs. texture-coordinate convention.** A `<video>`/DOM image
source hands over pixel rows top-down; WebGL texture sampling is
bottom-up by convention. `texImage2D` is the one moment those two
conventions meet — `gl.pixelStorei(UNPACK_FLIP_Y_WEBGL, true)` belongs
exactly there, not in a shared vertex shader that also serves framebuffers
that never crossed that boundary.

**Bridging a dynamically-typed language with a strictly-typed API.**
WebGL has no generic "set a uniform" — `uniform1f`/`uniform2f`/`uniform3f`/
`uniform4f` are genuinely different calls for genuinely different GLSL
types. Since JS values carry no declared type, the fix is inspecting each
value's *runtime shape* (`typeof value === 'number'` vs. `Array.isArray`
and its `.length`) to decide which call applies — a general pattern
anywhere a dynamically-typed language has to talk to a strictly-typed API.

**A `null` uniform location can be entirely correct.**
`gl.getUniformLocation` returns `null` both for a genuine typo *and* for a
uniform the shader compiler legitimately optimised away because nothing
in the shader actually reads it. A `setUniform` helper should no-op on
`null` rather than throw.

**A media element can only be "tapped" into Web Audio once.**
`audioContext.createMediaElementSource(videoElement)` permanently
reroutes that element's audio output through the Web Audio graph — and
can only be called once per element for its entire lifetime; a second
call throws. Two consequences: (1) any code building this graph must
guard against rebuilding it (a "build once, keep alive" pattern — the
same shape as *not* recreating framebuffers every frame in `pipeline.js`),
and (2) tapping the element silences its native audio output, so if you
still want to hear it, you must explicitly reconnect the source node to
`audioContext.destination` as a second, parallel connection — one source
node, two destinations.

**An `AudioContext` starts suspended.** Browsers won't let audio start
playing without a user gesture behind it (an autoplay-abuse mitigation).
A fresh `AudioContext` is created in a `suspended` state and needs an
explicit `await audioContext.resume()` — called from inside a click
handler (or similar gesture-triggered callback) — before it will
actually process audio.

**Combining tracks from separate `MediaStream` objects.** A `MediaStream`
is really just a bag of tracks. `canvas.captureStream()` and a Web Audio
`MediaStreamAudioDestinationNode`'s `.stream` are two independent
streams — pulling `.getVideoTracks()` from one and `.getAudioTracks()`
from the other into `new MediaStream([...videoTracks, ...audioTracks])`
merges them into a single stream `MediaRecorder` can record from, without
either original stream needing to know the other exists.

---


## Browser & CSS

**A canvas has two sizes, not one.** `canvas.width`/`canvas.height` is the
actual pixel buffer — what gets rendered into and what `captureStream()`
exports. `canvas.style.width`/`height` is purely how large that buffer is
displayed. Zoom/fit-to-container should only ever touch the second one.

**The CSS `safe` alignment keyword.** `place-items: center` on a container
with overflowing content has a genuine cross-browser gotcha: content
pushed outside the box can become unreachable by scrolling. `safe center`
falls back to start-alignment specifically to avoid that.

**Variable fonts declare a weight *range*, not a value.**
`font-weight: 100 900;` inside `@font-face` is the literal correct syntax
for a single variable-font file backing many `font-weight` values — not a
simplification.

**Semantic layering in a design token system.** Raw palette values
(`--pink-orchid: #E0B8DB`) and their *role* (`--text: var(--pink-orchid)`)
are deliberately two separate layers — component CSS only references the
role layer, so a colour's meaning can be reassigned in one place without
hunting down every hardcoded hex.

---

## General Software Design

**Why a separate, untouched `defaults` object makes Reset trivial.** If
"current value" and "default value" lived in the same object, restoring
defaults would mean either hardcoding them a second time at the reset
call site, or accidentally overwriting the one copy that should never
change. Keeping them as two objects from the moment something is created
removes that whole class of bug.

**Unit conversion belongs at the UI boundary, not scattered through the
data.** A control can show a human-friendly unit (degrees) while the
underlying value stays in whatever unit the consuming code actually needs
(radians) — the conversion happens in exactly one place, so nothing
downstream has to ask "which unit is this in?"

**Additive, backward-compatible API extension.** Adding a new optional
argument that defaults to a no-op value (`{}`) lets every existing call
site keep working untouched while new call sites opt in — a general
pattern for extending a function's contract without a breaking rewrite.

**Lazy initialisation for a one-shot resource.** When something can only
be constructed once (a browser API, a file handle, a socket), building it
eagerly in a constructor risks doing the work before it's actually
needed — or worse, before its dependencies (like a loaded video element)
exist yet. Building it lazily on first real use, guarded by a ready flag,
means the constructor stays cheap and the one-shot constraint only has to
be respected in one place.

---

<!-- Add a new ## heading for a topic area that doesn't fit an existing one yet. -->
