#version 300 es

layout(location = 0) in vec2 a_position; // clip-space quad corners: (-1,-1) to (1,1)
layout(location = 1) in vec2 a_texCoord; // matching UV corners: (0,0) to (1,1)

out vec2 v_texCoord; // interpolated per-pixel in the fragment shader

void main() {
    v_texCoord = a_texCoord;
    gl_Position = vec4(a_position, 0.0, 1.0);
}
