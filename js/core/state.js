
export function createInitialState() {
  return {
    // Playback
    isPlaying: false,

    // Recording
    isRecording: false,

    // Ordered effect chain. Empty in Phase 0 — see pipeline.js renderFrame()
    // for how this drives the render loop once it's populated.
    effects: [],
  };
}
