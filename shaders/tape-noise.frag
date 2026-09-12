#version 300 es
precision mediump float;

// Palimpsest — tape noise (BLUEPRINT.md §4, ROADMAP.md Phase 2.3).
//
// Random brightness grain from oxide/magnetic-medium imperfections —
// distinct from TV static (RF noise with no real signal underneath) and
// from colour-bleeding.frag (a directional CHROMA smear, not random
// per-pixel variation). Tape noise is predominantly a LUMA fluctuation;
// u_monochrome controls how much, if any, colour noise rides alongside it.
//
// Recolour category, same as scanlines/vignette/phosphor/moiré — one
// sample at v_texCoord, one per-pixel adjustment, no neighbourhood
// reads. STATELESS deliberately: grain here is fixed per pixel-block
// position, identical on every frame, the same "dirty tape stock"
// texture printed onto the whole clip rather than crawling/flickering
// noise. A future STATEFUL version (grain that changes every frame,
// closer to real tape's live crawl) is explicitly scoped as a later,
// separate addition — same split already used for horizontal
// displacement vs. tracking noise.

in vec2 v_texCoord;
uniform sampler2D u_source;

uniform float u_intensity;    // 0.0 = clean, 1.0 = strong grain
uniform float u_grainSize;    // physical size of one noise granule, in source pixels
uniform float u_monochrome;   // 0.0 = grain nudges colour too, 1.0 = luma-only grain
uniform vec2 u_texelSize;     // 1.0 / (video width, height) — same role as glow/phosphor/colour-bleeding

out vec4 fragColour;

// Same deterministic hash used throughout the codebase (flicker.frag,
// vhs-scanlines.frag, horizontal-displacement.frag).
float pseudoRandom(float x) {
    return fract(sin(x * 12.9898) * 43758.5453);
}

// 2D variant: hashes an (x, y) pair by folding y into x through a second,
// differently-scaled constant before the same 1D hash — same "nudge the
// input to decorrelate" trick horizontal-displacement.frag used to get
// two independent draws from one hash function.
float pseudoRandom2D(vec2 p) {
    return pseudoRandom(p.x * 12.9898 + p.y * 78.233);
}

void main() {
    vec4 base = texture(u_source, v_texCoord);

    // Real pixel coordinate, not 0..1 UV — same reasoning as phosphor's
    // pixelCoord: a grain granule needs to stay a consistent number of
    // source pixels wide regardless of the video's resolution.
    vec2 pixelCoord = v_texCoord / u_texelSize;

    // Snapping to a block BEFORE hashing is what makes this read as
    // grain (many pixels sharing one random value) rather than a fine
    // per-pixel dither pattern — same block-quantisation idea as
    // phosphor's stripe pitch, applied on both axes instead of one.
    vec2 blockCoord = floor(pixelCoord / max(u_grainSize, 1.0));

    // Two independent hashes from the same block: one drives luma grain,
    // one (only used when u_monochrome < 1.0) drives a small independent
    // colour nudge — offsetting the input before hashing again, same
    // decorrelation trick as horizontal-displacement.frag's two draws.
    float lumaNoise = pseudoRandom2D(blockCoord) * 2.0 - 1.0; // -1..1
    float colourNoiseR = pseudoRandom2D(blockCoord + vec2(37.0, 0.0)) * 2.0 - 1.0;
    float colourNoiseG = pseudoRandom2D(blockCoord + vec2(0.0, 59.0)) * 2.0 - 1.0;
    float colourNoiseB = pseudoRandom2D(blockCoord + vec2(37.0, 59.0)) * 2.0 - 1.0;

    // Luma grain applies identically to all three channels (true
    // brightness noise); colour grain, faded in via (1.0 - u_monochrome),
    // nudges each channel slightly differently, which is what makes it
    // read as colour speckling rather than brightness speckling.
    vec3 grain = vec3(lumaNoise) + vec3(colourNoiseR, colourNoiseG, colourNoiseB) * (1.0 - u_monochrome);

    vec3 result = base.rgb + grain * u_intensity * 0.15;

    fragColour = vec4(clamp(result, 0.0, 1.0), base.a);
}