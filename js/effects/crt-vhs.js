async function fetchShaderSource(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load shader "${url}" (HTTP ${response.status}).`);
  }
  return response.text();
}

export async function createScanlinesEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/scanlines.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'scanlines',
    enabled: false,
    program,
    uniforms: {
      u_intensity: 0.4,
      u_frequency: 240.0,
    },
    defaults: {
      u_intensity: 0.4,
      u_frequency: 240.0,
    },
  };
}

export async function createVignetteEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/vignette.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'vignette',
    enabled: false,
    program,
    uniforms: {
      u_intensity: 0.5,
      u_radius: 0.3,
      u_softness: 0.5,
      u_aspect: 1.0,
    },
    defaults: {
      u_intensity: 0.5,
      u_radius: 0.3,
      u_softness: 0.5,
      u_aspect: 1.0,
    },
  };
}

export async function createCurvatureEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/curvature.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'curvature',
    enabled: false,
    program,
    uniforms: {
      u_intensity: 0.15,
      u_aspect: 1.0,
    },
    defaults: {
      u_intensity: 0.15,
      u_aspect: 1.0,
    },
  };
}

export async function createGlowEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/glow.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'glow',
    enabled: false,
    program,
    uniforms: {
      u_intensity: 0.6,
      u_threshold: 0.6,
      u_radius: 1.5,
      u_texelSize: [1.0, 1.0],
    },
    defaults: {
      u_intensity: 0.6,
      u_threshold: 0.6,
      u_radius: 1.5,
      u_texelSize: [1.0, 1.0],
    },
  };
}

export async function createPhosphorEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/phosphor.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'phosphor',
    enabled: false,
    program,
    uniforms: {
      u_intensity: 0.5,
      u_pitch: 9.0,
      u_compensation: 0.0,
      u_texelSize: [1.0, 1.0],
    },
    defaults: {
      u_intensity: 0.5,
      u_pitch: 9.0,
      u_compensation: 0.0,
      u_texelSize: [1.0, 1.0],
    },
  };
}

export async function createMoireEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/moire.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'moire',
    enabled: false,
    program,
    uniforms: {
      u_intensity: 0.4,
      u_frequency: 240.0,
      u_radialModulation: 300.0,
      u_channelOffset: 15.0,
      u_aspect: 1.0,
    },
    defaults: {
      u_intensity: 0.4,
      u_frequency: 240.0,
      u_radialModulation: 300.0,
      u_channelOffset: 15.0,
      u_aspect: 1.0,
    },
  };
}

export async function createFlickerEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/flicker.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'flicker',
    enabled: false,
    program,
    uniforms: {
      u_intensity: 0.3,
      u_speed: 8.0,
      u_randomness: 0.4,
    },
    defaults: {
      u_intensity: 0.3,
      u_speed: 8.0,
      u_randomness: 0.4,
    },
  };
}

export async function createVhsScanlinesEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/vhs-scanlines.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'vhsScanlines',
    enabled: false,
    program,
    uniforms: {
      u_intensity: 0.5,
      u_frequency: 30.0,
      u_softness: 0.4,
      u_lineIrregularity: 0.3,
    },
    defaults: {
      u_intensity: 0.5,
      u_frequency: 30.0,
      u_softness: 0.4,
      u_lineIrregularity: 0.3,
    },
  };
}

export async function createHorizontalDisplacementEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/horizontal-displacement.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'horizontalDisplacement',
    enabled: false,
    program,
    uniforms: {
      u_intensity: 0.05,
      u_bandDensity: 60.0,
      u_probability: 0.15,
    },
    defaults: {
      u_intensity: 0.05,
      u_bandDensity: 60.0,
      u_probability: 0.15,
    },
  };
}

export async function createColourBleedingEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/colour-bleeding.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'colourBleeding',
    enabled: false,
    program,
    uniforms: {
      u_intensity: 0.5,
      u_spread: 3.0,
      u_directionBias: 0.3,
      u_texelSize: [1.0, 1.0],
    },
    defaults: {
      u_intensity: 0.5,
      u_spread: 3.0,
      u_directionBias: 0.3,
      u_texelSize: [1.0, 1.0],
    },
  };
}

export async function createTapeNoiseEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/tape-noise.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'tapeNoise',
    enabled: false,
    program,
    uniforms: {
      u_intensity: 0.4,
      u_grainSize: 1.5,
      u_monochrome: 0.85,
      u_texelSize: [1.0, 1.0],
    },
    defaults: {
      u_intensity: 0.4,
      u_grainSize: 1.5,
      u_monochrome: 0.85,
      u_texelSize: [1.0, 1.0],
    },
  };
}

export async function createBlurEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/blur.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'blur',
    enabled: false,
    program,
    uniforms: {
      u_intensity: 0.4,
      u_radius: 1.5,
      u_horizontalBias: 0.5,
      u_texelSize: [1.0, 1.0],
    },
    defaults: {
      u_intensity: 0.4,
      u_radius: 1.5,
      u_horizontalBias: 0.5,
      u_texelSize: [1.0, 1.0],
    },
  };
}

export async function createTrackingNoiseEffect(pipeline) {
  const fragmentSource = await fetchShaderSource('shaders/tracking-noise.frag');
  const program = pipeline.createEffectProgram(fragmentSource);

  return {
    id: 'trackingNoise',
    enabled: false,
    program,
    uniforms: {
      u_intensity: 0.6,
      u_edge: 0.0,
      u_bandPosition: 0.08,
      u_bandHeight: 0.03,
      u_softness: 0.05,
      u_wobbleAmount: 0.02,
      u_wobbleSpeed: 0.5,
      u_refreshRate: 6.0,
      u_texelSize: [1.0, 1.0],
    },
    defaults: {
      u_intensity: 0.6,
      u_edge: 0.0,
      u_bandPosition: 0.08,
      u_bandHeight: 0.03,
      u_softness: 0.05,
      u_wobbleAmount: 0.02,
      u_wobbleSpeed: 0.5,
      u_refreshRate: 6.0,
      u_texelSize: [1.0, 1.0],
    },
  };
}