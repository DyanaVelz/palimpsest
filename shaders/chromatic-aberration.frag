#version 300 es
precision mediump float;

// Palimpsest — chromatic aberration (BLUEPRINT.md §3.A, "Classic" preset:
// red ↔ cyan). MVP parameter set: intensity + angle only. Radius, edge
// sensitivity, and custom channel colours from the full spec are real
// follow-up work, deliberately not implemented here.
//
// u_intensity: UV-space offset magnitude. Texture coordinates run 0–1
// across the whole frame, so small values go a long way — 0.01 is
// already a 1% shift of the frame's width.
// u_angle: radians. Red samples along +angle, blue along -angle, green
// stays put — the unshifted channel is what anchors the effect and
// keeps mid-tones from drifting as intensity increases.

in vec2 v_texCoord;
uniform sampler2D u_source;
uniform float u_intensity;
uniform float u_angle;

out vec4 fragColour;

void main() {
    vec2 offset = vec2(cos(u_angle), sin(u_angle)) * u_intensity;

    float red   = texture(u_source, v_texCoord + offset).r;
    float green = texture(u_source, v_texCoord).g;
    float blue  = texture(u_source, v_texCoord - offset).b;
    float alpha = texture(u_source, v_texCoord).a;

    fragColour = vec4(red, green, blue, alpha);
}
