import { createInitialState } from './core/state.js';
import { Pipeline } from './core/pipeline.js';
import { VideoImporter } from './core/video-import.js';
import { Exporter, downloadBlob } from './core/export.js';
import { createBrightnessEffect, createChromaticAberrationEffect } from './effects/colour.js';
import { createScanlinesEffect, 
  createVignetteEffect, 
  createCurvatureEffect, 
  createGlowEffect, 
  createPhosphorEffect,
  createMoireEffect,
  createFlickerEffect,
  createVhsScanlinesEffect,
  createHorizontalDisplacementEffect,
  createColourBleedingEffect,
  createTapeNoiseEffect,
  createBlurEffect,
  createTrackingNoiseEffect
} from './effects/crt-vhs.js';

const canvas = document.getElementById('preview-canvas');
const previewPanel = document.getElementById('preview-panel');
const videoElement = document.getElementById('source-video');
const fileInput = document.getElementById('file-input');
const playPauseBtn = document.getElementById('play-pause-btn');
const recordBtn = document.getElementById('record-btn');
const zoomOutBtn = document.getElementById('zoom-out-btn');
const zoomResetBtn = document.getElementById('zoom-reset-btn');
const zoomInBtn = document.getElementById('zoom-in-btn');
const focusModeBtn = document.getElementById('focus-mode-btn');
const statusEl = document.getElementById('status');

const brightnessEnabledEl = document.getElementById('brightness-enabled');
const brightnessAmountEl = document.getElementById('brightness-amount');
const brightnessResetBtn = document.getElementById('brightness-reset-btn');
const brightnessGroupEl = document.getElementById('brightness-group');

const aberrationEnabledEl = document.getElementById('aberration-enabled');
const aberrationIntensityEl = document.getElementById('aberration-intensity');
const aberrationAngleEl = document.getElementById('aberration-angle');
const aberrationResetBtn = document.getElementById('aberration-reset-btn');
const aberrationPresetEl = document.getElementById('aberration-preset');
const aberrationColourAEl = document.getElementById('aberration-colourA');
const aberrationColourBEl = document.getElementById('aberration-colourB');
const aberrationGroupEl = document.getElementById('aberration-group');

const scanlinesEnabledEl = document.getElementById('scanlines-enabled');
const scanlinesIntensityEl = document.getElementById('scanlines-intensity');
const scanlinesFrequencyEl = document.getElementById('scanlines-frequency');
const scanlinesResetBtn = document.getElementById('scanlines-reset-btn');
const scanlinesGroupEl = document.getElementById('scanlines-group');

const vignetteEnabledEl = document.getElementById('vignette-enabled');
const vignetteIntensityEl = document.getElementById('vignette-intensity');
const vignetteRadiusEl = document.getElementById('vignette-radius');
const vignetteSoftnessEl = document.getElementById('vignette-softness');
const vignetteResetBtn = document.getElementById('vignette-reset-btn');
const vignetteGroupEl = document.getElementById('vignette-group');

const curvatureEnabledEl = document.getElementById('curvature-enabled');
const curvatureIntensityEl = document.getElementById('curvature-intensity');
const curvatureResetBtn = document.getElementById('curvature-reset-btn');
const curvatureGroupEl = document.getElementById('curvature-group');

const glowEnabledEl = document.getElementById('glow-enabled');
const glowIntensityEl = document.getElementById('glow-intensity');
const glowThresholdEl = document.getElementById('glow-threshold');
const glowRadiusEl = document.getElementById('glow-radius');
const glowResetBtn = document.getElementById('glow-reset-btn');
const glowGroupEl = document.getElementById('glow-group');

const phosphorEnabledEl = document.getElementById('phosphor-enabled');
const phosphorIntensityEl = document.getElementById('phosphor-intensity');
const phosphorPitchEl = document.getElementById('phosphor-pitch');
const phosphorCompensationEl = document.getElementById('phosphor-compensation');
const phosphorResetBtn = document.getElementById('phosphor-reset-btn');
const phosphorGroupEl = document.getElementById('phosphor-group');

const moireEnabledEl = document.getElementById('moire-enabled');
const moireIntensityEl = document.getElementById('moire-intensity');
const moireFrequencyEl = document.getElementById('moire-frequency');
const moireRadialEl = document.getElementById('moire-radial');
const moireOffsetEl = document.getElementById('moire-offset');
const moireResetBtn = document.getElementById('moire-reset-btn');
const moireGroupEl = document.getElementById('moire-group');

