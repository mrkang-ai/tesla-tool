/* ToolBoxAudio v2 — Layered Procedural SFX Engine (Web Audio API)
 * Replaces flat single-oscillator beeps with filtered, compressed, slightly
 * randomized layered audio that respects the global header sound toggle.
 */
(function (global) {
  'use strict';

  let ctx = null;
  let master = null;
  let comp = null;
  let noiseBuf = null;

  function isMuted() {
    try {
      const v = localStorage.getItem('toolbox_sound_enabled');
      if (v === 'false' || v === '0') return true;
      if (window.SoundFX && typeof window.SoundFX.isMuted === 'function') {
        return !!window.SoundFX.isMuted();
      }
    } catch (_) {}
    return false;
  }

  function ensure() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.003;
      comp.release.value = 0.12;
      master = ctx.createGain();
      master.gain.value = 0.55;
      comp.connect(master);
      master.connect(ctx.destination);

      // Shared 1.2s white noise buffer for cracks, zaps, air bursts
      const len = Math.floor(ctx.sampleRate * 1.2);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function jitter(base, pct) {
    return base * (1 + (Math.random() * 2 - 1) * (pct || 0.05));
  }

  function playNoise(c, opts) {
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const filter = c.createBiquadFilter();
    filter.type = opts.filterType || 'bandpass';
    filter.frequency.setValueAtTime(opts.freq || 1800, opts.t);
    if (opts.freqEnd) filter.frequency.exponentialRampToValueAtTime(opts.freqEnd, opts.t + opts.dur);
    filter.Q.value = opts.q || 1.2;

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, opts.t);
    g.gain.exponentialRampToValueAtTime(opts.gain || 0.25, opts.t + (opts.attack || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, opts.t + opts.dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(comp);
    src.start(opts.t, Math.random() * 0.4, opts.dur + 0.02);
  }

  function playTone(c, opts) {
    const osc = c.createOscillator();
    osc.type = opts.type || 'triangle';
    osc.frequency.setValueAtTime(opts.freq, opts.t);
    if (opts.freqEnd) osc.frequency.exponentialRampToValueAtTime(opts.freqEnd, opts.t + opts.dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, opts.t);
    g.gain.exponentialRampToValueAtTime(opts.gain || 0.2, opts.t + (opts.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, opts.t + opts.dur);
    osc.connect(g);
    g.connect(comp);
    osc.start(opts.t);
    osc.stop(opts.t + opts.dur + 0.03);
  }

  const presets = {
    click(c, t) {
      playTone(c, { t, type: 'triangle', freq: jitter(520, 0.08), freqEnd: 180, dur: 0.045, gain: 0.16, attack: 0.002 });
      playNoise(c, { t, filterType: 'bandpass', freq: jitter(2400, 0.1), dur: 0.025, gain: 0.09, q: 2.2 });
    },
    coin_flip(c, t) {
      // Metallic ring + subtle air whoosh + double bounce
      playTone(c, { t, type: 'sine', freq: jitter(2650, 0.04), freqEnd: 2580, dur: 0.42, gain: 0.18, attack: 0.002 });
      playTone(c, { t, type: 'sine', freq: jitter(3980, 0.04), freqEnd: 3910, dur: 0.28, gain: 0.10, attack: 0.002 });
      playTone(c, { t: t + 0.015, type: 'triangle', freq: jitter(1320, 0.05), dur: 0.18, gain: 0.10, attack: 0.003 });
      playNoise(c, { t, filterType: 'highpass', freq: 3200, dur: 0.09, gain: 0.07, q: 1.0 });
    },
    cookie_crack(c, t) {
      // Crisp layered wafer snaps (3 micro-bursts)
      playNoise(c, { t, filterType: 'bandpass', freq: jitter(3100, 0.12), freqEnd: 1400, dur: 0.07, gain: 0.34, q: 1.4 });
      playNoise(c, { t: t + 0.042, filterType: 'bandpass', freq: jitter(4200, 0.15), freqEnd: 1900, dur: 0.055, gain: 0.24, q: 1.8 });
      playNoise(c, { t: t + 0.09, filterType: 'bandpass', freq: jitter(2500, 0.12), freqEnd: 900, dur: 0.09, gain: 0.16, q: 1.1 });
      playTone(c, { t: t + 0.005, type: 'triangle', freq: 240, freqEnd: 95, dur: 0.08, gain: 0.14 });
    },
    electric_zap(c, t) {
      // Crisp electric racket arc: modulated sawtooth + crackling high-pass bursts
      playTone(c, { t, type: 'sawtooth', freq: jitter(190, 0.1), freqEnd: 85, dur: 0.16, gain: 0.14, attack: 0.002 });
      playNoise(c, { t, filterType: 'bandpass', freq: jitter(4800, 0.15), freqEnd: 1600, dur: 0.14, gain: 0.32, q: 1.6 });
      playNoise(c, { t: t + 0.055, filterType: 'highpass', freq: 3600, dur: 0.08, gain: 0.22, q: 1.0 });
      playTone(c, { t: t + 0.02, type: 'square', freq: jitter(1280, 0.12), freqEnd: 420, dur: 0.07, gain: 0.06, attack: 0.001 });
    },
    glass_crack(c, t) {
      // Impact thud + sharp crystalline shards
      playTone(c, { t, type: 'triangle', freq: jitter(160, 0.1), freqEnd: 48, dur: 0.11, gain: 0.28, attack: 0.002 });
      playNoise(c, { t, filterType: 'highpass', freq: 2600, dur: 0.18, gain: 0.34, q: 0.8 });
      playTone(c, { t: t + 0.015, type: 'sine', freq: jitter(3400, 0.18), freqEnd: 2900, dur: 0.22, gain: 0.09, attack: 0.001 });
      playTone(c, { t: t + 0.045, type: 'sine', freq: jitter(4800, 0.2), freqEnd: 4100, dur: 0.16, gain: 0.07, attack: 0.001 });
    },
    success(c, t) {
      // Warm major-9th triad chime
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playTone(c, { t: t + i * 0.055, type: 'sine', freq: f, dur: 0.34, gain: 0.11, attack: 0.008 });
      });
    },
    error(c, t) {
      playTone(c, { t, type: 'triangle', freq: 220, freqEnd: 175, dur: 0.16, gain: 0.18 });
      playTone(c, { t: t + 0.09, type: 'triangle', freq: 165, freqEnd: 130, dur: 0.22, gain: 0.16 });
    }
  };

  const api = {
    play(name) {
      if (isMuted()) return false;
      const fn = presets[name];
      if (!fn) return false;
      const c = ensure();
      if (!c) return false;
      try {
        fn(c, c.currentTime + 0.005);
        return true;
      } catch (_) {
        return false;
      }
    },
    presets: Object.keys(presets),
    unlock: ensure
  };

  global.ToolBoxAudio = api;
})(window);
