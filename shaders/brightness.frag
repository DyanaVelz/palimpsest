#version 300 es
precision mediump float;

// Palimpsest — brightness (BLUEPRINT.md §3.A).
// u_brightness: 1.0 = unchanged, <1 darkens, >1 brightens.

in vec2 v_texCoord;
uniform sampler2D u_source;
uniform float u_brightness;

out vec4 fragColour;

void main() {
    vec4 colour = texture(u_source, v_texCoord);
    fragColour = vec4(colour.rgb * u_brightness, colour.a);
}
