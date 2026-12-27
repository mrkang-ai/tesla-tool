/* ToolBoxAudio v3 — Global Procedural BGM + Layered SFX Engine (Web Audio API)
 * - 4 context-aware BGM themes: 'calm' (portal), 'focus' (tools), 'arcade' (games), 'zen' (mind/relax)
 * - 14 layered SFX presets with compression, filtering, and micro-randomization
 * - Zero external audio assets (fast load, offline-ready, 100% royalty-free)
 * - Respects header SFX mute toggle & separate BGM toggle (saved in localStorage)
 */
(function (global) {
  'use strict';

  let ctx = null;
  let master = null;
  let comp = null;
  let bgmGain = null;
  let bgmFilter = null;
  let noiseBuf = null;

  let bgmTimer = null;
  let bgmStep = 0;
  let bgmPlaying = false;
  let bgmTheme = null;
  let bgmVol = 0.18;

  try {
    const savedVol = parseFloat(localStorage.getItem('toolbox_bgm_volume'));
    if (!Number.isNaN(savedVol) && savedVol >= 0 && savedVol <= 1) bgmVol = savedVol;
  } catch (_) {}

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

  function isBGMEnabled() {
    try {
      return localStorage.getItem('toolbox_bgm_enabled') === 'true';
    } catch (_) {}
    return false;
  }

  function setBGMEnabledFlag(on) {
    try {
      localStorage.setItem('toolbox_bgm_enabled', on ? 'true' : 'false');
    } catch (_) {}
  }

  function autoTheme() {
    const p = (location.pathname || '').toLowerCase();
    if (p.includes('/tools/games/')) return 'arcade';
    if (p.includes('/tools/cat07-mind/')) return 'zen';
    if (p.includes('/tools/')) return 'focus';
    return 'calm';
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
      comp.release.value = 0.14;

      master = ctx.createGain();
      master.gain.value = 0.6;
      comp.connect(master);
      master.connect(ctx.destination);

      bgmFilter = ctx.createBiquadFilter();
      bgmFilter.type = 'lowpass';
      bgmFilter.frequency.value = 1800;
      bgmFilter.Q.value = 0.7;

      bgmGain = ctx.createGain();
      bgmGain.gain.value = bgmVol;
      bgmFilter.connect(bgmGain);
      bgmGain.connect(master);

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

  function playNoise(c, opts, dest) {
    if (!noiseBuf) return;
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const filter = c.createBiquadFilter();
    filter.type = opts.filterType || 'bandpass';
    filter.frequency.setValueAtTime(opts.freq || 1800, opts.t);
    if (opts.freqEnd) filter.frequency.exponentialRampToValueAtTime(opts.freqEnd, opts.t + opts.dur);
    filter.Q.value = opts.q || 1.2;

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, opts.t);
    g.gain.exponentialRampToValueAtTime(opts.gain || 0.2, opts.t + (opts.attack || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, opts.t + opts.dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(dest || comp);
    src.start(opts.t, Math.random() * 0.4, opts.dur + 0.02);
  }

  function playTone(c, opts, dest) {
    const osc = c.createOscillator();
    osc.type = opts.type || 'triangle';
    osc.frequency.setValueAtTime(opts.freq, opts.t);
    if (opts.freqEnd) osc.frequency.exponentialRampToValueAtTime(opts.freqEnd, opts.t + opts.dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, opts.t);
    g.gain.exponentialRampToValueAtTime(opts.gain || 0.2, opts.t + (opts.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, opts.t + opts.dur);
    osc.connect(g);
    g.connect(dest || comp);
    osc.start(opts.t);
    osc.stop(opts.t + opts.dur + 0.04);
  }

  /* -------------------------------------------------------------------
   * 1. Layered SFX Presets (14 sounds)
   * ------------------------------------------------------------------- */
  const presets = {
    click(c, t) {
      playTone(c, { t, type: 'triangle', freq: jitter(520, 0.06), freqEnd: 190, dur: 0.042, gain: 0.14, attack: 0.002 });
      playNoise(c, { t, filterType: 'bandpass', freq: jitter(2500, 0.1), dur: 0.02, gain: 0.07, q: 2.2 });
    },
    hover(c, t) {
      playTone(c, { t, type: 'sine', freq: jitter(880, 0.04), freqEnd: 960, dur: 0.025, gain: 0.035, attack: 0.003 });
    },
    toggle(c, t) {
      playTone(c, { t, type: 'sine', freq: 440, freqEnd: 660, dur: 0.06, gain: 0.11, attack: 0.003 });
      playTone(c, { t: t + 0.03, type: 'triangle', freq: 880, dur: 0.05, gain: 0.06, attack: 0.002 });
    },
    pop(c, t) {
      playTone(c, { t, type: 'sine', freq: jitter(320, 0.12), freqEnd: jitter(740, 0.1), dur: 0.075, gain: 0.18, attack: 0.003 });
      playNoise(c, { t, filterType: 'bandpass', freq: 2100, dur: 0.03, gain: 0.08, q: 1.5 });
    },
    score_tick(c, t) {
      playTone(c, { t, type: 'triangle', freq: jitter(1046.5, 0.03), freqEnd: 1318.5, dur: 0.065, gain: 0.11, attack: 0.002 });
    },
    level_up(c, t) {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        playTone(c, { t: t + i * 0.065, type: 'triangle', freq: f, dur: 0.24, gain: 0.13, attack: 0.005 });
      });
    },
    fanfare(c, t) {
      const notes = [
        [523.25, 0, 0.16], [659.25, 0.11, 0.16], [783.99, 0.22, 0.18],
        [1046.5, 0.34, 0.55], [659.25, 0.34, 0.55], [783.99, 0.34, 0.55]
      ];
      notes.forEach(([f, off, d]) => {
        playTone(c, { t: t + off, type: 'triangle', freq: f, dur: d, gain: 0.11, attack: 0.008 });
      });
    },
    game_over(c, t) {
      [392.0, 349.23, 311.13, 261.63].forEach((f, i) => {
        playTone(c, { t: t + i * 0.14, type: 'triangle', freq: f, freqEnd: f * 0.96, dur: 0.26, gain: 0.16, attack: 0.008 });
      });
    },
    coin_flip(c, t) {
      playTone(c, { t, type: 'sine', freq: jitter(2650, 0.04), freqEnd: 2580, dur: 0.42, gain: 0.18, attack: 0.002 });
      playTone(c, { t, type: 'sine', freq: jitter(3980, 0.04), freqEnd: 3910, dur: 0.28, gain: 0.10, attack: 0.002 });
      playTone(c, { t: t + 0.015, type: 'triangle', freq: jitter(1320, 0.05), dur: 0.18, gain: 0.10, attack: 0.003 });
      playNoise(c, { t, filterType: 'highpass', freq: 3200, dur: 0.09, gain: 0.07, q: 1.0 });
    },
    cookie_crack(c, t) {
      playNoise(c, { t, filterType: 'bandpass', freq: jitter(3100, 0.12), freqEnd: 1400, dur: 0.07, gain: 0.34, q: 1.4 });
      playNoise(c, { t: t + 0.042, filterType: 'bandpass', freq: jitter(4200, 0.15), freqEnd: 1900, dur: 0.055, gain: 0.24, q: 1.8 });
      playNoise(c, { t: t + 0.09, filterType: 'bandpass', freq: jitter(2500, 0.12), freqEnd: 900, dur: 0.09, gain: 0.16, q: 1.1 });
      playTone(c, { t: t + 0.005, type: 'triangle', freq: 240, freqEnd: 95, dur: 0.08, gain: 0.14 });
    },
    electric_zap(c, t) {
      playTone(c, { t, type: 'sawtooth', freq: jitter(190, 0.1), freqEnd: 85, dur: 0.16, gain: 0.14, attack: 0.002 });
      playNoise(c, { t, filterType: 'bandpass', freq: jitter(4800, 0.15), freqEnd: 1600, dur: 0.14, gain: 0.32, q: 1.6 });
      playNoise(c, { t: t + 0.055, filterType: 'highpass', freq: 3600, dur: 0.08, gain: 0.22, q: 1.0 });
      playTone(c, { t: t + 0.02, type: 'square', freq: jitter(1280, 0.12), freqEnd: 420, dur: 0.07, gain: 0.06, attack: 0.001 });
    },
    glass_crack(c, t) {
      playTone(c, { t, type: 'triangle', freq: jitter(160, 0.1), freqEnd: 48, dur: 0.11, gain: 0.28, attack: 0.002 });
      playNoise(c, { t, filterType: 'highpass', freq: 2600, dur: 0.18, gain: 0.34, q: 0.8 });
      playTone(c, { t: t + 0.015, type: 'sine', freq: jitter(3400, 0.18), freqEnd: 2900, dur: 0.22, gain: 0.09, attack: 0.001 });
      playTone(c, { t: t + 0.045, type: 'sine', freq: jitter(4800, 0.2), freqEnd: 4100, dur: 0.16, gain: 0.07, attack: 0.001 });
    },
    success(c, t) {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playTone(c, { t: t + i * 0.055, type: 'sine', freq: f, dur: 0.34, gain: 0.11, attack: 0.008 });
      });
    },
    error(c, t) {
      playTone(c, { t, type: 'triangle', freq: 220, freqEnd: 175, dur: 0.16, gain: 0.18 });
      playTone(c, { t: t + 0.09, type: 'triangle', freq: 165, freqEnd: 130, dur: 0.22, gain: 0.16 });
    }
  };

  /* -------------------------------------------------------------------
   * 2. Procedural Ambient & Game BGM Loops (4 themes)
   * ------------------------------------------------------------------- */
  const BGM_THEMES = {
    // Portal: warm Rhodes-like ambient chords (Fmaj7 - Em7 - Dm7 - Cmaj7)
    calm: {
      intervalMs: 2400,
      filterHz: 1500,
      chords: [
        [174.61, 220.0, 261.63, 329.63],
        [164.81, 196.0, 246.94, 293.66],
        [146.83, 174.61, 220.0, 261.63],
        [130.81, 164.81, 196.0, 246.94]
      ],
      tick(c, t, step, th) {
        const ch = th.chords[step % th.chords.length];
        ch.forEach((f, i) => {
          playTone(c, { t: t + i * 0.06, type: 'sine', freq: f, dur: 2.35, gain: i === 0 ? 0.14 : 0.075, attack: 0.35 }, bgmFilter);
        });
        // Soft sparkle bell on top
        const bell = ch[3] * 2;
        playTone(c, { t: t + 1.15, type: 'sine', freq: bell, dur: 1.0, gain: 0.04, attack: 0.04 }, bgmFilter);
      }
    },
    // Utility tools: minimal lo-fi pulse (Am9 - Fmaj7 - Cmaj7 - G6)
    focus: {
      intervalMs: 1800,
      filterHz: 1200,
      chords: [
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [130.81, 196.0, 246.94, 329.63],
        [196.0, 246.94, 293.66, 329.63]
      ],
      tick(c, t, step, th) {
        const ch = th.chords[step % th.chords.length];
        ch.forEach((f, i) => {
          playTone(c, { t: t + i * 0.04, type: 'triangle', freq: f, dur: 1.75, gain: i === 0 ? 0.11 : 0.055, attack: 0.25 }, bgmFilter);
        });
      }
    },
    // Arcade / Games: bright upbeat marimba/pluck groove (116 BPM eighth-note steps)
    arcade: {
      intervalMs: 260,
      filterHz: 2600,
      melody: [523.25, 0, 659.25, 783.99, 0, 659.25, 587.33, 523.25, 440.0, 0, 523.25, 659.25, 0, 783.99, 659.25, 587.33],
      bass: [130.81, 130.81, 196.0, 196.0, 174.61, 174.61, 196.0, 146.83],
      tick(c, t, step, th) {
        const m = th.melody[step % th.melody.length];
        if (m > 0) {
          playTone(c, { t, type: 'triangle', freq: m, dur: 0.18, gain: 0.12, attack: 0.005 }, bgmFilter);
        }
        if (step % 2 === 0) {
          const b = th.bass[Math.floor(step / 2) % th.bass.length];
          playTone(c, { t, type: 'sine', freq: b, dur: 0.24, gain: 0.13, attack: 0.008 }, bgmFilter);
        }
        if (step % 4 === 2) {
          playNoise(c, { t, filterType: 'highpass', freq: 5200, dur: 0.04, gain: 0.035, q: 1.0 }, bgmFilter);
        }
      }
    },
    // Mind / Relax: serene singing-bowl harmonic shimmer
    zen: {
      intervalMs: 3600,
      filterHz: 1100,
      notes: [174.61, 261.63, 220.0, 329.63],
      tick(c, t, step, th) {
        const f = th.notes[step % th.notes.length];
        playTone(c, { t, type: 'sine', freq: f, dur: 3.5, gain: 0.12, attack: 0.6 }, bgmFilter);
        playTone(c, { t: t + 0.05, type: 'sine', freq: f * 1.5, dur: 3.2, gain: 0.05, attack: 0.8 }, bgmFilter);
      }
    }
  };

  function updateBGMButtons() {
    document.querySelectorAll('.bgm-toggle-btn, #header-bgm-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', bgmPlaying ? 'true' : 'false');
      btn.classList.toggle('is-bgm-playing', bgmPlaying);
      btn.title = bgmPlaying
        ? `배경음악 끄기 (${bgmTheme || autoTheme()})`
        : `배경음악 켜기 (${autoTheme()})`;
      const dot = btn.querySelector('.bgm-dot');
      if (dot) dot.classList.toggle('hidden', !bgmPlaying);
    });
  }

  function stopBGM(keepPref) {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
    bgmPlaying = false;
    if (!keepPref) setBGMEnabledFlag(false);
    updateBGMButtons();
  }

  function startBGM(themeName) {
    const thName = BGM_THEMES[themeName] ? themeName : autoTheme();
    const th = BGM_THEMES[thName];
    const c = ensure();
    if (!c) return false;

    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }

    bgmTheme = thName;
    bgmPlaying = true;
    bgmStep = 0;
    bgmFilter.frequency.setTargetAtTime(th.filterHz, c.currentTime, 0.25);
    bgmGain.gain.setTargetAtTime(bgmVol, c.currentTime, 0.2);
    setBGMEnabledFlag(true);

    const runStep = () => {
      if (!bgmPlaying || !ctx) return;
      try {
        th.tick(ctx, ctx.currentTime + 0.02, bgmStep++, th);
      } catch (_) {}
    };
    runStep();
    bgmTimer = setInterval(runStep, th.intervalMs);
    updateBGMButtons();
    return true;
  }

  function toggleBGM(themeName) {
    if (bgmPlaying) {
      stopBGM(false);
      return false;
    }
    return startBGM(themeName || autoTheme());
  }

  function setBGMVolume(v) {
    const vol = Math.max(0, Math.min(1, Number(v) || 0));
    bgmVol = vol;
    try { localStorage.setItem('toolbox_bgm_volume', String(vol)); } catch (_) {}
    if (bgmGain && ctx) bgmGain.gain.setTargetAtTime(bgmVol, ctx.currentTime, 0.1);
  }

  // Resume BGM gently after first user interaction if user previously enabled it
  let autoResumed = false;
  function tryAutoResume() {
    if (autoResumed) return;
    if (isBGMEnabled() && !bgmPlaying) {
      autoResumed = true;
      startBGM(autoTheme());
    }
  }
  document.addEventListener('pointerdown', tryAutoResume, { once: true, passive: true });
  document.addEventListener('keydown', tryAutoResume, { once: true, passive: true });

  // Bind any .bgm-toggle-btn / #header-bgm-btn dynamically (header loads asynchronously)
  document.addEventListener('click', (e) => {
    const bgmBtn = e.target.closest('#header-bgm-btn, .bgm-toggle-btn');
    if (bgmBtn) {
      e.preventDefault();
      toggleBGM();
      return;
    }
    const sfxEl = e.target.closest('.fw-btn-primary, .tb-btn-primary, .preset-chip, .nep-card');
    if (sfxEl) {
      api.play('click');
    }
  });

  // Pause BGM cleanly when tab is hidden, resume when visible
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !bgmGain) return;
    bgmGain.gain.setTargetAtTime(document.hidden ? 0.0001 : bgmVol, ctx.currentTime, 0.15);
  });

  // Sync button state after header injection
  setTimeout(updateBGMButtons, 600);
  setTimeout(updateBGMButtons, 1800);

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
    startBGM,
    stopBGM,
    toggleBGM,
    setBGMVolume,
    isBGMPlaying: () => bgmPlaying,
    currentTheme: () => bgmTheme || autoTheme(),
    presets: Object.keys(presets),
    themes: Object.keys(BGM_THEMES),
    unlock: ensure
  };

  global.ToolBoxAudio = api;
})(window);
