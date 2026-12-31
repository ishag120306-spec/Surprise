// Soft romantic Web Audio ambient synth + multi-track MP3 playlist auto-fallback + SFX

const CHORD_PROGRESSION = [
  [261.63, 329.63, 392.0, 493.88, 587.33],
  [220.0, 261.63, 329.63, 392.0, 493.88],
  [174.61, 220.0, 261.63, 329.63, 392.0],
  [196.0, 246.94, 293.66, 392.0, 440.0],
];

const SPARKLE_NOTES = [523.25, 659.25, 783.99, 987.77, 1046.5, 1174.66];

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.mode = 'ambient'; // 'ambient' | 'custom'
    this.availableTracks = [];
    this.currentTrackIndex = 0;
    this.customAudio = null;
    this.chordTimer = null;
    this.chordIndex = 0;
    this.playlistChecked = false;
    this.onTrackChange = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.34;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  async checkPlaylist(playlist = []) {
    if (this.playlistChecked) {
      return this.availableTracks;
    }
    this.playlistChecked = true;
    const found = [];

    for (const track of playlist) {
      if (!track?.src) continue;
      try {
        const res = await fetch(track.src, { method: 'HEAD' });
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.startsWith('audio/')) {
          found.push(track);
        }
      } catch {
        // Skip missing track cleanly
      }
    }

    this.availableTracks = found;
    this.mode = found.length > 0 ? 'custom' : 'ambient';
    return found;
  }

  getCurrentTrackInfo(fallbackTitle = 'Midnight Starlight (Ambient)') {
    if (this.mode === 'custom' && this.availableTracks.length > 0) {
      const t = this.availableTracks[this.currentTrackIndex % this.availableTracks.length];
      return {
        mode: 'custom',
        title: t.artist ? `${t.title} — ${t.artist}` : t.title,
        shortTitle: t.title,
        trackCount: this.availableTracks.length,
      };
    }
    return {
      mode: 'ambient',
      title: fallbackTitle,
      shortTitle: 'Ambient',
      trackCount: 0,
    };
  }

  playTrackAt(index) {
    if (this.availableTracks.length === 0) return false;
    this.currentTrackIndex =
      ((index % this.availableTracks.length) + this.availableTracks.length) %
      this.availableTracks.length;
    const track = this.availableTracks[this.currentTrackIndex];

    this.stopAmbientLoop();

    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio.src = '';
    } else {
      this.customAudio = new Audio();
      this.customAudio.addEventListener('ended', () => {
        if (this.availableTracks.length > 1) {
          this.nextTrack();
        } else {
          this.customAudio.currentTime = 0;
          this.customAudio.play().catch(() => {});
        }
      });
    }

    this.customAudio.src = track.src;
    this.customAudio.loop = this.availableTracks.length === 1;
    this.customAudio.volume = 0.52;
    this.customAudio.muted = this.isMuted;

    this.customAudio.play().catch(() => {
      // Fallback cleanly to ambient if browser blocks or decode fails
      this.mode = 'ambient';
      this.startAmbientLoop();
      this.onTrackChange?.(this.getCurrentTrackInfo());
    });

    this.mode = 'custom';
    this.onTrackChange?.(this.getCurrentTrackInfo());
    return true;
  }

  nextTrack() {
    if (this.availableTracks.length < 2) return null;
    this.isMuted = false;
    this.playTrackAt(this.currentTrackIndex + 1);
    return this.getCurrentTrackInfo();
  }

  async start(playlist = [], fallbackTitle = 'Midnight Starlight (Ambient)') {
    this.ensureContext();
    await this.checkPlaylist(playlist);
    this.isPlaying = true;
    this.isMuted = false;

    if (this.availableTracks.length > 0) {
      this.playTrackAt(this.currentTrackIndex);
    } else {
      this.mode = 'ambient';
      this.startAmbientLoop();
    }
    return this.getCurrentTrackInfo(fallbackTitle);
  }

  startAmbientLoop() {
    if (this.chordTimer) return;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(
        this.isMuted ? 0 : 0.34,
        this.ctx.currentTime + 0.8
      );
    }
    this.playWarmChord();
    this.chordTimer = window.setInterval(() => {
      if (this.isPlaying && !this.isMuted && this.mode === 'ambient') {
        this.playWarmChord();
      }
    }, 4600);
  }

  stopAmbientLoop() {
    if (this.chordTimer) {
      clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
  }

  playWarmChord() {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isMuted) return;

    const chord = CHORD_PROGRESSION[this.chordIndex % CHORD_PROGRESSION.length];
    this.chordIndex += 1;
    const now = ctx.currentTime;

    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = idx < 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx % 2 === 0 ? -1 : 1) * 3.5, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1150, now);

      const startAt = now + idx * 0.24;
      const peak = idx === 0 ? 0.14 : 0.065;

      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(peak, startAt + 1.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 5.1);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startAt);
      osc.stop(startAt + 5.3);
    });

    if (Math.random() > 0.25) {
      const bellFreq = chord[chord.length - 1] * 2;
      const bellOsc = ctx.createOscillator();
      const bellGain = ctx.createGain();
      const bellTime = now + 1.8 + Math.random() * 1.4;
      bellOsc.type = 'sine';
      bellOsc.frequency.setValueAtTime(bellFreq, bellTime);
      bellGain.gain.setValueAtTime(0.0001, bellTime);
      bellGain.gain.exponentialRampToValueAtTime(0.04, bellTime + 0.06);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, bellTime + 2.4);
      bellOsc.connect(bellGain);
      bellGain.connect(this.masterGain);
      bellOsc.start(bellTime);
      bellOsc.stop(bellTime + 2.6);
    }
  }

  toggleMute() {
    if (!this.isPlaying) return false;
    this.isMuted = !this.isMuted;

    if (this.customAudio && this.mode === 'custom') {
      this.customAudio.muted = this.isMuted;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(this.isMuted ? 0 : 0.34, now + 0.35);
    }
    return this.isMuted;
  }

  playSparkle(high = false) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const notes = high ? SPARKLE_NOTES.slice(2) : SPARKLE_NOTES.slice(0, 4);
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.075;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.055, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 1.1);
    });
  }

  playFireworkBloom() {
    if (this.isMuted || !this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(110, now + 0.42);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  dispose() {
    this.stopAmbientLoop();
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const audioEngine = new AudioEngine();
