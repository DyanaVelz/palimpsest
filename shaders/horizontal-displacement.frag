#version 300 es
precision mediump float;

// Palimpsest — horizontal displacement (BLUEPRINT.md §4, ROADMAP.md
// Phase 2.3).
//
// Simulates tape damage/dropout shifting entire scanline BANDS sideways
// — a resample effect, same category as curvature.frag: this shader
// changes WHERE it samples (v_texCoord.x, offset per band), not just the
// colour it returns at the same spot. Unlike curvature's smooth,
// continuous warp (a function of distance from centre), this is
// deliberately DISCONTINUOUS: neighbouring bands can jump by unrelated
// amounts, because real tape damage doesn't taper — a damaged patch of
// tape just shears sideways, full stop, while the untouched tape around
// it doesn't move at all.
//
// Stateless, per Phase 2.3's build order: which bands are displaced, and
// by how much, is a fixed function of the band's position — not of
// u_time. A future STATEFUL version (bands jittering differently frame
// to frame) is explicitly scoped later in ROADMAP §2.3 (tracking noise/
// jitter) — kept deliberately separate here, same "spatial randomness
// now, temporal randomness later" split as vhs-scanlines' irregularity.

in vec2 v_texCoord;
uniform sampler2D u_source;

uniform float u_intensity;     // max horizontal shift, in UV units (0 = no effect)
uniform float u_bandDensity;   // how many discrete bands fit vertically across the frame
uniform float u_probability;   // fraction of bands that get displaced at all (0..1)

out vec4 fragColour;

// Same deterministic hash used throughout (flicker.frag, vhs-scanlines.frag).
float pseudoRandom(float x) {
    return fract(sin(x * 12.9898) * 43758.5453);
}

void main() {
    // Which band this pixel's row falls into — a whole-number index, so
    // every pixel within one band shares exactly the same displacement
    // decision and amount. Real tape damage affects a contiguous strip,
    // not isolated scanlines, which is why this groups rows into bands
    // rather than deciding per-row.
    float bandIndex = floor(v_texCoord.y * u_bandDensity);

    // Two INDEPENDENT hash calls from the same band index, each nudged by
    // a different constant offset before hashing. Reusing pseudoRandom()
    // on the same input twice unmodified would give the same output twice
    // — nudging the input first (a cheap, common trick) decorrelates the
    // two draws, so "is this band displaced" and "how far" aren't secretly
    // the same random number in disguise.
    float bandSelector = pseudoRandom(bandIndex);
    float bandOffset = pseudoRandom(bandIndex + 1000.0);

    // Only bands where the selector roll falls under u_probability actually
    // shift — this is what keeps most of the frame undamaged. At
    // u_probability == 0.0, bandSelector (which is always > 0.0 here, since
    // fract() only reaches exactly 0.0 in the limit) is never less than it,
    // so every band is left alone: a genuine no-op, same discipline as every
    // earlier effect's "true no-op at zero" rule.
    bool isDisplaced = bandSelector < u_probability;

    // bandOffset is 0..1 from the hash; remapping to -1..1 lets a band
    // shift EITHER direction, not just rightward — real tape shear doesn't
    // have a preferred side.
    float direction = bandOffset * 2.0 - 1.0;
    float shift = isDisplaced ? direction * u_intensity : 0.0;

    vec2 sampleCoord = vec2(v_texCoord.x + shift, v_texCoord.y);

    // Same discipline as curvature.frag: a shifted sample coordinate can
    // land outside [0,1] on the x-axis. CLAMP_TO_EDGE would silently
    // stretch the nearest edge pixel into that space, which reads as a
    // smear rather than tape damage — an explicit bounds check and a solid
    // black fallback is the honest result instead.
    if (sampleCoord.x < 0.0 || sampleCoord.x > 1.0) {
        fragColour = vec4(0.0, 0.0, 0.0, 1.0);
        return;
    }

    fragColour = texture(u_source, sampleCoord);
}