// Synthesized Web Audio API sound engine for crisp, expressive indie game SFX.
// Respects user settings and never autoplays loudly on initial page load.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private soundEnabled = true;
  private musicEnabled = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = ctx.sampleRate * 1.0;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  public setSettings(soundEnabled: boolean, musicEnabled: boolean) {
    this.soundEnabled = soundEnabled;
    if (this.musicEnabled !== musicEnabled) {
      this.musicEnabled = musicEnabled;
      if (musicEnabled) {
        this.startAmbientMusic();
      } else {
        this.stopAmbientMusic();
      }
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    slideTo?: number,
    filterHz?: number
  ) {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    if (filterHz) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterHz, now);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private playFilteredNoise(
    duration: number,
    centerFreq: number,
    q: number,
    volume: number,
    delay = 0
  ) {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now);
    src.stop(now + duration + 0.02);
  }

  // --- Context-Aware Button & UI Sounds ---
  public playClick() {
    this.playTone(520, 0.05, 'triangle', 0.05, 0, 640);
  }

  public playNavClick() {
    // Soft warm wood-like tap for Back / Menu / Tabs
    this.playTone(390, 0.055, 'sine', 0.055, 0, 490);
  }

  public playStart() {
    // Energetic launch chime for Play / Start Level
    this.playTone(440, 0.08, 'triangle', 0.065, 0);
    this.playTone(587.33, 0.09, 'triangle', 0.07, 0.055);
    this.playTone(880, 0.14, 'triangle', 0.075, 0.11);
  }

  public playToggle() {
    // Crisp mechanical bubble blip for tools, swatches, settings switches
    this.playTone(620, 0.045, 'sine', 0.05, 0, 820);
  }

  public playReset() {
    // Crisp descending sweep for Reset / Undo / Clear
    this.playTone(660, 0.09, 'triangle', 0.055, 0, 290);
    this.playFilteredNoise(0.06, 1200, 1.5, 0.03, 0.01);
  }

  public playReveal() {
    // Sparkly discovery chime for hints, bonus quiz, clues
    this.playTone(784, 0.08, 'sine', 0.06, 0);
    this.playTone(1046.5, 0.1, 'sine', 0.065, 0.06);
    this.playTone(1318.5, 0.16, 'triangle', 0.065, 0.12);
  }

  public playTease() {
    // Playful cheeky chirp when Bila appears or roasts
    this.playTone(540, 0.06, 'triangle', 0.055, 0, 720);
    this.playTone(690, 0.07, 'triangle', 0.055, 0.07, 510);
  }

  public playRoast() {
    // Comical "ba-dum-tss" rimshot + playful giggle for Bila's drawing roast
    this.playTone(180, 0.07, 'triangle', 0.09, 0, 95);
    this.playTone(230, 0.08, 'triangle', 0.09, 0.12, 110);
    this.playFilteredNoise(0.24, 4800, 0.8, 0.065, 0.24);
    this.playTone(620, 0.07, 'sine', 0.05, 0.3, 840);
  }

  public playDrop() {
    // Tower block falling whistle + solid wood thud
    this.playTone(520, 0.12, 'sine', 0.045, 0, 220);
  }

  public playThud() {
    this.playTone(155, 0.09, 'triangle', 0.09, 0, 75);
    this.playFilteredNoise(0.045, 420, 1.2, 0.04, 0);
  }

  public playPerfect() {
    const notes = [659.25, 880, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.16, 'sine', 0.065, idx * 0.045);
    });
  }

  public playHeartLost() {
    this.playTone(240, 0.14, 'sawtooth', 0.05, 0, 130, 900);
    this.playTone(175, 0.2, 'triangle', 0.07, 0.09, 115);
  }

  // --- Gameplay Outcomes ---
  public playCorrect() {
    this.playTone(523.25, 0.11, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.16, 'triangle', 0.08, 0.08);
  }

  public playWrong() {
    this.playTone(260, 0.14, 'sawtooth', 0.045, 0, 190, 1100);
    this.playTone(195, 0.18, 'triangle', 0.06, 0.1);
  }

  public playCoin() {
    this.playTone(987.77, 0.08, 'sine', 0.06, 0);
    this.playTone(1318.51, 0.16, 'sine', 0.06, 0.065);
  }

  public playApplause(durationSec = 1.25) {
    if (!this.soundEnabled) return;
    const clapCount = 20;
    for (let i = 0; i < clapCount; i++) {
      const delay = (i / clapCount) * durationSec + Math.random() * 0.06;
      const freq = 950 + Math.random() * 1400;
      const envelope = i < 4 ? 0.035 : i > clapCount - 5 ? 0.03 : 0.055;
      this.playFilteredNoise(0.045 + Math.random() * 0.025, freq, 1.3, envelope, delay);
    }
  }

  public playCheer() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    fanfare.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.075, idx * 0.065);
    });
    // Warm chord swell
    this.playTone(523.25, 0.45, 'sine', 0.045, 0.32);
    this.playTone(783.99, 0.45, 'sine', 0.045, 0.32);
  }

  public playCry() {
    // Expressive comical "hwaa-waa-waa" descending sobs
    this.playTone(470, 0.24, 'triangle', 0.07, 0, 310);
    this.playTone(410, 0.24, 'triangle', 0.07, 0.26, 260);
    this.playTone(345, 0.38, 'triangle', 0.075, 0.52, 185);
  }

  public playMock() {
    // Classic playful "wah-wah-wah-waaaah" sad trombone mock
    this.playTone(392.0, 0.2, 'sawtooth', 0.045, 0, 378, 950);
    this.playTone(369.99, 0.2, 'sawtooth', 0.045, 0.23, 355, 900);
    this.playTone(349.23, 0.2, 'sawtooth', 0.045, 0.46, 336, 850);
    this.playTone(329.63, 0.52, 'sawtooth', 0.05, 0.69, 285, 780);
  }

  public playLevelUnlock() {
    this.playCheer();
    this.playApplause(1.2);
  }

  public playAchievement() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, 'triangle', 0.075, idx * 0.075);
    });
    this.playApplause(0.9);
  }

  public playGameOver() {
    // Randomly alternate between crying sobs & mocking sad trombone
    if (Math.random() < 0.5) {
      this.playCry();
    } else {
      this.playMock();
    }
  }

  public playPop() {
    this.playTone(420, 0.06, 'sine', 0.07, 0, 760);
  }

  public playBounce() {
    this.playTone(320, 0.05, 'square', 0.025, 0, 460);
  }

  public playKick() {
    this.playTone(140, 0.1, 'sine', 0.11, 0, 55);
  }

  public playGoal() {
    this.playCheer();
    this.playApplause(1.0);
  }

  public playBirthdayCelebration() {
    const notes = [392, 392, 440, 392, 523.25, 493.88, 392, 392, 440, 392, 587.33, 523.25];
    const delays = [0, 0.22, 0.42, 0.72, 1.02, 1.32, 1.75, 1.97, 2.17, 2.47, 2.77, 3.07];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.26, 'triangle', 0.075, delays[idx]);
    });
    this.playApplause(1.5);
  }

  private startAmbientMusic() {
    if (typeof window === 'undefined' || this.musicTimer !== null) return;
    const chords = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
    ];

    const playNextChord = () => {
      if (!this.musicEnabled) return;
      const ctx = this.getContext();
      if (!ctx) return;

      const chord = chords[this.musicStep % chords.length];
      this.musicStep++;

      chord.forEach((freq, idx) => {
        const now = ctx.currentTime + idx * 0.04;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0005, now);
        gain.gain.linearRampToValueAtTime(0.015, now + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + 2.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.7);
      });
    };

    playNextChord();
    this.musicTimer = window.setInterval(playNextChord, 2800);
  }

  public stopAmbientMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