const flickerEnabledEl = document.getElementById('flicker-enabled');
const flickerIntensityEl = document.getElementById('flicker-intensity');
const flickerSpeedEl = document.getElementById('flicker-speed');
const flickerRandomnessEl = document.getElementById('flicker-randomness');
const flickerResetBtn = document.getElementById('flicker-reset-btn');
const flickerGroupEl = document.getElementById('flicker-group');

const vhsScanlinesEnabledEl = document.getElementById('vhs-scanlines-enabled');
const vhsScanlinesIntensityEl = document.getElementById('vhs-scanlines-intensity');
const vhsScanlinesFrequencyEl = document.getElementById('vhs-scanlines-frequency');
const vhsScanlinesSoftnessEl = document.getElementById('vhs-scanlines-softness');
const vhsScanlinesIrregularityEl = document.getElementById('vhs-scanlines-irregularity');
const vhsScanlinesResetBtn = document.getElementById('vhs-scanlines-reset-btn');
const vhsScanlinesGroupEl = document.getElementById('vhs-scanlines-group');

const horizontalDisplacementEnabledEl = document.getElementById('horizontal-displacement-enabled');
const horizontalDisplacementIntensityEl = document.getElementById('horizontal-displacement-intensity');
const horizontalDisplacementDensityEl = document.getElementById('horizontal-displacement-density');
const horizontalDisplacementProbabilityEl = document.getElementById('horizontal-displacement-probability');
const horizontalDisplacementResetBtn = document.getElementById('horizontal-displacement-reset-btn');
const horizontalDisplacementGroupEl = document.getElementById('horizontal-displacement-group');

const colourBleedingEnabledEl = document.getElementById('colour-bleeding-enabled');
const colourBleedingIntensityEl = document.getElementById('colour-bleeding-intensity');
const colourBleedingSpreadEl = document.getElementById('colour-bleeding-spread');
const colourBleedingDirectionEl = document.getElementById('colour-bleeding-direction');
const colourBleedingResetBtn = document.getElementById('colour-bleeding-reset-btn');
const colourBleedingGroupEl = document.getElementById('colour-bleeding-group');

const tapeNoiseEnabledEl = document.getElementById('tape-noise-enabled');
const tapeNoiseIntensityEl = document.getElementById('tape-noise-intensity');
const tapeNoiseGrainSizeEl = document.getElementById('tape-noise-grain-size');
const tapeNoiseMonochromeEl = document.getElementById('tape-noise-monochrome');
const tapeNoiseResetBtn = document.getElementById('tape-noise-reset-btn');
const tapeNoiseGroupEl = document.getElementById('tape-noise-group');

const blurEnabledEl = document.getElementById('blur-enabled');
const blurIntensityEl = document.getElementById('blur-intensity');
const blurRadiusEl = document.getElementById('blur-radius');
const blurHorizontalBiasEl = document.getElementById('blur-horizontal-bias');
const blurResetBtn = document.getElementById('blur-reset-btn');
const blurGroupEl = document.getElementById('blur-group');

const trackingNoiseEnabledEl = document.getElementById('tracking-noise-enabled');
const trackingNoiseIntensityEl = document.getElementById('tracking-noise-intensity');
const trackingNoiseEdgeEl = document.getElementById('tracking-noise-edge');
const trackingNoisePositionEl = document.getElementById('tracking-noise-position');
const trackingNoiseHeightEl = document.getElementById('tracking-noise-height');
const trackingNoiseSoftnessEl = document.getElementById('tracking-noise-softness');
const trackingNoiseWobbleAmountEl = document.getElementById('tracking-noise-wobble-amount');
const trackingNoiseWobbleSpeedEl = document.getElementById('tracking-noise-wobble-speed');
const trackingNoiseRefreshRateEl = document.getElementById('tracking-noise-refresh-rate');
const trackingNoiseResetBtn = document.getElementById('tracking-noise-reset-btn');
const trackingNoiseGroupEl = document.getElementById('tracking-noise-group');

const ZOOM_STEP = 1.25;
const ZOOM_MIN = 0.25;
const ZOOM_MAX = 4;

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle('status--error', isError);
}

