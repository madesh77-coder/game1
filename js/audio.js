window.SiloGame = window.SiloGame || {};

/**
 * Lightweight Web Audio synthesizer for industrial UI and gameplay sound effects.
 * Handles autoplay restrictions, mute state, and scheduled chord cancellation.
 */
window.SiloGame.SoundManager = class SoundManager {
  /**
   * @param {boolean} [initialMuted=false]
   */
  constructor(initialMuted = false, initialVolume = 0.6) {
    this.muted = Boolean(initialMuted);
    this.volume = typeof initialVolume === "number" && Number.isFinite(initialVolume)
      ? Math.max(0, Math.min(1, initialVolume))
      : 0.6;
    this.audioCtx = null;
    this.pendingTimers = new Set();
  }

  /**
   * Sets master volume level in [0, 1].
   * @param {number} volume
   */
  setVolume(volume) {
    if (typeof volume === "number" && Number.isFinite(volume)) {
      this.volume = Math.max(0, Math.min(1, volume));
    }
  }

  /**
   * Sets mute state and cancels any pending scheduled chimes when muted.
   * @param {boolean} muted
   */
  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) {
      this.cancelScheduled();
    }
  }

  /**
   * Toggles mute state and returns the new state.
   * @returns {boolean}
   */
  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  /**
   * Cancels any delayed chime timeouts (e.g., on restart or mute).
   */
  cancelScheduled() {
    for (const timerId of this.pendingTimers) {
      clearTimeout(timerId);
    }
    this.pendingTimers.clear();
  }

  /**
   * Plays a single synthesized tone.
   * @param {number} freq Frequency in Hz.
   * @param {number} duration Duration in seconds.
   * @param {"sine"|"square"|"triangle"|"sawtooth"} [type="sine"]
   * @param {number} [volume=0.05]
   */
  playTone(freq, duration, type = "sine", volume = 0.05) {
    if (this.muted || this.volume <= 0) return;
    if (!Number.isFinite(freq) || freq <= 0 || !Number.isFinite(duration) || duration <= 0) {
      return;
    }

    const effectiveGain = Math.max(0.001, volume * this.volume * 1.4);

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(effectiveGain, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };

      osc.start(now);
      osc.stop(now + duration);
    } catch (_) {
      // Ignore audio errors when autoplay policy restricts sound
    }
  }

  /**
   * Plays a sequence of tones with millisecond delays.
   * @param {Array<{freq:number, duration:number, delayMs:number, type?:string, volume?:number}>} notes
   */
  playSequence(notes) {
    if (this.muted || !Array.isArray(notes)) return;

    for (const note of notes) {
      const delay = Math.max(0, Number(note.delayMs) || 0);
      if (delay === 0) {
        this.playTone(note.freq, note.duration, note.type || "triangle", note.volume ?? 0.05);
      } else {
        const timerId = setTimeout(() => {
          this.pendingTimers.delete(timerId);
          this.playTone(note.freq, note.duration, note.type || "triangle", note.volume ?? 0.05);
        }, delay);
        this.pendingTimers.add(timerId);
      }
    }
  }
};
