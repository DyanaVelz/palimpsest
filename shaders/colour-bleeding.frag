#version 300 es
precision mediump float;

// Palimpsest — colour bleeding (BLUEPRINT.md §4, ROADMAP.md Phase 2.3).
//
// Simulates VHS's asymmetric bandwidth allocation: the luma (brightness/
// detail) signal is recorded with far more bandwidth than the chroma
// (colour) signal, since human vision is much less sensitive to exactly
// where a colour edge sits than to where a brightness edge sits. The
// visible result is colour information smearing horizontally — along
// the scan direction — while brightness detail stays comparatively
// sharp. This is a DIFFERENT mechanism from chromatic-aberration.frag
// (Phase 1): that one offsets colour CHANNELS from each other (a lens/
// optics idea, direction-symmetric); this one separates LUMA from
// CHROMA and blurs only the latter (a broadcast-encoding idea,
// direction-asymmetric — see u_directionBias below).
//
// Neighbourhood-sampling category, same as glow.frag — but 1D, along x
// only, since the real bandwidth limitation is specifically horizontal
// (the direction the tape head reads the signal), never vertical.

in vec2 v_texCoord;
uniform sampler2D u_source;

uniform float u_intensity;       // 0.0 = no effect, 1.0 = fully blurred-chroma result
uniform float u_spread;          // how many texels wide the horizontal chroma blur reaches
uniform float u_directionBias;   // -1.0 = bleed fully leftward, 0.0 = symmetric, 1.0 = fully rightward
uniform vec2 u_texelSize;        // 1.0 / (video width, height) — same role as glow/phosphor's

out vec4 fragColour;

// Same perceptual-brightness weights used throughout (chromatic-aberration,
// glow) — the one quantity this shader treats as "the part that must stay
// sharp."
float luma(vec3 colour) {
    return dot(colour, vec3(0.299, 0.587, 0.114));
}

void main() {
    vec4 sharp = texture(u_source, v_texCoord);

    // Fixed 9-tap horizontal-only kernel (offsets -4..4), triangular
    // falloff — same "fixed small kernel approximating a wider blur"
    // shape as glow.frag's 3x3, just collapsed to one dimension since
    // colour bleeding has no vertical component.
    float offsets[9] = float[](-4.0, -3.0, -2.0, -1.0, 0.0, 1.0, 2.0, 3.0, 4.0);
    float baseWeights[9] = float[](1.0, 2.0, 3.0, 4.0, 5.0, 4.0, 3.0, 2.0, 1.0);

    // Real tape bleed isn't symmetric left/right — which direction it
    // leans depends on the read/write direction of the signal on tape.
    // u_directionBias reweights the kernel rather than shifting its
    // sample positions: negative-offset taps get scaled by leftWeight,
    // positive-offset taps by rightWeight, and the centre tap (offset
    // == 0, the sharpest, most-trusted sample) is left untouched by the
    // bias entirely.
    float rightWeight = clamp(1.0 + u_directionBias, 0.0, 2.0);
    float leftWeight = clamp(1.0 - u_directionBias, 0.0, 2.0);

    vec3 blurredSum = vec3(0.0);
    float weightSum = 0.0;

    for (int i = 0; i < 9; i++) {
        float offset = offsets[i];
        float weight = baseWeights[i];

        if (offset < 0.0) weight *= leftWeight;
        else if (offset > 0.0) weight *= rightWeight;
        // offset == 0.0: weight unchanged by bias.

        vec2 sampleCoord = v_texCoord + vec2(offset * u_texelSize.x * u_spread, 0.0);
        blurredSum += texture(u_source, sampleCoord).rgb * weight;
        weightSum += weight;
    }

    // weightSum can't legitimately reach 0.0 here — leftWeight/rightWeight
    // are clamped to >= 0.0, but the centre tap's weight (5.0) is never
    // scaled by either, so it always contributes. max() is defensive
    // insurance, not a case that should actually trigger.
    vec3 blurredColour = blurredSum / max(weightSum, 0.001);

    // The actual "keep luma sharp, let chroma smear" trick: rescale the
    // BLURRED sample so its own luma matches the SHARP sample's luma —
    // same renormalise-by-local-energy shape as phosphor.frag's
    // u_compensation, applied here to preserve brightness detail while
    // letting the blurred version's colour ratios (its hue/saturation)
    // carry through untouched.
    float lumaSharp = luma(sharp.rgb);
    float lumaBlurred = luma(blurredColour);
    vec3 rescaled = blurredColour * (lumaSharp / max(lumaBlurred, 0.001));

    vec3 result = mix(sharp.rgb, rescaled, u_intensity);

    fragColour = vec4(result, sharp.a);
}