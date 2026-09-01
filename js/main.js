// js/main.js
//
// Palimpsest — wires the UI to the core modules.
//
// This file should stay thin: it owns DOM elements and event listeners
// and delegates all real work to core/state.js, core/pipeline.js,
// core/video-import.js, and core/export.js. If you find yourself writing
// WebGL calls, MediaRecorder logic, or video-decoding logic here, it
// belongs in one of those files instead.

import { createInitialState } from './core/state.js';
import { Pipeline } from './core/pipeline.js';
import { VideoImporter } from './core/video-import.js';
import { Exporter, downloadBlob } from './core/export.js';
import { createBrightnessEffect, createChromaticAberrationEffect } from './effects/colour.js';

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
  try {
    [brightness, aberration] = await Promise.all([
      createBrightnessEffect(pipeline),
      createChromaticAberrationEffect(pipeline),
    ]);
  } catch (error) {
    setStatus(`Could not load effects: ${error.message}`, true);
    return;
  }
  state.effects.push(brightness, aberration);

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
    pipeline.setVideoElement(videoElement);
    pipeline.setupBuffers(width, height);
    pipeline.start();

    sourceWidth = width;
    sourceHeight = height;
    zoomMultiplier = 1; // reset to fit-to-container for each newly loaded video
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