/**
 * Procedural Web Audio Mechanical Sound Engine
 * Synthesizes RPM-scaled motor/fan acoustics and UI disassembly clicks with zero external audio files.
 */

class MechanicalSoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.motorOsc = null;
    this.motorGain = null;
    this.noiseNode = null;
    this.noiseGain = null;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      this.stopContinuous();
      return;
    }
    this._ensureContext();
  }

  startContinuous() {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx || this.motorOsc) return;

    this.motorOsc = ctx.createOscillator();
    this.motorOsc.type = 'triangle';
    this.motorOsc.frequency.value = 65;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;

    this.motorGain = ctx.createGain();
    this.motorGain.gain.value = 0.04;

    this.motorOsc.connect(filter);
    filter.connect(this.motorGain);
    this.motorGain.connect(ctx.destination);
    this.motorOsc.start();
  }

  updateContinuous(categorySlug, isRunning, speed, hasFault) {
    if (!this.enabled || !isRunning) {
      this.stopContinuous();
      return;
    }
    if (!this.motorOsc) {
      this.startContinuous();
    }
    if (!this.ctx || !this.motorOsc || !this.motorGain) return;

    const now = this.ctx.currentTime;
    let baseFreq = 55;
    if (categorySlug === 'washing-machine') baseFreq = 48 + speed * 145;
    else if (categorySlug === 'refrigerator') baseFreq = 58 + speed * 32;
    else if (categorySlug === 'air-conditioner') baseFreq = 75 + speed * 90;
    else if (categorySlug === 'television') baseFreq = 110;

    if (hasFault) {
      baseFreq *= 1.18;
    }
    this.motorOsc.frequency.setTargetAtTime(baseFreq, now, 0.08);
    this.motorGain.gain.setTargetAtTime(categorySlug === 'television' ? 0.008 : 0.035 + speed * 0.025, now, 0.08);
  }

  stopContinuous() {
    if (this.motorOsc) {
      try {
        this.motorOsc.stop();
        this.motorOsc.disconnect();
      } catch {
        // ignore already stopped
      }
      this.motorOsc = null;
      this.motorGain = null;
    }
  }

  playClick(pitch = 420) {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.45, ctx.currentTime + 0.06);

    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.07);
  }
}

export const soundEngine = new MechanicalSoundEngine();
