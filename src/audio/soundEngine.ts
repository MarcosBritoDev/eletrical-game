import type { IecMotorState } from '../engine/types';

const MUTE_STORAGE_KEY = 'eletrolab_audio_muted';

type MotorHumMode = 'off' | 'normal' | 'single_phase';

function readInitialMuted(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeMuted(muted: boolean): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

class IndustrialSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted: boolean = readInitialMuted();

  // Continuous continuity beep (~2 kHz)
  private beepOsc: OscillatorNode | null = null;
  private beepGain: GainNode | null = null;
  private beepActive = false;

  // Continuous motor hum
  private motorMode: MotorHumMode = 'off';
  private motorGain: GainNode | null = null;
  private motorNodes: AudioNode[] = [];

  /** Returns whether audio output is currently muted. */
  isMuted(): boolean {
    return this.muted;
  }

  /** Persists mute state in localStorage and silences continuous tones when muted. */
  setMuted(muted: boolean): void {
    this.muted = muted;
    writeMuted(muted);

    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, now, 0.015);
    }

    if (muted) {
      this.stopContinuityBeepInternal();
      this.stopMotorHumInternal();
    }
  }

  /** Toggles mute state and returns the new muted boolean. */
  toggleMuted(): boolean {
    const next = !this.muted;
    this.setMuted(next);
    return next;
  }

  /**
   * Unlocks / lazily creates the AudioContext on the first user gesture
   * to comply with browser autoplay policies.
   */
  unlock(): AudioContext | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.85;
        this.masterGain.connect(this.ctx.destination);
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Ignore resume failure before user gesture
      });
    }

    return this.ctx;
  }

  private getReadyContext(): { ctx: AudioContext; out: GainNode } | null {
    if (this.muted || typeof window === 'undefined') {
      return null;
    }
    const ctx = this.ctx ?? this.unlock();
    if (!ctx || !this.masterGain) {
      return null;
    }
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    return { ctx, out: this.masterGain };
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Dry metallic clack simulating an IEC contactor coil/armature snapping.
   */
  playContactorClack(engaged: boolean): void {
    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    // 1. Filtered white noise metallic snap
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(engaged ? 2200 : 1400, now);
    bandpass.Q.setValueAtTime(engaged ? 3.2 : 2.4, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(engaged ? 0.38 : 0.24, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + (engaged ? 0.045 : 0.035));

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(out);
    noise.start(now);
    noise.stop(now + 0.06);

    // 2. Fast low armature thud
    const thud = ctx.createOscillator();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(engaged ? 165 : 120, now);
    thud.frequency.exponentialRampToValueAtTime(engaged ? 52 : 42, now + 0.05);

    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(engaged ? 0.42 : 0.26, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    thud.connect(thudGain);
    thudGain.connect(out);
    thud.start(now);
    thud.stop(now + 0.065);
  }

  /**
   * Sharp saturated crackle + electric arc simulating a short circuit and Q1 trip.
   */
  playShortCircuitArc(): void {
    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    // 1. Saturated noise arc burst
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(900, now);

    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
      curve[i] = Math.tanh(x * 8);
    }
    shaper.curve = curve;

    const arcGain = ctx.createGain();
    arcGain.gain.setValueAtTime(0.45, now);
    arcGain.gain.setValueAtTime(0.18, now + 0.05);
    arcGain.gain.setValueAtTime(0.4, now + 0.08);
    arcGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    noise.connect(highpass);
    highpass.connect(shaper);
    shaper.connect(arcGain);
    arcGain.connect(out);
    noise.start(now);
    noise.stop(now + 0.26);

    // 2. Crisp breaker trip snap
    const snap = ctx.createOscillator();
    snap.type = 'sawtooth';
    snap.frequency.setValueAtTime(240, now + 0.09);
    snap.frequency.exponentialRampToValueAtTime(48, now + 0.17);

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.001, now);
    snapGain.gain.setValueAtTime(0.32, now + 0.09);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    snap.connect(snapGain);
    snapGain.connect(out);
    snap.start(now + 0.08);
    snap.stop(now + 0.21);
  }

  /**
   * Firm mechanical click when manually toggling a circuit breaker.
   */
  playBreakerToggle(): void {
    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.028);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.04);

    // Subtle mechanical detent noise
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1800, now);
    bp.Q.setValueAtTime(2.0, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.18, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(out);
    noise.start(now);
    noise.stop(now + 0.03);
  }

  /**
   * Low mechanical trip click followed by a short alert beep for thermal overload.
   */
  playThermalTrip(): void {
    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    // Low mechanical click
    const click = ctx.createOscillator();
    click.type = 'triangle';
    click.frequency.setValueAtTime(115, now);
    click.frequency.exponentialRampToValueAtTime(42, now + 0.06);

    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.36, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    click.connect(clickGain);
    clickGain.connect(out);
    click.start(now);
    click.stop(now + 0.08);

    // Short alert beep
    const beep = ctx.createOscillator();
    beep.type = 'sine';
    beep.frequency.setValueAtTime(880, now + 0.09);

    const beepGain = ctx.createGain();
    beepGain.gain.setValueAtTime(0.001, now);
    beepGain.gain.setValueAtTime(0.14, now + 0.1);
    beepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    beep.connect(beepGain);
    beepGain.connect(out);
    beep.start(now + 0.09);
    beep.stop(now + 0.36);
  }

  /**
   * Clean continuous ~2 kHz multimeter continuity tone.
   * Idempotent: calling with the same state does nothing.
   */
  playContinuityBeep(active: boolean): void {
    if (!active || this.muted) {
      this.stopContinuityBeepInternal();
      return;
    }

    if (this.beepActive) {
      return;
    }

    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2040, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.012);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);

    this.beepOsc = osc;
    this.beepGain = gain;
    this.beepActive = true;
  }

  private stopContinuityBeepInternal(): void {
    if (!this.beepActive) {
      return;
    }
    this.beepActive = false;

    const osc = this.beepOsc;
    const gain = this.beepGain;
    this.beepOsc = null;
    this.beepGain = null;

    if (osc && gain && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0.0001, now, 0.01);
        osc.stop(now + 0.05);
      } catch {
        // Ignore already-stopped oscillator
      }
    }
  }

  /**
   * Continuous three-phase motor hum.
   * - RUNNING_CW / RUNNING_CCW: smooth low 60 Hz + 120 Hz harmonic hum.
   * - SINGLE_PHASING: rough, vibrating growl.
   * - STOPPED / SHORT_CIRCUIT: silenced immediately.
   */
  setMotorHum(state: IecMotorState): void {
    const targetMode: MotorHumMode =
      this.muted || state === 'STOPPED' || state === 'SHORT_CIRCUIT'
        ? 'off'
        : state === 'SINGLE_PHASING'
          ? 'single_phase'
          : 'normal';

    if (targetMode === this.motorMode) {
      return;
    }

    this.stopMotorHumInternal();
    if (targetMode === 'off') {
      return;
    }

    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(targetMode === 'normal' ? 0.09 : 0.14, now + 0.12);
    master.connect(out);

    const nodes: AudioNode[] = [];

    if (targetMode === 'normal') {
      const fund = ctx.createOscillator();
      fund.type = 'sine';
      fund.frequency.setValueAtTime(60, now);

      const harm = ctx.createOscillator();
      harm.type = 'triangle';
      harm.frequency.setValueAtTime(120, now);

      const harmGain = ctx.createGain();
      harmGain.gain.value = 0.28;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(240, now);

      fund.connect(filter);
      harm.connect(harmGain);
      harmGain.connect(filter);
      filter.connect(master);

      fund.start(now);
      harm.start(now);
      nodes.push(fund, harm, harmGain, filter);
    } else {
      // Single-phasing: rough modulated buzz
      const buzz = ctx.createOscillator();
      buzz.type = 'sawtooth';
      buzz.frequency.setValueAtTime(55, now);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(9, now);

      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 14;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(360, now);

      lfo.connect(lfoGain);
      lfoGain.connect(buzz.frequency);
      buzz.connect(filter);
      filter.connect(master);

      buzz.start(now);
      lfo.start(now);
      nodes.push(buzz, lfo, lfoGain, filter);
    }

    this.motorMode = targetMode;
    this.motorGain = master;
    this.motorNodes = nodes;
  }

  private stopMotorHumInternal(): void {
    if (this.motorMode === 'off' && !this.motorGain) {
      return;
    }
    this.motorMode = 'off';

    const gain = this.motorGain;
    const nodes = this.motorNodes;
    this.motorGain = null;
    this.motorNodes = [];

    if (gain && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0.0001, now, 0.04);
      } catch {
        // Ignore ramp error
      }
      for (const node of nodes) {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          try {
            (node as OscillatorNode).stop(now + 0.12);
          } catch {
            // Ignore already-stopped oscillator
          }
        }
      }
    }
  }

  /**
   * Short, discreet chord played when completing a level or tutorial step.
   */
  playSuccessChime(): void {
    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);

      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  }

  /** Stops all continuous sounds cleanly (used on pause, level reset, etc.). */
  stopAllContinuous(): void {
    this.stopContinuityBeepInternal();
    this.stopMotorHumInternal();
  }
}

export const soundEngine = new IndustrialSoundEngine();
