#version 300 es
precision mediump float;

// Palimpsest — vignette (BLUEPRINT.md §4, ROADMAP.md Phase 2.2).
// Darkens the frame with distance from centre, simulating a CRT's
// brightest-on-axis phosphor falloff. Stateless — pure function of the
// current frame, same category as scanlines.

in vec2 v_texCoord;
uniform sampler2D u_source;

uniform float u_intensity;  // 0.0 = no effect, 1.0 = corners go fully black
uniform float u_radius;     // distance from centre where the vignette starts appearing
uniform float u_softness;   // how gradual the transition from untouched -> fully vignetted is
uniform float u_aspect;     // canvas.width / canvas.height — corrects UV space's aspect distortion

out vec4 fragColour;

void main() {
    vec4 colour = texture(u_source, v_texCoord);

    // v_texCoord is normalised 0..1 on BOTH axes regardless of the video's
    // real aspect ratio, so a naive distance() here would draw an ellipse,
    // not a circle, on any non-square frame. Rescaling x by u_aspect before
    // measuring distance puts both axes back into a common physical scale,
    // the same way pixel aspect ratio corrections work in any raster
    // graphics context.
    vec2 centred = v_texCoord - vec2(0.5);
    centred.x *= u_aspect;
    float dist = length(centred);

    // smoothstep(u_radius, u_radius + u_softness, dist) is 0.0 for any
    // dist at or below u_radius (fully unaffected), rises smoothly across
    // the softness band, and reaches 1.0 (fully vignetted) once dist
    // clears u_radius + u_softness. This is exactly the "controlled fade
    // between two thresholds" tool scanlines built by hand with mix().
    float vignetteAmount = smoothstep(u_radius, u_radius + u_softness, dist);

    // Same "true no-op at intensity == 0" pattern as scanlines' darken mix.
    float darken = 1.0 - vignetteAmount * u_intensity;

    fragColour = vec4(colour.rgb * darken, colour.a);
}
