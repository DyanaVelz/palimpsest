
async function fetchShaderSource(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load shader "${url}" (HTTP ${response.status}).`);
  }
  return response.text();
}

export async function createBrightnessEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/brightness.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'brightness',
    enabled: false,
    program,
    uniforms: { u_brightness: 1.0 },
    defaults: { u_brightness: 1.0 },
  };
}

export async function createChromaticAberrationEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/chromatic-aberration.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'chromaticAberration',
    enabled: false,
    program,
    uniforms: { u_intensity: 0.01, u_angle: 0 }, // u_angle in radians — see main.js for the degrees<->radians boundary
    defaults: { u_intensity: 0.01, u_angle: 0 },
  };
}
