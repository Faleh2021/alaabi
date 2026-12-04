import type { AppSettings } from '../types/game';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private settings: AppSettings = { soundEnabled: true, hapticsEnabled: true };

  public updateSettings(next: AppSettings) {
    this.settings = next;
  }

  private getContext(): AudioContext | null {
    if (!this.settings.soundEnabled) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public haptic(ms = 10) {
    if (!this.settings.hapticsEnabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(ms);
      } catch {
        // Ignore unsupported environments
      }
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    endFreq?: number,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public tap() {
    this.haptic(8);
    this.playTone(520, 0.06, 'sine', 0.06, 420);
  }

  public select() {
    this.haptic(10);
    this.playTone(440, 0.08, 'triangle', 0.07, 620);
  }

  public pour() {
    this.haptic(14);
    this.playTone(320, 0.14, 'sine', 0.075, 560);
    this.playTone(480, 0.12, 'sine', 0.05, 680, 0.07);
  }

  public slide() {
    this.haptic(10);
    this.playTone(240, 0.07, 'triangle', 0.06, 320);
  }

  public wordFound() {
    this.haptic(16);
    this.playTone(523.25, 0.12, 'sine', 0.08);
    this.playTone(659.25, 0.15, 'sine', 0.08, undefined, 0.07);
  }

  public undo() {
    this.haptic(8);
    this.playTone(420, 0.08, 'sine', 0.055, 300);
  }

  public hint() {
    this.haptic(12);
    this.playTone(587.33, 0.1, 'triangle', 0.06);
    this.playTone(880, 0.14, 'triangle', 0.06, undefined, 0.08);
  }

  public error() {
    this.haptic(20);
    this.playTone(190, 0.12, 'sawtooth', 0.04, 140);
  }

  public tileMatch() {
    this.haptic(14);
    this.playTone(587.33, 0.09, 'triangle', 0.075);
    this.playTone(880, 0.14, 'sine', 0.07, undefined, 0.055);
  }

  public arrowEscape() {
    this.haptic(12);
    this.playTone(340, 0.11, 'sine', 0.07, 740);
  }

  public keyPress() {
    this.haptic(6);
    this.playTone(460, 0.04, 'sine', 0.045, 380);
  }

  public letterLink(step: number) {
    this.haptic(7);
    const base = 360 * Math.pow(1.08, Math.min(step, 8));
    this.playTone(base, 0.06, 'sine', 0.06);
  }

  public diffFound() {
    this.haptic(14);
    this.playTone(587.33, 0.1, 'sine', 0.07);
    this.playTone(880, 0.14, 'triangle', 0.065, undefined, 0.06);
  }

  public cardFlip() {
    this.haptic(7);
    this.playTone(300, 0.05, 'triangle', 0.05, 420);
  }

  public cardPlace() {
    this.haptic(9);
    this.playTone(380, 0.06, 'sine', 0.055, 290);
  }

  public sudokuPlace() {
    this.haptic(7);
    this.playTone(540, 0.05, 'sine', 0.05, 620);
  }

  public flowConnect() {
    this.haptic(13);
    this.playTone(480, 0.08, 'sine', 0.065, 720);
  }

  public matrixTone(step: number) {
    this.haptic(9);
    const scale = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99, 880];
    const freq = scale[step % scale.length];
    this.playTone(freq, 0.09, 'triangle', 0.065);
  }

  public win() {
    this.haptic(30);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.22, 'sine', 0.085, undefined, i * 0.09);
    });
  }
}

export const sound = new SoundEngine();