function bindRangeControl({ input, effect, uniformName, toUniform = Number, toDisplay = (v) => v }) {
  input.value = toDisplay(effect.uniforms[uniformName]);
  input.addEventListener('input', () => {
    effect.uniforms[uniformName] = toUniform(input.value);
  });
  return { input, uniformName, toDisplay };
}

function resetEffect(effect, bindings) {
  Object.assign(effect.uniforms, effect.defaults);
  for (const binding of bindings) {
    binding.input.value = binding.toDisplay(effect.uniforms[binding.uniformName]);
  }
}

function hexToVec3(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.substring(0, 2), 16) / 255,
    parseInt(clean.substring(2, 4), 16) / 255,
    parseInt(clean.substring(4, 6), 16) / 255,
  ];
}

const ABERRATION_PRESETS = {
  classic: { colourA: '#FF0000', colourB: '#00FFFF' },
  dream:   { colourA: '#E9ADD2', colourB: '#96B8E8' },
  violet:  { colourA: '#FF00FF', colourB: '#800080' },
  aquatic: { colourA: '#00FFFF', colourB: '#00008B' },
  neon:    { colourA: '#FF10F0', colourB: '#00E5FF' },
};

async function main() {
  const state = createInitialState();

  let sourceWidth = 0;
  let sourceHeight = 0;
  let zoomMultiplier = 1;
  let focusMode = false;

  function updateCanvasDisplaySize() {
    if (!sourceWidth || !sourceHeight) return;

    const availableWidth = previewPanel.clientWidth;
    const availableHeight = previewPanel.clientHeight;

    const fitScale = Math.min(availableWidth / sourceWidth, availableHeight / sourceHeight);
    const scale = fitScale * zoomMultiplier;

    canvas.style.width = `${sourceWidth * scale}px`;
    canvas.style.height = `${sourceHeight * scale}px`;

    zoomResetBtn.textContent = `${Math.round(zoomMultiplier * 100)}%`;
  }

  function toggleFocusMode() {
    focusMode = !focusMode;

    document
      .querySelector('.app')
      .classList.toggle('app--focus-mode', focusMode);

    updateCanvasDisplaySize();
  }

  function setZoom(multiplier) {
    zoomMultiplier = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, multiplier));
    updateCanvasDisplaySize();
  }

  window.addEventListener('resize', updateCanvasDisplaySize);

  const previewResizeObserver = new ResizeObserver(() => {
    updateCanvasDisplaySize();
  });
  previewResizeObserver.observe(document.querySelector('.app__main'));

  let pipeline;
  try {
    pipeline = new Pipeline(canvas, state);
    await pipeline.init();
  } catch (error) {

    setStatus(`Could not start the renderer: ${error.message}`, true);
    return;
  }

  pipeline.onError = (error) => setStatus(`Rendering stopped: ${error.message}`, true);

  let brightness;
  let aberration;
  let scanlines;
  let vignette;
  let curvature;
  let glow;
  let phosphor;
  let moire;
  let flicker;
  let vhsScanlines;
  let horizontalDisplacement;
  let colourBleeding;
  let tapeNoise;
  let blur;
  let trackingNoise;
  try {
    [brightness, aberration, scanlines, vignette, curvature, glow, phosphor, 
      moire, flicker, vhsScanlines, horizontalDisplacement, colourBleeding, 
      tapeNoise, blur, trackingNoise] = await Promise.all([
      createBrightnessEffect(pipeline),
      createChromaticAberrationEffect(pipeline),
      createScanlinesEffect(pipeline),
      createVignetteEffect(pipeline),
      createCurvatureEffect(pipeline),
      createGlowEffect(pipeline),
      createPhosphorEffect(pipeline),
      createMoireEffect(pipeline),
      createFlickerEffect(pipeline),
      createVhsScanlinesEffect(pipeline),
      createHorizontalDisplacementEffect(pipeline),
      createColourBleedingEffect(pipeline),
      createTapeNoiseEffect(pipeline),
      createBlurEffect(pipeline),
      createTrackingNoiseEffect(pipeline)
    ]);
  } catch (error) {
    setStatus(`Could not load effects: ${error.message}`, true);
    return;
  }
  state.effects.push(brightness, aberration, scanlines, vignette, curvature, 
    glow, phosphor, moire, flicker, vhsScanlines, horizontalDisplacement, 
    colourBleeding, tapeNoise, blur, trackingNoise );

  brightnessEnabledEl.addEventListener('change', () => {
    brightness.enabled = brightnessEnabledEl.checked;
    if (brightness.enabled) brightnessGroupEl.open = true;
  });

  brightnessEnabledEl.addEventListener('click', (event) => event.stopPropagation());

  const brightnessBindings = [
    bindRangeControl({
      input: brightnessAmountEl,
      effect: brightness,
      uniformName: 'u_brightness',
    }),
  ];

  brightnessResetBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    resetEffect(brightness, brightnessBindings);
  });

  aberrationEnabledEl.addEventListener('change', () => {
    aberration.enabled = aberrationEnabledEl.checked;
    if (aberration.enabled) aberrationGroupEl.open = true;
  });

  aberrationEnabledEl.addEventListener('click', (event) => event.stopPropagation());
  
  const aberrationBindings = [
    bindRangeControl({ input: aberrationIntensityEl, effect: aberration, uniformName: 'u_intensity' }),
    bindRangeControl({
      input: aberrationAngleEl,
      effect: aberration,
      uniformName: 'u_angle',
      toUniform: (degrees) => (Number(degrees) * Math.PI) / 180,
      toDisplay: (radians) => Math.round((radians * 180) / Math.PI),
    }),
  ];

  function applyAberrationColours(hexA, hexB) {
    aberrationColourAEl.value = hexA;
    aberrationColourBEl.value = hexB;
    aberration.uniforms.u_colourA = hexToVec3(hexA);
    aberration.uniforms.u_colourB = hexToVec3(hexB);
  }

  aberrationPresetEl.value = 'classic';
  applyAberrationColours(ABERRATION_PRESETS.classic.colourA, ABERRATION_PRESETS.classic.colourB);

  aberrationPresetEl.addEventListener('change', () => {
    const preset = ABERRATION_PRESETS[aberrationPresetEl.value];
    if (!preset) return; // 'custom' has no table entry to apply
    applyAberrationColours(preset.colourA, preset.colourB);
  });

  aberrationColourAEl.addEventListener('input', () => {
    aberration.uniforms.u_colourA = hexToVec3(aberrationColourAEl.value);
    aberrationPresetEl.value = 'custom';
  });
  aberrationColourBEl.addEventListener('input', () => {
    aberration.uniforms.u_colourB = hexToVec3(aberrationColourBEl.value);
    aberrationPresetEl.value = 'custom';
  });

  aberrationResetBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    resetEffect(aberration, aberrationBindings);
    aberrationPresetEl.value = 'classic';
    applyAberrationColours(
      ABERRATION_PRESETS.classic.colourA,
      ABERRATION_PRESETS.classic.colourB
    );
  });

  scanlinesEnabledEl.addEventListener('change', () => {
    scanlines.enabled = scanlinesEnabledEl.checked;
    if (scanlines.enabled) scanlinesGroupEl.open = true;
  });

  scanlinesEnabledEl.addEventListener('click', (event) => event.stopPropagation());

  const scanlinesBindings = [
    bindRangeControl({
      input: scanlinesIntensityEl,
      effect: scanlines,
      uniformName: 'u_intensity',
    }),
    bindRangeControl({
      input: scanlinesFrequencyEl,
      effect: scanlines,
      uniformName: 'u_frequency',
    }),
  ];

  scanlinesResetBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    resetEffect(scanlines, scanlinesBindings);
  });

  vignetteEnabledEl.addEventListener('change', () => {
    vignette.enabled = vignetteEnabledEl.checked;
    if (vignette.enabled) vignetteGroupEl.open = true; 
  });
  vignetteEnabledEl.addEventListener('click', (event) => event.stopPropagation());

  const vignetteBindings = [
    bindRangeControl({ input: vignetteIntensityEl, effect: vignette, uniformName: 'u_intensity' }),
    bindRangeControl({ input: vignetteRadiusEl, effect: vignette, uniformName: 'u_radius' }),
    bindRangeControl({ input: vignetteSoftnessEl, effect: vignette, uniformName: 'u_softness' }),
  ];

  vignetteResetBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    resetEffect(vignette, vignetteBindings);
  });

  curvatureEnabledEl.addEventListener('change', () => {
    curvature.enabled = curvatureEnabledEl.checked;
    if (curvature.enabled) curvatureGroupEl.open = true;
  });
  curvatureEnabledEl.addEventListener('click', (event) => event.stopPropagation());

  const curvatureBindings = [
    bindRangeControl({ input: curvatureIntensityEl, effect: curvature, uniformName: 'u_intensity' }),
  ];

  curvatureResetBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    resetEffect(curvature, curvatureBindings);
  });

  glowEnabledEl.addEventListener('change', () => {
    glow.enabled = glowEnabledEl.checked;
    if (glow.enabled) glowGroupEl.open = true;
  });
  glowEnabledEl.addEventListener('click', (event) => event.stopPropagation());

  const glowBindings = [
    bindRangeControl({ input: glowIntensityEl, effect: glow, uniformName: 'u_intensity' }),
    bindRangeControl({ input: glowThresholdEl, effect: glow, uniformName: 'u_threshold' }),
    bindRangeControl({ input: glowRadiusEl, effect: glow, uniformName: 'u_radius' }),
  ];

  glowResetBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    resetEffect(glow, glowBindings);
  });

  phosphorEnabledEl.addEventListener('change', () => {
    phosphor.enabled = phosphorEnabledEl.checked;
    if (phosphor.enabled) phosphorGroupEl.open = true;
  });

  phosphorEnabledEl.addEventListener('click', (event) => event.stopPropagation());

  const phosphorBindings = [
    bindRangeControl({ input: phosphorIntensityEl, effect: phosphor, uniformName: 'u_intensity' }),
    bindRangeControl({ input: phosphorPitchEl, effect: phosphor, uniformName: 'u_pitch' }),
    bindRangeControl({ input: phosphorCompensationEl, effect: phosphor, uniformName: 'u_compensation' }),
  ];

  phosphorResetBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    resetEffect(phosphor, phosphorBindings);
  });

  moireEnabledEl.addEventListener('change', () => {
  moire.enabled = moireEnabledEl.checked;
  if (moire.enabled) moireGroupEl.open = true;
  });
  moireEnabledEl.addEventListener('click', (event) => event.stopPropagation());

  const moireBindings = [
    bindRangeControl({ input: moireIntensityEl, effect: moire, uniformName: 'u_intensity' }),
    bindRangeControl({ input: moireFrequencyEl, effect: moire, uniformName: 'u_frequency' }),
    bindRangeControl({ input: moireRadialEl, effect: moire, uniformName: 'u_radialModulation' }),
    bindRangeControl({ input: moireOffsetEl, effect: moire, uniformName: 'u_channelOffset' }),
  ];

  moireResetBtn.addEventListener('click', (event) => {
   event.stopPropagation();
   resetEffect(moire, moireBindings);
  });

  flickerEnabledEl.addEventListener('change', () => {
    flicker.enabled = flickerEnabledEl.checked;
    if (flicker.enabled) flickerGroupEl.open = true;
  });
  flickerEnabledEl.addEventListener('click', (event) => event.stopPropagation());

  const flickerBindings = [
    bindRangeControl({ input: flickerIntensityEl, effect: flicker, uniformName: 'u_intensity' }),
    bindRangeControl({ input: flickerSpeedEl, effect: flicker, uniformName: 'u_speed' }),
    bindRangeControl({ input: flickerRandomnessEl, effect: flicker, uniformName: 'u_randomness' }),
  ];

  flickerResetBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    resetEffect(flicker, flickerBindings);
  });

  vhsScanlinesEnabledEl.addEventListener('change', () => {
    vhsScanlines.enabled = vhsScanlinesEnabledEl.checked;
    if (vhsScanlines.enabled) vhsScanlinesGroupEl.open = true;
  });
  vhsScanlinesEnabledEl.addEventListener('click', (event) => event.stopPropagation());

  const vhsScanlinesBindings = [
    bindRangeControl({ input: vhsScanlinesIntensityEl, effect: vhsScanlines, uniformName: 'u_intensity' }),
    bindRangeControl({ input: vhsScanlinesFrequencyEl, effect: vhsScanlines, uniformName: 'u_frequency' }),
    bindRangeControl({ input: vhsScanlinesSoftnessEl, effect: vhsScanlines, uniformName: 'u_softness' }),
    bindRangeControl({ input: vhsScanlinesIrregularityEl, effect: vhsScanlines, uniformName: 'u_lineIrregularity' }),
  ];

  vhsScanlinesResetBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    resetEffect(vhsScanlines, vhsScanlinesBindings);
  });

  horizontalDisplacementEnabledEl.addEventListener('change', () => {
    horizontalDisplacement.enabled = horizontalDisplacementEnabledEl.checked;
    if (horizontalDisplacement.enabled) horizontalDisplacementGroupEl.open = true;
  });
  horizontalDisplacementEnabledEl.addEventListener('click', (event) => event.stopPropagation());

  const horizontalDisplacementBindings = [
    bindRangeControl({ input: horizontalDisplacementIntensityEl, effect: horizontalDisplacement, uniformName: 'u_intensity' }),
    bindRangeControl({ input: horizontalDisplacementDensityEl, effect: horizontalDisplacement, uniformName: 'u_bandDensity' }),
    bindRangeControl({ input: horizontalDisplacementProbabilityEl, effect: horizontalDisplacement, uniformName: 'u_probability' }),
  ];

  horizontalDisplacementResetBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    resetEffect(horizontalDisplacement, horizontalDisplacementBindings);
  });

  colourBleedingEnabledEl.addEventListener('change', () => {
    colourBleeding.enabled = colourBleedingEnabledEl.checked;
    if (colourBleeding.enabled) colourBleedingGroupEl.open = true;
  });
  colourBleedingEnabledEl.addEventListener('click', (event) => event.stopPropagation());

  const colourBleedingBindings = [
    bindRangeControl({ input: colourBleedingIntensityEl, effect: colourBleeding, uniformName: 'u_intensity' }),
    bindRangeControl({ input: colourBleedingSpreadEl, effect: colourBleeding, uniformName: 'u_spread' }),
    bindRangeControl({ input: colourBleedingDirectionEl, effect: colourBleeding, uniformName: 'u_directionBias' }),
  ];

  colourBleedingResetBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    resetEffect(colourBleeding, colourBleedingBindings);
  });

  tapeNoiseEnabledEl.addEventListener('change', () => {
    tapeNoise.enabled = tapeNoiseEnabledEl.checked;
    if (tapeNoise.enabled) tapeNoiseGroupEl.open = true;
  });
  tapeNoiseEnabledEl.addEventListener('click', (event) => event.stopPropagation());

  const tapeNoiseBindings = [
    bindRangeControl({ input: tapeNoiseIntensityEl, effect: tapeNoise, uniformName: 'u_intensity' }),
    bindRangeControl({ input: tapeNoiseGrainSizeEl, effect: tapeNoise, uniformName: 'u_grainSize' }),
    bindRangeControl({ input: tapeNoiseMonochromeEl, effect: tapeNoise, uniformName: 'u_monochrome' }),
  ];

  tapeNoiseResetBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    resetEffect(tapeNoise, tapeNoiseBindings);
  });

  blurEnabledEl.addEventListener('change', () => {
    blur.enabled = blurEnabledEl.checked;
    if (blur.enabled) blurGroupEl.open = true;
  });
  blurEnabledEl.addEventListener('click', (event) => event.stopPropagation());

  const blurBindings = [
    bindRangeControl({ input: blurIntensityEl, effect: blur, uniformName: 'u_intensity' }),
    bindRangeControl({ input: blurRadiusEl, effect: blur, uniformName: 'u_radius' }),
    bindRangeControl({ input: blurHorizontalBiasEl, effect: blur, uniformName: 'u_horizontalBias' }),
  ];

  blurResetBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    resetEffect(blur, blurBindings);
  });

    trackingNoiseEnabledEl.addEventListener('change', () => {
    trackingNoise.enabled = trackingNoiseEnabledEl.checked;
    if (trackingNoise.enabled) trackingNoiseGroupEl.open = true;
  });
  trackingNoiseEnabledEl.addEventListener('click', (event) => event.stopPropagation());

  const trackingNoiseBindings = [
    bindRangeControl({ input: trackingNoiseIntensityEl, effect: trackingNoise, uniformName: 'u_intensity' }),
    bindRangeControl({ input: trackingNoisePositionEl, effect: trackingNoise, uniformName: 'u_bandPosition' }),
    bindRangeControl({ input: trackingNoiseHeightEl, effect: trackingNoise, uniformName: 'u_bandHeight' }),
    bindRangeControl({ input: trackingNoiseSoftnessEl, effect: trackingNoise, uniformName: 'u_softness' }),
    bindRangeControl({ input: trackingNoiseWobbleAmountEl, effect: trackingNoise, uniformName: 'u_wobbleAmount' }),
    bindRangeControl({ input: trackingNoiseWobbleSpeedEl, effect: trackingNoise, uniformName: 'u_wobbleSpeed' }),
    bindRangeControl({ input: trackingNoiseRefreshRateEl, effect: trackingNoise, uniformName: 'u_refreshRate' }),
  ];

  trackingNoiseEdgeEl.value = String(trackingNoise.uniforms.u_edge);
  trackingNoiseEdgeEl.addEventListener('change', () => {
    trackingNoise.uniforms.u_edge = Number(trackingNoiseEdgeEl.value);
  });

  trackingNoiseResetBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    resetEffect(trackingNoise, trackingNoiseBindings);
    trackingNoiseEdgeEl.value = String(trackingNoise.defaults.u_edge);
  });

  const exporter = new Exporter(canvas, videoElement);
  exporter.onError = (error) => setStatus(error.message, true);
  exporter.onRecordingComplete = (blob) => {
    const filename = downloadBlob(blob);
    setStatus(`Saved ${filename}`);
  };
  exporter.onStateChange = (isRecording) => {
    state.isRecording = isRecording;
    recordBtn.textContent = isRecording ? 'Stop Recording' : 'Start Recording';
    recordBtn.classList.toggle('is-recording', isRecording);
  };

    const importer = new VideoImporter(videoElement);

  importer.onReady = (width, height) => {
    console.log('onReady fired with width:', width, 'height:', height);

    pipeline.setVideoElement(videoElement);
    pipeline.setupBuffers(width, height);
    pipeline.start();

    sourceWidth = width;
    sourceHeight = height;
    zoomMultiplier = 1;

    vignette.uniforms.u_aspect = width / height;
    curvature.uniforms.u_aspect = width / height;
    glow.uniforms.u_texelSize = [1.0 / width, 1.0 / height];
    phosphor.uniforms.u_texelSize = [1.0 / width, 1.0 / height];
    moire.uniforms.u_aspect = width / height;
    colourBleeding.uniforms.u_texelSize = [1.0 / width, 1.0 / height];
    tapeNoise.uniforms.u_texelSize = [1.0 / width, 1.0 / height];
    blur.uniforms.u_texelSize = [1.0 / width, 1.0 / height];
    trackingNoise.uniforms.u_texelSize = [1.0 / width, 1.0 / height];

    updateCanvasDisplaySize();

    playPauseBtn.disabled = false;
    recordBtn.disabled = !exporter.isSupported();
    zoomOutBtn.disabled = false;
    zoomResetBtn.disabled = false;
    zoomInBtn.disabled = false;

    setStatus(
      exporter.isSupported()
        ? `Loaded (${width}×${height}). Ready to play or record.`
        : `Loaded (${width}×${height}). Recording isn't supported in this browser — playback still works.`
    );
  };

  importer.onError = (error) => setStatus(error.message, true);

  importer.onPlayStateChange = (isPlaying) => {
    state.isPlaying = isPlaying;
    playPauseBtn.textContent = isPlaying ? 'Pause' : 'Play';
  };

  fileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    setStatus(`Loading "${file.name}"…`);
    importer.loadFile(file);
  });

  playPauseBtn.addEventListener('click', () => importer.togglePlayback());

  recordBtn.addEventListener('click', () => {
    if (exporter.isRecording) {
      exporter.stop();
    } else {
      exporter.start();
    }
  });

  zoomOutBtn.addEventListener('click', () => setZoom(zoomMultiplier / ZOOM_STEP));
  zoomInBtn.addEventListener('click', () => setZoom(zoomMultiplier * ZOOM_STEP));
  zoomResetBtn.addEventListener('click', () => setZoom(1));
  focusModeBtn.addEventListener('click', toggleFocusMode);
  window.addEventListener('keydown', (event) => {
    if (event.key === 'f' || event.key === 'F') {
      toggleFocusMode();
    }
  });
}

main();