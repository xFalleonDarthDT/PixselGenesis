// Web Audio API synthesized retro RPG sound effects
class SoundManager {
  private ctx: AudioContext | null = null;
  private unlocked: boolean = false;
  public soundEnabled: boolean = true;
  public volume: number = 0.7;

  constructor() {
    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.unlocked = true;
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      };
      window.addEventListener('pointerdown', unlock, { once: true, capture: true });
      window.addEventListener('keydown', unlock, { once: true, capture: true });
    }
  }

  private init(forceUnlock = false) {
    if (forceUnlock) this.unlocked = true;
    if (!this.unlocked) return;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private gainLevel(mult: number): number {
    return Math.max(0.001, Math.min(1, this.volume) * mult);
  }

  playClick() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.init(true);
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(860, this.ctx.currentTime + 0.06);

    gain.gain.setValueAtTime(this.gainLevel(0.14), this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.07);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.07);
  }

  playSlash() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.init();
    if (!this.ctx) return;

    const bufferSize = Math.floor(this.ctx.sampleRate * 0.11);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1100 + Math.random() * 400, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(this.gainLevel(0.22), this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.11);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();
  }

  playFrost() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.init();
    if (!this.ctx) return;

    const notes = [880, 1175, 1568];
    notes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + i * 0.03);
      gain.gain.setValueAtTime(this.gainLevel(0.09), this.ctx!.currentTime + i * 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + i * 0.03 + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(this.ctx!.currentTime + i * 0.03);
      osc.stop(this.ctx!.currentTime + i * 0.03 + 0.19);
    });
  }

  playPunch() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(48, this.ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(this.gainLevel(0.2), this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playBell() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.init();
    if (!this.ctx) return;

    const freqs = [1046.5, 1318.5, 1567.98];
    freqs.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + idx * 0.05);
      gain.gain.setValueAtTime(this.gainLevel(0.11), this.ctx!.currentTime + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + idx * 0.05 + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(this.ctx!.currentTime + idx * 0.05);
      osc.stop(this.ctx!.currentTime + idx * 0.05 + 0.36);
    });
  }

  playSummon() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.init();
    if (!this.ctx) return;

    const notes = [330, 392, 523, 659, 784, 1046];
    notes.forEach((freq, index) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + index * 0.06);
      gain.gain.setValueAtTime(this.gainLevel(0.15), this.ctx!.currentTime + index * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + index * 0.06 + 0.24);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(this.ctx!.currentTime + index * 0.06);
      osc.stop(this.ctx!.currentTime + index * 0.06 + 0.25);
    });
  }

  playVictory() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.init();
    if (!this.ctx) return;

    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + idx * 0.11);
      gain.gain.setValueAtTime(this.gainLevel(0.14), this.ctx!.currentTime + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + idx * 0.11 + 0.52);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(this.ctx!.currentTime + idx * 0.11);
      osc.stop(this.ctx!.currentTime + idx * 0.11 + 0.55);
    });
  }

  playCoinBurst() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.init(true);
    if (!this.ctx) return;

    const sparkle = [1174.66, 1567.98, 1975.53, 2349.32, 2637.02];
    sparkle.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      const start = this.ctx!.currentTime + i * 0.045;
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, start + 0.14);
      gain.gain.setValueAtTime(this.gainLevel(0.12), start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(start);
      osc.stop(start + 0.23);
    });
  }
}

export const soundManager = new SoundManager();
