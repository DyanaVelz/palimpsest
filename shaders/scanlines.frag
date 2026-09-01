#version 300 es
precision mediump float;

in vec2 v_texCoord;
uniform sampler2D u_source;
uniform float u_intensity;    // 0.0–1.0, how strong the darkening is
uniform float u_lineDensity;  // how many scanline stripes across the frame

out vec4 fragColour;

void main() {
    vec4 colour = texture(u_source, v_texCoord);

    // sin() oscillates -1..1; remap to 0..1 so it's a usable darkening mask
    float scan = sin(v_texCoord.y * u_lineDensity * 3.14159265) * 0.5 + 0.5;

    // at intensity 0: no effect. at intensity 1: fully follows the scan mask.
    float darken = mix(1.0, scan, u_intensity);

    fragColour = vec4(colour.rgb * darken, colour.a);
}