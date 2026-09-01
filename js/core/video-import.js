
const SUPPORTED_TYPE_PREFIX = 'video/';

export class VideoImporter {
  constructor(videoElement) {
    this.videoElement = videoElement;
    this.objectURL = null;

    this.videoElement.loop = true; 

    // Assigned by main.js:
    this.onReady = null;           // (width, height) => void
    this.onError = null;           // (Error) => void
    this.onPlayStateChange = null; // (isPlaying) => void

    this.videoElement.addEventListener('loadedmetadata', () => {
      this.onReady?.(this.videoElement.videoWidth, this.videoElement.videoHeight);
    });

    this.videoElement.addEventListener('error', () => {
      const mediaError = this.videoElement.error;
      const message = mediaError
        ? `Could not load video (error code ${mediaError.code}). The file or its codec may be unsupported in this browser.`
        : 'Could not load video.';
      this.onError?.(new Error(message));
    });

    this.videoElement.addEventListener('play', () => this.onPlayStateChange?.(true));
    this.videoElement.addEventListener('pause', () => this.onPlayStateChange?.(false));
  }

  loadFile(file) {
    if (!file.type.startsWith(SUPPORTED_TYPE_PREFIX)) {
      this.onError?.(new Error(`"${file.name}" doesn't look like a video file (type: ${file.type || 'unknown'}).`));
      return;
    }

    this.revokeCurrentURL();
    this.objectURL = URL.createObjectURL(file);
    this.videoElement.src = this.objectURL;
    this.videoElement.load();
  }

  play() {
    this.videoElement.play().catch((error) => this.onError?.(error));
  }

  pause() {
    this.videoElement.pause();
  }

  togglePlayback() {
    if (this.videoElement.paused) {
      this.play();
    } else {
      this.pause();
    }
  }

  revokeCurrentURL() {
    if (this.objectURL) {
      URL.revokeObjectURL(this.objectURL);
      this.objectURL = null;
      this.videoElement.loop = true;
    }
  }

  destroy() {
    this.revokeCurrentURL();
  }
}
