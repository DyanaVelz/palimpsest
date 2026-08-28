
const PREFERRED_MIME_TYPES = [
  'video/webm;codecs=vp9',
  'video/webm;codecs=vp8',
  'video/webm',
];

function pickSupportedMimeType() {
  for (const mimeType of PREFERRED_MIME_TYPES) {
    if (MediaRecorder.isTypeSupported(mimeType)) {
      return mimeType;
    }
  }
  return null; // e.g. Safari versions without WebM recording support
}

export class Exporter {
  constructor(canvas, videoElement) {
    this.canvas = canvas;
    this.videoElement = videoElement;
    this.mediaRecorder = null;
    this.recordedChunks = [];

    // Web Audio graph 
    this.audioContext = null;
    this.audioSourceNode = null;
    this.audioDestinationNode = null;
    this.audioGraphReady = false;

    // Assigned by main.js:
    this.onError = null;             // (Error) => void
    this.onRecordingComplete = null; // (Blob) => void
    this.onStateChange = null;       // (isRecording) => void
  }

  isSupported() {
    return (
      typeof this.canvas.captureStream === 'function' &&
      typeof window.MediaRecorder !== 'undefined' &&
      typeof window.AudioContext !== 'undefined'
    );
  }

  // Web Audio graph 
  #ensureAudioGraph() {
    if (this.audioGraphReady) return;

    this.audioContext = new AudioContext();
    this.audioSourceNode = this.audioContext.createMediaElementSource(this.videoElement);
    this.audioDestinationNode = this.audioContext.createMediaStreamDestination();

    // Route to the recorder-facing destination AND to the speakers 
    this.audioSourceNode.connect(this.audioDestinationNode);
    this.audioSourceNode.connect(this.audioContext.destination);

    this.audioGraphReady = true;
  }

  async start(fps = 30) {
    if (!this.isSupported()) {
      this.onError?.(new Error('Recording is not supported in this browser (missing captureStream, MediaRecorder, or AudioContext).'));
      return;
    }

    const mimeType = pickSupportedMimeType();
    if (!mimeType) {
      this.onError?.(new Error('No supported WebM codec found for recording in this browser — try Chrome, Edge, or Firefox.'));
      return;
    }

    try {
      this.#ensureAudioGraph();
      await this.audioContext.resume();
    } catch (error) {
      this.onError?.(new Error(`Could not set up audio for export: ${error.message}`));
      return; // Block entirely on audio-graph failure
    }

    const videoStream = this.canvas.captureStream(fps);
    const audioTrack = this.audioDestinationNode.stream.getAudioTracks()[0];
    const combinedStream = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...(audioTrack ? [audioTrack] : []),
    ]);

    this.recordedChunks = [];

    try {
      this.mediaRecorder = new MediaRecorder(combinedStream, { mimeType });
    } catch (error) {
      this.onError?.(new Error(`Could not start the recorder: ${error.message}`));
      return;
    }

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        this.recordedChunks.push(event.data);
      }
    };

    this.mediaRecorder.onstop = () => {
      const blob = new Blob(this.recordedChunks, { type: mimeType });
      this.onRecordingComplete?.(blob);
      this.onStateChange?.(false);
    };

    this.mediaRecorder.onerror = (event) => {
      this.onError?.(new Error(`Recording error: ${event.error?.message ?? 'unknown'}`));
    };

    this.mediaRecorder.start();
    this.onStateChange?.(true);
  }

  stop() {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
  }

  get isRecording() {
    return this.mediaRecorder?.state === 'recording';
  }
}

// Default filename pattern per BLUEPRINT.md §14: plmpsst_vFx_001.webm
let exportCounter = 1;

export function downloadBlob(blob) {
  const filename = `plmpsst_vFx_${String(exportCounter).padStart(3, '0')}.webm`;
  exportCounter += 1;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Give the browser a moment to pick up the download before revoking.
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return filename;
}
