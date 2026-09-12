#version 300 es
precision mediump float;

// Palimpsest — curvature (BLUEPRINT.md §4, ROADMAP.md Phase 2.2).
// Barrel-distorts the frame to simulate a CRT's convex glass front:
// points near the centre stay almost where they are, points near the
// edges get pushed further outward, non-uniformly. Stateless — pure
// function of the current frame, same category as scanlines/vignette.
//
// u_intensity: 0.0 = perfectly flat (no-op), higher = more pronounced bulge.
// u_aspect: canvas.width / canvas.height — same aspect-correction role as
// vignette.frag's u_aspect (see that file's comments for why UV space
// needs it at all).

in vec2 v_texCoord;
uniform sampler2D u_source;

uniform float u_intensity;
uniform float u_aspect;

out vec4 fragColour;

void main() {
    // Re-centre to (-0.5..0.5) range, aspect-correct the x axis the same
    // way vignette does, so "distance from centre" means real physical
    // distance, not distorted UV-space distance.
    vec2 centred = v_texCoord - vec2(0.5);
    centred.x *= u_aspect;

    float dist = length(centred);

    // The actual barrel push: each point moves outward by an amount
    // proportional to u_intensity * dist^2. Squaring dist is what makes
    // this non-uniform — near the centre (dist small) dist*dist is
    // tinier still, so those points barely move, while points already
    // far from centre get pushed disproportionately further. A uniform
    // push (no dist term at all) would just be a uniform scale/zoom, not
    // a curve.
    vec2 distorted = centred * (1.0 + u_intensity * dist * dist);

    // Undo the aspect correction and re-centre offset before sampling,
    // so we're back in the source texture's real 0..1 UV space.
    distorted.x /= u_aspect;
    vec2 sampleCoord = distorted + vec2(0.5);

    // Outside the original frame after distortion → physical black
    // bezel, not a smeared CLAMP_TO_EDGE stretch. Checked on both axes
    // before sampling at all.
    if (sampleCoord.x < 0.0 || sampleCoord.x > 1.0 ||
        sampleCoord.y < 0.0 || sampleCoord.y > 1.0) {
        fragColour = vec4(0.0, 0.0, 0.0, 1.0);
        return;
    }

    fragColour = texture(u_source, sampleCoord);
}