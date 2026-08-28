#version 300 es
precision mediump float;

// Palimpsest — pass-through fragment shader
//
// Used for: (a) the final "blit to canvas" step after the effect chain,
// and (b) as the reference template every real effect will follow.
//
// Convention for ALL Palimpsest effect shaders (see BLUEPRINT.md §19 on
// bounded tasks — this is the contract new effects must honour):
//   - the previous stage's output always arrives as `uniform sampler2D u_source`
//   - the shader writes exactly one `vec4` to `fragColour`
// pipeline.js's runPass() binds u_source automatically for every pass,
// so an effect author only ever needs to write the sampling/maths below.

in vec2 v_texCoord;
uniform sampler2D u_source;

out vec4 fragColour;

void main() {
    fragColour = texture(u_source, v_texCoord);
}
