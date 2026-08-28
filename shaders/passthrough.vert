#version 300 es

// Palimpsest — pass-through vertex shader
//
// Positions a full-canvas quad and passes texture coordinates through,
// unchanged, into the fragment shader. This file is shared by EVERY
// effect in the pipeline (see js/core/pipeline.js: createEffectProgram),
// not just this pass-through one — virtually all of Palimpsest's actual
// creative work happens in fragment shaders (shaders/*.frag), so this
// file should rarely need to change.
//
// Locations are pinned explicitly (location = 0 / 1) rather than left for
// the compiler to assign. This matters because pipeline.js reuses ONE
// vertex-attribute setup (one VAO) across every effect program — if two
// programs assigned "a_position" to different location numbers, the same
// VAO could feed the wrong data into the wrong attribute when switching
// programs mid-frame. Pinning locations here removes that failure mode
// for every effect that reuses this file.

layout(location = 0) in vec2 a_position; // clip-space quad corners: (-1,-1) to (1,1)
layout(location = 1) in vec2 a_texCoord; // matching UV corners: (0,0) to (1,1)

out vec2 v_texCoord; // interpolated per-pixel in the fragment shader

void main() {
    v_texCoord = a_texCoord;
    gl_Position = vec4(a_position, 0.0, 1.0);
}
