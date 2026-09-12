#version 300 es
precision mediump float;

// Palimpsest — glow (BLUEPRINT.md §4, ROADMAP.md Phase 2.2).
//
// The first neighbourhood-sampling effect in Palimpsest: every earlier
// effect reads exactly ONE texel (either at v_texCoord itself, or at a
// single redirected coordinate, as curvature.frag does) and only ever
// asks "what colour is here?". Glow asks a different question: "what do
// the texels AROUND here look like?" — simulating the way a real CRT's
// phosphor coating physically scatters light sideways into neighbouring
// screen area. That's why this shader samples u_source nine times, not
// once.
//
// This is Option A from the glow planning discussion: a fixed, small
// 3x3 kernel approximating a Gaussian blur, weighted toward the centre —
// NOT a proper separable Gaussian blur (that needs multiple passes and
// is future work, tracked as Option B). Because the sample count here is
// fixed at 9, pushing u_radius very high will start looking blocky
// rather than smoothly wider — the kernel simply doesn't have enough
// samples to stay smooth once they're spread far apart. That ceiling is
// expected, not a bug.

in vec2 v_texCoord;
uniform sampler2D u_source;

uniform float u_intensity;   // 0.0 = no effect, higher = stronger glow contribution
uniform float u_threshold;   // brightness (luma) below which nothing glows
uniform float u_radius;      // multiplies the kernel's fixed offsets — spreads the glow wider
uniform vec2 u_texelSize;    // 1.0 / (video width, height) in UV units — set from video metadata, not a slider

out vec4 fragColour;

// Perceptual brightness — same luma weights chromatic-aberration.frag
// already established, reused here for consistency across the codebase.
float luma(vec3 colour) {
    return dot(colour, vec3(0.299, 0.587, 0.114));
}

void main() {
    vec4 base = texture(u_source, v_texCoord);

    // The 3x3 kernel: offsets in texel units, weights approximating a
    // Gaussian falloff (centre heaviest, corners lightest). 16 is the
    // sum of all nine weights (4 + 2*4 + 1*4), used to normalise the
    // result back down to a sensible 0..1-ish range regardless of how
    // many samples contributed.
    vec2 offsets[9] = vec2[](
        vec2(-1.0,  1.0), vec2(0.0,  1.0), vec2(1.0,  1.0),
        vec2(-1.0,  0.0), vec2(0.0,  0.0), vec2(1.0,  0.0),
        vec2(-1.0, -1.0), vec2(0.0, -1.0), vec2(1.0, -1.0)
    );
    float weights[9] = float[](
        1.0, 2.0, 1.0,
        2.0, 4.0, 2.0,
        1.0, 2.0, 1.0
    );

    vec3 glowSum = vec3(0.0);

    for (int i = 0; i < 9; i++) {
        vec2 sampleCoord = v_texCoord + offsets[i] * u_texelSize * u_radius;
        vec3 sampleColour = texture(u_source, sampleCoord).rgb;

        // Only brightness ABOVE u_threshold contributes — this is what
        // makes it a "glow" (bright highlights bleeding outward) rather
        // than a uniform softening of the whole image. Dividing by
        // (1.0 - u_threshold) rescales the excess back to a full 0..1
        // range regardless of where the threshold is set, so u_intensity
        // behaves consistently across different threshold values.
        float excess = max(luma(sampleColour) - u_threshold, 0.0) / max(1.0 - u_threshold, 0.001);

        glowSum += sampleColour * excess * weights[i];
    }

    glowSum /= 16.0;

    // Additive blend, then clamp — light accumulating on top of the base
    // image the way real phosphor bloom physically adds light, rather
    // than a screen-blend's more "designed" look (which chromatic
    // aberration uses deliberately, for a different reason).
    vec3 result = min(base.rgb + glowSum * u_intensity, 1.0);

    fragColour = vec4(result, base.a);
}