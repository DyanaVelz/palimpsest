#version 300 es
precision mediump float;

// Palimpsest — blur (BLUEPRINT.md §4, ROADMAP.md Phase 2.3).
//
// General VHS softness: limited luma bandwidth plus generation loss
// (tape-of-a-tape copying) means even BRIGHTNESS detail — not just
// colour, unlike colour-bleeding.frag — is less sharp than the original
// signal. Distinct from colour-bleeding.frag (which deliberately keeps
// luma sharp and only smears chroma) and from glow.frag (which only
// blooms pixels ABOVE a brightness threshold outward) — this softens
// indiscriminately, dark and light alike, no threshold gating.
//
// Neighbourhood-sampling category, same family as glow.frag and
// colour-bleeding.frag: a small fixed kernel of texel reads blended
// together. Unlike colour-bleeding's kernel (locked to a single
// horizontal line), this is a genuine 2D grid — u_horizontalBias lets it
// LEAN horizontal (matching VHS's real, worse horizontal resolution)
// without being locked to one axis the way colour bleeding is.
//
// Stateless — a fixed characteristic of the tape format, not
// time-varying.

in vec2 v_texCoord;
uniform sampler2D u_source;

uniform float u_intensity;        // 0.0 = untouched, 1.0 = fully blurred result
uniform float u_radius;           // kernel spread, in source pixels
uniform float u_horizontalBias;   // 0.0 = even blur, 1.0 = reaches further horizontally than vertically
uniform vec2 u_texelSize;         // 1.0 / (video width, height) — same role as glow/phosphor/colour-bleeding/tape-noise

out vec4 fragColour;

void main() {
    vec4 sharp = texture(u_source, v_texCoord);

    // Same 3x3-shape fixed kernel glow.frag established (centre
    // heaviest, corners lightest, approximating a Gaussian falloff) —
    // reused here as a genuine blur rather than a threshold-gated bloom.
    // 16.0 (sum of all nine weights) normalises the result the same way
    // glow.frag's does.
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

    // u_horizontalBias stretches the kernel's x-offsets further than its
    // y-offsets — at 0.0 the kernel samples a symmetric square; at 1.0
    // the horizontal reach is doubled relative to vertical, matching
    // VHS's specifically worse horizontal resolution without hard-locking
    // the blur to one axis the way colour-bleeding.frag's kernel is.
    vec2 axisScale = vec2(1.0 + u_horizontalBias, 1.0);

    vec3 blurSum = vec3(0.0);

    for (int i = 0; i < 9; i++) {
        vec2 sampleCoord = v_texCoord + offsets[i] * axisScale * u_texelSize * u_radius;
        blurSum += texture(u_source, sampleCoord).rgb * weights[i];
    }

    blurSum /= 16.0;

    vec3 result = mix(sharp.rgb, blurSum, u_intensity);

    fragColour = vec4(result, sharp.a);
}