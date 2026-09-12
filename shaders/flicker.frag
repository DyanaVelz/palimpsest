#version 300 es
precision mediump float;

// Palimpsest — flicker (BLUEPRINT.md §4, ROADMAP.md Phase 2.2).
//
// The first STATEFUL effect in Palimpsest: every earlier effect is a
// pure function of the current frame alone and produces identical
// output given identical input, forever. Flicker deliberately breaks
// that — it needs to look different frame to frame with nothing about
// the video or sliders changing, which is why it needs u_time, a
// uniform no earlier effect required. See pipeline.js for how u_time is
// bound automatically, the same way u_source already is.
//
// Same category as brightness.frag: one sample at v_texCoord, one
// scalar multiplier — the only difference is that scalar is now a
// function of time instead of a fixed slider value.

in vec2 v_texCoord;
uniform sampler2D u_source;
uniform float u_time;

uniform float u_intensity;   // 0.0 = no effect, 1.0 = darkest dip goes to full black
uniform float u_speed;       // cycles per second of the periodic wobble
uniform float u_randomness;  // 0.0 = pure sine wobble, 1.0 = mostly irregular jitter

out vec4 fragColour;

// GLSL has no built-in random(). Standard trick: run a changing value
// through sin(), multiply by a large "ugly" constant, keep only the
// fractional part. Still a pure function of x (same input -> same
// output) — the appearance of randomness comes from how chaotic that
// mapping is, not from any genuine unpredictability.
float pseudoRandom(float x) {
    return fract(sin(x * 12.9898) * 43758.5453);
}

void main() {
    vec4 base = texture(u_source, v_texCoord);

    // Periodic component — smooth brightness wobble, same sin()-wave
    // shape scanlines/moiré already use, driving overall luminance over
    // time instead of a spatial band. Rescaled to 0..1.
    float periodic = sin(u_time * u_speed * 6.28318530718) * 0.5 + 0.5;

    // Irregular component — steps to a new pseudo-random value rather
    // than varying continuously, since smooth jitter would just read as
    // a second sine wave, not noise. floor() gives it a discrete,
    // jittery update rate, independent of the real frame rate.
    float jitterStep = floor(u_time * u_speed * 10.0);
    float irregular = pseudoRandom(jitterStep);

    // Blend the two, then scale by u_intensity — true no-op at
    // intensity == 0 regardless of time or randomness, same pattern as
    // scanlines/vignette's darken mix.
    float wobble = mix(periodic, irregular, u_randomness);
    float brightnessMultiplier = 1.0 - wobble * u_intensity;

    fragColour = vec4(base.rgb * brightnessMultiplier, base.a);
}