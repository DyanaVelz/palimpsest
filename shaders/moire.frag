#version 300 es
precision mediump float;

// Palimpsest — moiré (BLUEPRINT.md §4, ROADMAP.md Phase 2.2).
//
// Deliberate version of the interference pattern noticed emerging from
// curvature+scanlines (ARCHITECTURE.md §9, DEVLOG 2026-09-02). Same
// recolour category as scanlines/vignette/phosphor — one sample at
// v_texCoord, per-channel multiplier — but the periodic wave's frequency
// is no longer constant: it's modulated by distance from centre, and
// nudged slightly differently per RGB channel.
//
// Sanity check: at u_radialModulation = 0 and u_channelOffset = 0, this
// degrades exactly to scanlines.frag's formula (constant frequency,
// identical for all three channels) — confirming the "two frequencies
// beating" mechanism is genuinely off, not just very small.

in vec2 v_texCoord;
uniform sampler2D u_source;

uniform float u_intensity;         // 0.0 = no effect, 1.0 = bands fully black
uniform float u_frequency;         // base line frequency, same role as scanlines' u_frequency
uniform float u_radialModulation;  // how much frequency increases per unit distance from centre
uniform float u_channelOffset;     // per-channel frequency nudge (R -offset, G +0, B +offset)
uniform float u_aspect;            // canvas.width / canvas.height — same role as vignette/curvature

out vec4 fragColour;

// Identical shape to scanlines.frag's band(): squared sin() folds -1..1
// into a repeating 0..1..0..1 pattern.
float band(float y, float frequency) {
    float wave = sin(y * frequency * 3.14159265);
    return wave * wave;
}

void main() {
    vec4 colour = texture(u_source, v_texCoord);

    // Aspect-corrected distance from centre — identical maths to
    // vignette.frag/curvature.frag, needed because "radial" is only
    // meaningful in real physical distance, not raw UV space.
    vec2 centred = v_texCoord - vec2(0.5);
    centred.x *= u_aspect;
    float dist = length(centred);

    // The core idea: frequency isn't one fixed number, it's a function
    // of position. Further from centre -> higher local frequency.
    float localFrequency = u_frequency + u_radialModulation * dist;

    // Each channel gets its own frequency, offset slightly from the
    // other two. Because the three bands drift in and out of phase with
    // each other across the frame, edges pick up faint colour fringing.
    float bandR = band(v_texCoord.y, localFrequency - u_channelOffset);
    float bandG = band(v_texCoord.y, localFrequency);
    float bandB = band(v_texCoord.y, localFrequency + u_channelOffset);

    // Same "true no-op at intensity == 0" mix() pattern as scanlines.
    vec3 darken = mix(vec3(1.0), vec3(bandR, bandG, bandB), u_intensity);

    fragColour = vec4(colour.rgb * darken, colour.a);
}