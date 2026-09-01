#version 300 es
precision mediump float;

in vec2 v_texCoord;
uniform sampler2D u_source;

out vec4 fragColour;

void main() {
    fragColour = texture(u_source, v_texCoord);
}
