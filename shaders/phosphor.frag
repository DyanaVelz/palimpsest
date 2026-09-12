#version 300 es
precision mediump float;

// Palimpsest — phosphor simulation (BLUEPRINT.md §4, ROADMAP.md Phase 2.2).
//
// Simulates a CRT's RGB phosphor triads: physically, the screen is coated
// in repeating stripes of red-only, green-only, and blue-only phosphor,
// and what you perceive as full colour is your eye optically blending
// three adjacent single-coloured light sources. This is a RECOLOUR
// effect, same category as scanlines/vignette — one sample at
// v_texCoord, then a positionally-varying multiplier on that sample's
// R/G/B channels. No neighbourhood sampling needed, unlike glow.

in vec2 v_texCoord;
uniform sampler2D u_source;

uniform float u_intensity;     // 0.0 = no effect, 1.0 = fully separated phosphor stripes
uniform float u_pitch;         // width of one full R+G+B triad, in source pixels
uniform float u_compensation;  // 0.0 = honest darkening, 1.0 = brightness fully preserved
uniform vec2 u_texelSize;      // 1.0 / (video width, height) — same role as glow's u_texelSize

out vec4 fragColour;

// Distance from x to a periodic centre point, correctly wrapping around
// pitch — e.g. if centre is near the end of one triad and x is near the
// start of the next, the "real" distance is short, not almost a full
// pitch. Same shape of problem as measuring the shortest arc between two
// angles on a clock face.
float wrappedDistance(float x, float centre, float pitch) {
    float d = abs(x - centre);
    return min(d, pitch - d);
}

// 1.0 at the stripe's centre, softly falling to uLow at its edges —
// smoothstep gives the soft transition (same tool vignette.frag uses),
// rather than a hard cutoff that would alias badly at non-integer pitches.
float stripeMask(float x, float centre, float pitch, float halfWidth, float softness, float uLow) {
    float d = wrappedDistance(x, centre, pitch);
    float core = 1.0 - smoothstep(halfWidth - softness, halfWidth + softness, d);
    return mix(uLow, 1.0, core);
}

void main() {
    vec4 base = texture(u_source, v_texCoord);

    // Real pixel coordinate, not 0..1 UV — a stripe needs to stay a
    // consistent number of source pixels wide regardless of the video's
    // resolution, exactly why glow.frag needed u_texelSize too.
    vec2 pixelCoord = v_texCoord / u_texelSize;

    float third = u_pitch / 3.0;
    float x = mod(pixelCoord.x, u_pitch);

    float halfWidth = third * 0.5;
    float softness = third * 0.15;
    float uLow = 0.08; // real phosphor never goes to literal zero between stripes

    float maskR = stripeMask(x, third * 0.5, u_pitch, halfWidth, softness, uLow);
    float maskG = stripeMask(x, third * 1.5, u_pitch, halfWidth, softness, uLow);
    float maskB = stripeMask(x, third * 2.5, u_pitch, halfWidth, softness, uLow);

    vec3 phosphorColour = base.rgb * vec3(maskR, maskG, maskB);

    // Brightness compensation — see chat explanation below for the
    // reasoning behind this specific formula.
    float energySum = maskR + maskG + maskB;
    float compensationFactor = mix(1.0, 3.0 / max(energySum, 0.001), u_compensation);
    phosphorColour *= compensationFactor;

    vec3 result = mix(base.rgb, phosphorColour, u_intensity);

    fragColour = vec4(result, base.a);
}