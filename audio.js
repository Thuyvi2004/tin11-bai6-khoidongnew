/**
 * Christmas Warm-up Game - Web Audio API Synthesizer
 * Zero external dependencies, 100% offline ready!
 */

class SoundSystem {
  constructor() {
    this.ctx = null;
    this.bgmPlaying = true;
    this.bgmLoopTimer = null;
    this.currentNoteIndex = 0;
    this.musicVolume = 0.35;
    this.sfxVolume = 0.5;
    this.isMuted = false;

    // Custom Audio Element for external MP3 background music
    this.bgmAudio = document.getElementById('bgmAudio');
    if (!this.bgmAudio) {
      this.bgmAudio = new Audio('assets/bgm.mp3');
      this.bgmAudio.id = 'bgmAudio';
    }
    this.bgmAudio.loop = true;
    this.bgmAudio.volume = this.musicVolume;
    this.bgmAudio.preload = 'auto';
    this.hasCustomBgm = true;

    this.bgmAudio.addEventListener('error', () => {
      console.warn("assets/bgm.mp3 error or not found, using synthesizer fallback.");
      this.hasCustomBgm = false;
    });

    // Auto-start music as soon as user opens or interacts with the page
    this.setupAutoPlay();
  }

  setupAutoPlay() {
    const attemptPlay = () => {
      if (!this.bgmPlaying || this.isMuted) return;
      this.init();
      if (this.hasCustomBgm && this.bgmAudio) {
        this.bgmAudio.volume = this.isMuted ? 0 : this.musicVolume;
        if (this.bgmAudio.paused) {
          const p = this.bgmAudio.play();
          if (p !== undefined) {
            p.then(() => {
              this.updateStatusUI(true);
            }).catch(() => {
              // If browser autoplay policy blocks, start instantly on any user interaction
              const onUserGesture = () => {
                if (this.bgmPlaying && !this.isMuted && this.bgmAudio && this.bgmAudio.paused) {
                  this.init();
                  this.bgmAudio.play().then(() => {
                    this.updateStatusUI(true);
                  }).catch(() => {});
                }
              };
              ['pointerdown', 'mousedown', 'keydown', 'touchstart', 'click'].forEach(evt => {
                window.addEventListener(evt, onUserGesture, { capture: true });
              });
            });
          }
        }
      } else {
        this.playNextNote();
      }
    };

    attemptPlay();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', attemptPlay);
    }
    window.addEventListener('load', attemptPlay);
  }

  updateStatusUI(isOn) {
    const status = document.getElementById('musicStatus');
    if (status) {
      status.innerText = isOn ? 'Đang bật' : 'Đang tắt';
      status.className = isOn ? 'setting-status status-on' : 'setting-status status-off';
    }
  }

  loadCustomAudioFile(file) {
    if (!file) return;
    try {
      const fileUrl = URL.createObjectURL(file);
      this.bgmAudio.src = fileUrl;
      this.hasCustomBgm = true;
      if (this.bgmPlaying) {
        this.stopSynthesizedBgm();
        this.bgmAudio.currentTime = 0;
        this.bgmAudio.play().catch(e => console.warn(e));
      }
      return true;
    } catch (e) {
      console.warn("Error loading audio file:", e);
      return false;
    }
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Play a soft Christmas music-box bell tone
  playBell(freq, duration = 0.8, gainVal = 0.3) {
    if (this.isMuted || !this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      // Fundamental frequency
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      // Bell overtone for sweet chime timbre
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2.756, now);

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(gainVal * this.musicVolume, now + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + duration);
      osc2.stop(now + duration);
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  // Jingle Bells & We Wish You a Merry Christmas Melody Notes
  getMelody() {
    // Note frequencies (Hz)
    const C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392.00, A4 = 440.00, B4 = 493.88;
    const C5 = 523.25, D5 = 587.33, E5 = 659.25, G5 = 783.99, Fs4 = 369.99;

    // Format: [freq, durationInBeats]
    return [
      // "Jingle bells, jingle bells, jingle all the way"
      [E4, 1], [E4, 1], [E4, 2],
      [E4, 1], [E4, 1], [E4, 2],
      [E4, 1], [G4, 1], [C4, 1.5], [D4, 0.5], [E4, 3], [0, 1],
      // "Oh what fun it is to ride in a one horse open sleigh"
      [F4, 1], [F4, 1], [F4, 1.5], [F4, 0.5], [F4, 1], [E4, 1], [E4, 1], [E4, 0.5], [E4, 0.5],
      [E4, 1], [D4, 1], [D4, 1], [E4, 1], [D4, 2], [G4, 2],
      // "Jingle bells, jingle bells, jingle all the way"
      [E4, 1], [E4, 1], [E4, 2],
      [E4, 1], [E4, 1], [E4, 2],
      [E4, 1], [G4, 1], [C4, 1.5], [D4, 0.5], [E4, 3], [0, 1],
      // "Oh what fun it is to ride in a one horse open sleigh (end phrase)"
      [F4, 1], [F4, 1], [F4, 1.5], [F4, 0.5], [F4, 1], [E4, 1], [E4, 1], [E4, 0.5], [E4, 0.5],
      [G4, 1], [G4, 1], [F4, 1], [D4, 1], [C4, 3], [0, 2],

      // "We wish you a merry Christmas"
      [D4, 1],
      [G4, 1], [G4, 0.5], [A4, 0.5], [G4, 0.5], [Fs4, 0.5],
      [E4, 1], [E4, 1], [E4, 1],
      [A4, 1], [A4, 0.5], [B4, 0.5], [A4, 0.5], [G4, 0.5],
      [Fs4, 1], [D4, 1], [D4, 1],
      [B4, 1], [B4, 0.5], [C5, 0.5], [B4, 0.5], [A4, 0.5],
      [G4, 1], [E4, 1], [D4, 0.5], [D4, 0.5],
      [E4, 1], [A4, 1], [Fs4, 1],
      [G4, 2], [0, 2]
    ];
  }

  startBGM() {
    this.init();
    this.bgmPlaying = true;
    this.updateStatusUI(true);

    if (this.hasCustomBgm && this.bgmAudio && this.bgmAudio.src) {
      this.bgmAudio.volume = this.isMuted ? 0 : this.musicVolume;
      if (this.bgmAudio.paused) {
        this.bgmAudio.play().catch(e => {
          console.warn("Custom audio play error, falling back to synth:", e);
          this.currentNoteIndex = 0;
          this.playNextNote();
        });
      }
    } else {
      this.currentNoteIndex = 0;
      this.playNextNote();
    }
  }

  stopBGM() {
    this.bgmPlaying = false;
    this.updateStatusUI(false);
    if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
    this.stopSynthesizedBgm();
  }

  stopSynthesizedBgm() {
    if (this.bgmLoopTimer) {
      clearTimeout(this.bgmLoopTimer);
      this.bgmLoopTimer = null;
    }
  }

  toggleBGM() {
    if (this.bgmPlaying) {
      this.stopBGM();
      return false;
    } else {
      this.startBGM();
      return true;
    }
  }

  playNextNote() {
    if (!this.bgmPlaying) return;

    const melody = this.getMelody();
    if (this.currentNoteIndex >= melody.length) {
      this.currentNoteIndex = 0;
    }

    const [freq, beats] = melody[this.currentNoteIndex];
    const beatDurationMs = 380; // Gentle soothing tempo
    const durationMs = beats * beatDurationMs;

    if (freq > 0) {
      this.playBell(freq, durationMs / 1000 * 1.5, 0.28);
    }

    this.currentNoteIndex++;
    this.bgmLoopTimer = setTimeout(() => {
      this.playNextNote();
    }, durationMs);
  }

  // SFX: Box Click & Magical Unboxing Sound
  playBoxOpen() {
    this.init();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Pop sound
    const popOsc = this.ctx.createOscillator();
    const popGain = this.ctx.createGain();
    popOsc.type = 'triangle';
    popOsc.frequency.setValueAtTime(280, now);
    popOsc.frequency.exponentialRampToValueAtTime(700, now + 0.08);
    popGain.gain.setValueAtTime(0.4 * this.sfxVolume, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    popOsc.connect(popGain);
    popGain.connect(this.ctx.destination);
    popOsc.start(now);
    popOsc.stop(now + 0.12);

    // Chime sparkle glissando
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    notes.forEach((freq, idx) => {
      const delay = idx * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(0.3 * this.sfxVolume, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.4);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.45);
    });
  }

  // SFX: Power Box Fanfare
  playPowerFanfare() {
    this.init();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const chords = [
      { freqs: [392.00, 523.25, 659.25], time: 0 },
      { freqs: [440.00, 587.33, 698.46], time: 0.15 },
      { freqs: [523.25, 659.25, 783.99, 1046.50], time: 0.32 }
    ];

    chords.forEach(c => {
      c.freqs.forEach(f => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + c.time);
        gain.gain.setValueAtTime(0, now + c.time);
        gain.gain.linearRampToValueAtTime(0.25 * this.sfxVolume, now + c.time + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + c.time + 0.6);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + c.time);
        osc.stop(now + c.time + 0.65);
      });
    });
  }

  // SFX: Question Reveal Chime
  playQuestionChime() {
    this.init();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [587.33, 739.99, 880.00, 1174.66];
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.25 * this.sfxVolume, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.5);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.55);
    });
  }

  // SFX: Victory Celebration
  playVictoryCheer() {
    this.init();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const melody = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50];
    melody.forEach((freq, idx) => {
      const delay = idx * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(0.3 * this.sfxVolume, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.5);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.55);
    });
  }

  playShuffleSound() {
    this.playQuestionChime();
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.bgmAudio) {
      this.bgmAudio.muted = this.isMuted;
      this.bgmAudio.volume = this.isMuted ? 0 : this.musicVolume;
    }
    return this.isMuted;
  }
}

// Global Sound Instance
window.soundSystem = new SoundSystem();
