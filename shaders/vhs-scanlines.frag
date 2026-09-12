#version 300 es
precision mediump float;

// Palimpsest — VHS scanlines (BLUEPRINT.md §4, ROADMAP.md Phase 2.3).
//
// Deliberately a DIFFERENT shader from scanlines.frag, not the same one
// re-tuned — see LEARNING.md/ARCHITECTURE.md for the physical reasoning:
// CRT scanlines are a raster artefact (fine, mathematically regular,
// locked to a scan frequency); VHS scanlines are a tape artefact
// (coarse, softer-edged, and never perfectly uniform band-to-band,
// since tape speed and head alignment drift in practice). Same recolour
// category as scanlines/vignette/phosphor/moiré — one sample at
// v_texCoord, one positionally-varying darken multiplier. Stateless:
// the irregularity below is fixed per line position, not per frame —
// that's "dirt already on this tape", not flicker. Frame-to-frame
// instability is a separate, later, explicitly stateful effect
// (tracking noise, ROADMAP §2.3).

in vec2 v_texCoord;
uniform sampler2D u_source;

uniform float u_intensity;         // 0.0 = no effect, 1.0 = darkest line goes fully black
uniform float u_frequency;         // how many scanlines fit vertically — far coarser than CRT's
uniform float u_softness;          // 0.0 = hard-edged band, 1.0 = fully soft/blurred-looking transition
uniform float u_lineIrregularity;  // 0.0 = every line equally dark, 1.0 = darkness varies a lot line-to-line

out vec4 fragColour;

// Same deterministic pseudo-random hash flicker.frag already established
// (GLSL has no built-in random()) — reused here for consistency, but fed
// a LINE INDEX rather than u_time, so the result is fixed per band, not
// per frame.
float pseudoRandom(float x) {
    return fract(sin(x * 12.9898) * 43758.5453);
}

void main() {
    vec4 colour = texture(u_source, v_texCoord);

    // v_texCoord.y run through u_frequency cycles, same idea as
    // scanlines.frag's wave — but here we work with the cycle's
    // fractional position directly, rather than feeding it through
    // sin(), because a smoothstep-shaped pulse gives us an EXPLICIT
    // edge-softness parameter that a sine wave's fixed curve doesn't.
    float cyclePos = v_texCoord.y * u_frequency;
    float cycleFrac = fract(cyclePos);

    // Distance from the line's centre (cycleFrac == 0, wrapping), folded
    // into 0..1: 0.0 sits exactly on the line, 1.0 sits exactly halfway
    // between two lines (the brightest point). Same "wrapped distance"
    // shape phosphor.frag's stripe mask uses, one dimension simpler here
    // since there's no need to wrap across a boundary explicitly — fract()
    // already guarantees cycleFrac is 0..1.
    float distFromLine = min(cycleFrac, 1.0 - cycleFrac) * 2.0;

    // smoothstep(0.0, u_softness, distFromLine): at u_softness -> 0, this
    // degrades toward a hard step (basically binary on/off at the line);
    // at u_softness -> 1, the darkening fades in gradually across almost
    // the whole gap between lines — a soft, tape-like smear rather than a
    // crisp electronic edge. band == 0 at the line itself, 1.0 once fully
    // clear of it.
    float band = smoothstep(0.0, max(u_softness, 0.001), distFromLine);

    // Per-line irregularity: which line we're on (a whole-number index,
    // not a continuous position) feeds the same pseudo-random hash
    // flicker.frag uses, giving each line ONE fixed random value for the
    // entire frame's duration and every frame after — this is a property
    // of the (simulated) tape, not of time. mix(1.0, lineRandom, ...) means
    // u_lineIrregularity == 0 leaves every line equally strong (factor 1.0
    // everywhere); higher values let some lines come out much fainter than
    // others, the way a real worn tape's scanlines aren't uniformly dark.
    float lineIndex = floor(cyclePos);
    float lineRandom = pseudoRandom(lineIndex);
    float lineStrength = mix(1.0, lineRandom, u_lineIrregularity);

    // Same "true no-op at intensity == 0" mix() pattern as every earlier
    // CRT/VHS effect — regardless of band shape or per-line randomness,
    // u_intensity == 0.0 always leaves darken == 1.0.
    float darken = mix(1.0, band, u_intensity * lineStrength);

    fragColour = vec4(colour.rgb * darken, colour.a);
}