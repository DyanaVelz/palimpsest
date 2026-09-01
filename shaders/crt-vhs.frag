export async function createScanlinesEffect(pipeline) {
    const fragmentSource = await fetch('shaders/scanlines.frag').then(r => r.text());
    const program = pipeline.createEffectProgram(fragmentSource);

    const defaults = {
        u_intensity: 0.5,
        u_lineDensity: 200.0,
    };

    return {
        id: 'scanlines',
        enabled: false,
        program,
        uniforms: { ...defaults },
        defaults: { ...defaults },
    };
}