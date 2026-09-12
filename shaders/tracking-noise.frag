#version 300 es
precision mediump float;

// Palimpsest — tracking noise (BLUEPRINT.md §4, ROADMAP.md Phase 2.3).
//
// The first STATEFUL VHS effect: simulates a mistracked VCR head reading
// slightly off the tape's recorded path, producing a band of static near
// one edge of the frame that drifts and periodically refreshes — unlike
// tape-noise.frag's deliberately fixed, whole-frame grain (a property of
// the tape stock itself), this is a property of the PLAYBACK, genuinely
// unstable over time. Reuses tape-noise.frag's block-quantised grain
// mechanism almost exactly (same recolour category, same u_texelSize
// pattern) — the only new idea is that the band's position wobbles via
// u_time (same periodic-component formula flicker.frag established) and
// the noise pattern itself steps to a new generation every so often,
// rather than being frozen for the effect's whole lifetime.

in vec2 v_texCoord;
uniform sampler2D u_source;
uniform float u_time;

uniform float u_intensity;     // 0.0 = no effect, 1.0 = band fully replaced by noise
uniform float u_edge;          // 0.0 = band anchored to top edge, 1.0 = bottom edge
uniform float u_bandPosition;  // distance of band centre from that edge, 0..1 of frame height
uniform float u_bandHeight;    // half-width of the band, same 0..1 units
uniform float u_softness;      // edge softness of the band — same role as vhs-scanlines' u_softness
uniform float u_wobbleAmount;  // how far the band drifts vertically, 0..1 units
uniform float u_wobbleSpeed;   // cycles per second of that drift
uniform float u_refreshRate;   // how many times per second the noise pattern changes (stepped)
uniform vec2 u_texelSize;      // 1.0 / (video width, height) — same role as tape-noise's

out vec4 fragColour;

// Same deterministic hash used throughout the codebase.
float pseudoRandom(float x) {
    return fract(sin(x * 12.9898) * 43758.5453);
}

float pseudoRandom2D(vec2 p) {
    return pseudoRandom(p.x * 12.9898 + p.y * 78.233);
}

void main() {
    vec4 base = texture(u_source, v_texCoord);

    // Which edge we're measuring from: u_edge == 0.0 keeps u_bandPosition
    // as-is (distance down from the top); u_edge == 1.0 flips it to a
    // distance up from the bottom. One mix() avoids an explicit branch.
    float edgeAnchoredPosition = mix(u_bandPosition, 1.0 - u_bandPosition, u_edge);

    // Periodic vertical drift — literally flicker.frag's periodic
    // component formula, repurposed here to drive a POSITION instead of
    // a brightness multiplier.
    float wobble = sin(u_time * u_wobbleSpeed * 6.28318530718) * u_wobbleAmount;
    float bandCentre = edgeAnchoredPosition + wobble;

    // Same smoothstep-against-distance shape vhs-scanlines.frag's line
    // mask uses: 1.0 right at the band centre, fading to 0.0 over
    // u_softness distance, gated by u_bandHeight as the half-width.
    float distFromBand = abs(v_texCoord.y - bandCentre);
    float bandMask = 1.0 - smoothstep(u_bandHeight, u_bandHeight + max(u_softness, 0.001), distFromBand);

    // Real pixel coordinate, not 0..1 UV — same reasoning as tape-noise's
    // pixelCoord: grain needs to stay a consistent physical size
    // regardless of video resolution. Block size is fixed (not
    // user-tunable) here — tracking noise's character comes from its
    // instability over time, not its granule size; that's tape-noise's job.
    vec2 pixelCoord = v_texCoord / u_texelSize;
    vec2 blockCoord = floor(pixelCoord / 2.0);

    // The stateful part: which "generation" of noise we're currently
    // showing, stepped rather than continuous — same floor(time * rate)
    // shape as flicker.frag's irregular jitter component. Frozen between
    // steps, jumping to an unrelated-looking pattern at each new step.
    float refreshStep = floor(u_time * u_refreshRate);

    // Nudge the block coordinate by the refresh step before hashing —
    // same decorrelation-by-nudging trick used throughout (horizontal-
    // displacement.frag, tape-noise.frag) — so each new generation looks
    // like a genuinely different noise pattern, not the same one shifted.
    vec2 hashCoord = blockCoord + vec2(refreshStep * 13.0, refreshStep * 7.0);

    float noiseLuma = pseudoRandom2D(hashCoord);
    vec3 noiseColour = vec3(noiseLuma);

    vec3 result = mix(base.rgb, noiseColour, bandMask * u_intensity);

    fragColour = vec4(result, base.a);
}