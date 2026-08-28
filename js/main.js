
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
const statusEl = document.getElementById('status');

const brightnessEnabledEl = document.getElementById('brightness-enabled');
const brightnessAmountEl = document.getElementById('brightness-amount');
const brightnessResetBtn = document.getElementById('brightness-reset-btn');

const aberrationEnabledEl = document.getElementById('aberration-enabled');
const aberrationIntensityEl = document.getElementById('aberration-intensity');
const aberrationAngleEl = document.getElementById('aberration-angle');
const aberrationResetBtn = document.getElementById('aberration-reset-btn');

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

async function main() {
  const state = createInitialState();

  let sourceWidth = 0;
  let sourceHeight = 0;
  let zoomMultiplier = 1;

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

  function setZoom(multiplier) {
    zoomMultiplier = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, multiplier));
    updateCanvasDisplaySize();
  }

  window.addEventListener('resize', updateCanvasDisplaySize);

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
  });
  const brightnessBindings = [
    bindRangeControl({ input: brightnessAmountEl, effect: brightness, uniformName: 'u_brightness' }),
  ];
  brightnessResetBtn.addEventListener('click', () => resetEffect(brightness, brightnessBindings));

  aberrationEnabledEl.addEventListener('change', () => {
    aberration.enabled = aberrationEnabledEl.checked;
  });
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
  aberrationResetBtn.addEventListener('click', () => resetEffect(aberration, aberrationBindings));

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
}

main();
