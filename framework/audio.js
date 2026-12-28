/* ToolBoxAudio v4 — Unified Audio Mixer (BGM + Game BGM + SFX)
 * - Single speaker button in header opens a clean Light/Dark Audio Mixer popover
 * - 3 independent channels with toggle + volume slider (persisted in localStorage):
 *     1. bgm      (배경음악: calm / focus / zen)
 *     2. gameBgm  (게임 음악: arcade)
 *     3. sfx      (효과음: 14 layered procedural SFX presets)
 * - Zero external audio assets (fast load, offline-ready, 100% royalty-free)
 */
(function (global) {
  'use strict';

  const LS = {
    bgmOn: 'toolbox_bgm_enabled',
    bgmVol: 'toolbox_bgm_volume',
    gameOn: 'toolbox_game_bgm_enabled',
    gameVol: 'toolbox_game_bgm_volume',
    sfxOn: 'toolbox_sound_enabled',
    sfxVol: 'toolbox_sfx_volume'
  };

  function readBool(key, defVal) {
    try {
      const v = localStorage.getItem(key);
      if (v === 'true' || v === '1') return true;
      if (v === 'false' || v === '0') return false;
    } catch (_) {}
    return defVal;
  }

  function readNum(key, defVal) {
    try {
      const v = parseFloat(localStorage.getItem(key));
      if (!Number.isNaN(v) && v >= 0 && v <= 1) return v;
    } catch (_) {}
    return defVal;
  }

  function write(key, val) {
    try { localStorage.setItem(key, String(val)); } catch (_) {}
  }

  const state = {
    bgmEnabled: readBool(LS.bgmOn, false),
    bgmVol: readNum(LS.bgmVol, 0.55),
    gameEnabled: readBool(LS.gameOn, true),
    gameVol: readNum(LS.gameVol, 0.55),
    sfxEnabled: readBool(LS.sfxOn, true),
    sfxVol: readNum(LS.sfxVol, 0.75)
  };

  let ctx = null;
  let master = null;
  let comp = null;
  let sfxGain = null;
  let bgmGain = null;
  let bgmFilter = null;
  let noiseBuf = null;

  let bgmTimer = null;
  let bgmStep = 0;
  let bgmPlaying = false;
  let bgmTheme = null;
  let mixerEl = null;

  function isGamePage() {
    return (location.pathname || '').toLowerCase().includes('/tools/games/');
  }

  function autoTheme() {
    const p = (location.pathname || '').toLowerCase();
    if (p.includes('/tools/games/')) return 'arcade';
    if (p.includes('/tools/cat07-mind/')) return 'zen';
    if (p.includes('/tools/')) return 'focus';
    return 'calm';
  }

  function activeChannelVol(themeName) {
    return themeName === 'arcade' ? state.gameVol : state.bgmVol;
  }

  function isChannelEnabled(themeName) {
    return themeName === 'arcade' ? state.gameEnabled : state.bgmEnabled;
  }

  function ensure() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 16;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;

      master = ctx.createGain();
      master.gain.value = 0.85;
      comp.connect(master);
      master.connect(ctx.destination);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = state.sfxEnabled ? state.sfxVol : 0;
      sfxGain.connect(comp);

      bgmFilter = ctx.createBiquadFilter();
      bgmFilter.type = 'lowpass';
      bgmFilter.frequency.value = 2600;
      bgmFilter.Q.value = 0.6;

      bgmGain = ctx.createGain();
      bgmGain.gain.value = activeChannelVol(bgmTheme || autoTheme());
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
    g.connect(dest || sfxGain);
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
    g.connect(dest || sfxGain);
    osc.start(opts.t);
    osc.stop(opts.t + opts.dur + 0.04);
  }

  /* -------------------------------------------------------------------
   * 1. Layered SFX Presets (14 sounds)
   * ------------------------------------------------------------------- */
  const presets = {
    click(c, t) {
      playTone(c, { t, type: 'triangle', freq: jitter(520, 0.06), freqEnd: 190, dur: 0.042, gain: 0.16, attack: 0.002 });
      playNoise(c, { t, filterType: 'bandpass', freq: jitter(2500, 0.1), dur: 0.02, gain: 0.08, q: 2.2 });
    },
    hover(c, t) {
      playTone(c, { t, type: 'sine', freq: jitter(880, 0.04), freqEnd: 960, dur: 0.025, gain: 0.04, attack: 0.003 });
    },
    toggle(c, t) {
      playTone(c, { t, type: 'sine', freq: 440, freqEnd: 660, dur: 0.06, gain: 0.14, attack: 0.003 });
      playTone(c, { t: t + 0.03, type: 'triangle', freq: 880, dur: 0.05, gain: 0.08, attack: 0.002 });
    },
    pop(c, t) {
      playTone(c, { t, type: 'sine', freq: jitter(320, 0.12), freqEnd: jitter(740, 0.1), dur: 0.075, gain: 0.22, attack: 0.003 });
      playNoise(c, { t, filterType: 'bandpass', freq: 2100, dur: 0.03, gain: 0.1, q: 1.5 });
    },
    score_tick(c, t) {
      playTone(c, { t, type: 'triangle', freq: jitter(1046.5, 0.03), freqEnd: 1318.5, dur: 0.065, gain: 0.14, attack: 0.002 });
    },
    level_up(c, t) {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        playTone(c, { t: t + i * 0.065, type: 'triangle', freq: f, dur: 0.24, gain: 0.16, attack: 0.005 });
      });
    },
    fanfare(c, t) {
      [
        [523.25, 0, 0.16], [659.25, 0.11, 0.16], [783.99, 0.22, 0.18],
        [1046.5, 0.34, 0.55], [659.25, 0.34, 0.55], [783.99, 0.34, 0.55]
      ].forEach(([f, off, d]) => {
        playTone(c, { t: t + off, type: 'triangle', freq: f, dur: d, gain: 0.14, attack: 0.008 });
      });
    },
    game_over(c, t) {
      [392.0, 349.23, 311.13, 261.63].forEach((f, i) => {
        playTone(c, { t: t + i * 0.14, type: 'triangle', freq: f, freqEnd: f * 0.96, dur: 0.26, gain: 0.18, attack: 0.008 });
      });
    },
    coin_flip(c, t) {
      playTone(c, { t, type: 'sine', freq: jitter(2650, 0.04), freqEnd: 2580, dur: 0.42, gain: 0.2, attack: 0.002 });
      playTone(c, { t, type: 'sine', freq: jitter(3980, 0.04), freqEnd: 3910, dur: 0.28, gain: 0.12, attack: 0.002 });
      playNoise(c, { t, filterType: 'highpass', freq: 3200, dur: 0.09, gain: 0.08, q: 1.0 });
    },
    cookie_crack(c, t) {
      playNoise(c, { t, filterType: 'bandpass', freq: jitter(3100, 0.12), freqEnd: 1400, dur: 0.07, gain: 0.36, q: 1.4 });
      playNoise(c, { t: t + 0.042, filterType: 'bandpass', freq: jitter(4200, 0.15), freqEnd: 1900, dur: 0.055, gain: 0.26, q: 1.8 });
      playTone(c, { t: t + 0.005, type: 'triangle', freq: 240, freqEnd: 95, dur: 0.08, gain: 0.16 });
    },
    electric_zap(c, t) {
      playTone(c, { t, type: 'sawtooth', freq: jitter(190, 0.1), freqEnd: 85, dur: 0.16, gain: 0.16, attack: 0.002 });
      playNoise(c, { t, filterType: 'bandpass', freq: jitter(4800, 0.15), freqEnd: 1600, dur: 0.14, gain: 0.34, q: 1.6 });
      playTone(c, { t: t + 0.02, type: 'square', freq: jitter(1280, 0.12), freqEnd: 420, dur: 0.07, gain: 0.08, attack: 0.001 });
    },
    glass_crack(c, t) {
      playTone(c, { t, type: 'triangle', freq: jitter(160, 0.1), freqEnd: 48, dur: 0.11, gain: 0.3, attack: 0.002 });
      playNoise(c, { t, filterType: 'highpass', freq: 2600, dur: 0.18, gain: 0.36, q: 0.8 });
      playTone(c, { t: t + 0.015, type: 'sine', freq: jitter(3400, 0.18), freqEnd: 2900, dur: 0.22, gain: 0.11, attack: 0.001 });
    },
    success(c, t) {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playTone(c, { t: t + i * 0.055, type: 'sine', freq: f, dur: 0.34, gain: 0.16, attack: 0.008 });
      });
    },
    error(c, t) {
      playTone(c, { t, type: 'triangle', freq: 220, freqEnd: 175, dur: 0.16, gain: 0.2 });
      playTone(c, { t: t + 0.09, type: 'triangle', freq: 165, freqEnd: 130, dur: 0.22, gain: 0.18 });
    }
  };

  /* -------------------------------------------------------------------
   * 2. Warm, Clearly Audible Procedural BGM Loops (4 themes)
   * ------------------------------------------------------------------- */
  const BGM_THEMES = {
    calm: {
      label: 'Calm (포털)',
      intervalMs: 2200,
      filterHz: 2400,
      chords: [
        [174.61, 220.0, 261.63, 329.63],
        [164.81, 196.0, 246.94, 293.66],
        [146.83, 174.61, 220.0, 261.63],
        [130.81, 164.81, 196.0, 246.94]
      ],
      tick(c, t, step, th) {
        const ch = th.chords[step % th.chords.length];
        ch.forEach((f, i) => {
          playTone(c, { t: t + i * 0.07, type: 'triangle', freq: f, dur: 2.1, gain: i === 0 ? 0.24 : 0.14, attack: 0.2 }, bgmFilter);
        });
        playTone(c, { t: t + 0.55, type: 'sine', freq: ch[2] * 2, dur: 0.85, gain: 0.11, attack: 0.03 }, bgmFilter);
        playTone(c, { t: t + 1.15, type: 'sine', freq: ch[3] * 2, dur: 0.95, gain: 0.12, attack: 0.03 }, bgmFilter);
      }
    },
    focus: {
      label: 'Focus (도구)',
      intervalMs: 1600,
      filterHz: 2100,
      chords: [
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [130.81, 196.0, 246.94, 329.63],
        [196.0, 246.94, 293.66, 329.63]
      ],
      tick(c, t, step, th) {
        const ch = th.chords[step % th.chords.length];
        ch.forEach((f, i) => {
          playTone(c, { t: t + i * 0.05, type: 'sine', freq: f, dur: 1.55, gain: i === 0 ? 0.22 : 0.13, attack: 0.16 }, bgmFilter);
        });
        playTone(c, { t: t + 0.8, type: 'triangle', freq: ch[1] * 2, dur: 0.65, gain: 0.08, attack: 0.04 }, bgmFilter);
      }
    },
    arcade: {
      label: 'Arcade (게임)',
      intervalMs: 250,
      filterHz: 3400,
      melody: [523.25, 0, 659.25, 783.99, 0, 659.25, 587.33, 523.25, 440.0, 0, 523.25, 659.25, 0, 783.99, 659.25, 587.33],
      bass: [130.81, 130.81, 196.0, 196.0, 174.61, 174.61, 196.0, 146.83],
      tick(c, t, step, th) {
        const m = th.melody[step % th.melody.length];
        if (m > 0) {
          playTone(c, { t, type: 'triangle', freq: m, dur: 0.19, gain: 0.22, attack: 0.005 }, bgmFilter);
        }
        if (step % 2 === 0) {
          const b = th.bass[Math.floor(step / 2) % th.bass.length];
          playTone(c, { t, type: 'sine', freq: b, dur: 0.22, gain: 0.22, attack: 0.006 }, bgmFilter);
        }
        if (step % 4 === 2) {
          playNoise(c, { t, filterType: 'highpass', freq: 4800, dur: 0.045, gain: 0.07, q: 1.0 }, bgmFilter);
        }
      }
    },
    zen: {
      label: 'Zen (힐링)',
      intervalMs: 3200,
      filterHz: 1800,
      notes: [174.61, 261.63, 220.0, 329.63],
      tick(c, t, step, th) {
        const f = th.notes[step % th.notes.length];
        playTone(c, { t, type: 'sine', freq: f, dur: 3.1, gain: 0.22, attack: 0.45 }, bgmFilter);
        playTone(c, { t: t + 0.06, type: 'sine', freq: f * 1.5, dur: 2.8, gain: 0.11, attack: 0.55 }, bgmFilter);
      }
    }
  };

  function applyGains() {
    if (!ctx) return;
    if (sfxGain) sfxGain.gain.setTargetAtTime(state.sfxEnabled ? state.sfxVol : 0, ctx.currentTime, 0.04);
    if (bgmGain) {
      const target = bgmPlaying ? activeChannelVol(bgmTheme || autoTheme()) : 0;
      bgmGain.gain.setTargetAtTime(target, ctx.currentTime, 0.06);
    }
  }

  function updateHeaderIcon() {
    document.querySelectorAll('#header-audio-btn, .sound-toggle-btn').forEach((btn) => {
      const anyOn = state.sfxEnabled || bgmPlaying;
      btn.setAttribute('aria-pressed', bgmPlaying ? 'true' : 'false');
      const dot = btn.querySelector('.audio-active-dot');
      if (dot) dot.classList.toggle('hidden', !bgmPlaying);
      btn.classList.toggle('text-primary', bgmPlaying);
      btn.title = bgmPlaying
        ? `사운드 설정 (재생 중: ${BGM_THEMES[bgmTheme]?.label || bgmTheme})`
        : (anyOn ? '사운드 설정 (배경음악·게임음악·효과음)' : '사운드 설정 (모두 음소거됨)');
    });
  }

  function stopBGM() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
    bgmPlaying = false;
    applyGains();
    updateHeaderIcon();
    syncMixerUI();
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

    bgmFilter.frequency.setTargetAtTime(th.filterHz, c.currentTime, 0.12);
    applyGains();

    const runStep = () => {
      if (!bgmPlaying || !ctx) return;
      try { th.tick(ctx, ctx.currentTime + 0.02, bgmStep++, th); } catch (_) {}
    };
    runStep();
    bgmTimer = setInterval(runStep, th.intervalMs);
    updateHeaderIcon();
    syncMixerUI();
    return true;
  }

  function toggleBGM(themeName) {
    const target = themeName || autoTheme();
    if (bgmPlaying && bgmTheme === target) {
      if (target === 'arcade') { state.gameEnabled = false; write(LS.gameOn, false); }
      else { state.bgmEnabled = false; write(LS.bgmOn, false); }
      stopBGM();
      return false;
    }
    if (target === 'arcade') { state.gameEnabled = true; write(LS.gameOn, true); }
    else { state.bgmEnabled = true; write(LS.bgmOn, true); }
    return startBGM(target);
  }

  /* -------------------------------------------------------------------
   * 3. Unified Speaker Audio Mixer Popover UI
   * ------------------------------------------------------------------- */
  function injectMixerCSS() {
    if (document.getElementById('tb-mixer-style')) return;
    const s = document.createElement('style');
    s.id = 'tb-mixer-style';
    s.textContent = `
      .tb-mixer {
        position: fixed;
        top: 64px;
        right: 16px;
        z-index: 90;
        width: min(320px, calc(100vw - 24px));
        background: var(--tb-surface, #fff);
        color: var(--tb-text, #0f172a);
        border: 1px solid var(--tb-border, #e2e8f0);
        border-radius: 16px;
        box-shadow: 0 16px 40px -12px rgba(15, 23, 42, 0.22);
        padding: 16px;
        display: none;
        flex-direction: column;
        gap: 12px;
        font-family: inherit;
      }
      html.dark .tb-mixer {
        background: #0f172a;
        color: #f1f5f9;
        border-color: #334155;
        box-shadow: 0 20px 48px -12px rgba(0, 0, 0, 0.65);
      }
      .tb-mixer.is-open { display: flex; }
      .tb-mixer-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 8px; border-bottom: 1px solid var(--tb-border, #e2e8f0); }
      .tb-mixer-title { font-size: 16px; font-weight: 800; display: flex; align-items: center; gap: 6px; }
      .tb-mixer-status { font-size: 14px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: var(--tb-subtle, #f1f5f9); color: var(--tb-muted, #64748b); }
      .tb-mixer-status.is-live { background: #dcfce7; color: #166534; }
      html.dark .tb-mixer-status.is-live { background: rgba(22, 163, 74, 0.2); color: #86efac; }
      .tb-mixer-row { display: flex; flex-direction: column; gap: 6px; }
      .tb-mixer-label { display: flex; align-items: center; justify-content: space-between; font-size: 15px; font-weight: 700; }
      .tb-mixer-actions { display: flex; align-items: center; gap: 6px; }
      .tb-mixer-pill {
        font-size: 14px; font-weight: 700; padding: 4px 10px; border-radius: 8px; cursor: pointer;
        border: 1px solid var(--tb-border, #e2e8f0); background: var(--tb-subtle, #f1f5f9); color: var(--tb-text-secondary, #334155);
      }
      .tb-mixer-pill.is-on { background: #0ea5e9; border-color: #0ea5e9; color: #fff; }
      .tb-mixer-slider { width: 100%; accent-color: #0ea5e9; cursor: pointer; height: 6px; }
      .tb-mixer-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 8px; border-top: 1px solid var(--tb-border, #e2e8f0); }
      .tb-mixer-mute-all {
        flex: 1; min-height: 40px; border-radius: 10px; font-size: 15px; font-weight: 700; cursor: pointer;
        border: 1px solid var(--tb-border, #e2e8f0); background: var(--tb-subtle, #f1f5f9); color: var(--tb-text, #0f172a);
      }
      .tb-mixer-mute-all:hover { border-color: #0ea5e9; color: #0284c7; }
    `;
    document.head.appendChild(s);
  }

  function buildMixer() {
    if (mixerEl) return mixerEl;
    injectMixerCSS();
    const el = document.createElement('div');
    el.id = 'tb-audio-mixer';
    el.className = 'tb-mixer';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', '사운드 설정');
    el.innerHTML = `
      <div class="tb-mixer-head">
        <span class="tb-mixer-title"><span class="material-symbols-outlined" aria-hidden="true">tune</span> 사운드 설정</span>
        <span class="tb-mixer-status" id="tbm-status">꺼짐</span>
      </div>
      <div class="tb-mixer-row">
        <div class="tb-mixer-label">
          <span>배경음악 (BGM)</span>
          <div class="tb-mixer-actions">
            <button type="button" class="tb-mixer-pill" id="tbm-bgm-toggle">켜기</button>
          </div>
        </div>
        <input type="range" min="0" max="100" step="5" class="tb-mixer-slider" id="tbm-bgm-vol" aria-label="배경음악 볼륨">
      </div>
      <div class="tb-mixer-row">
        <div class="tb-mixer-label">
          <span>게임 음악 (Arcade)</span>
          <div class="tb-mixer-actions">
            <button type="button" class="tb-mixer-pill" id="tbm-game-toggle">켜기</button>
          </div>
        </div>
        <input type="range" min="0" max="100" step="5" class="tb-mixer-slider" id="tbm-game-vol" aria-label="게임 음악 볼륨">
      </div>
      <div class="tb-mixer-row">
        <div class="tb-mixer-label">
          <span>효과음 (SFX)</span>
          <div class="tb-mixer-actions">
            <button type="button" class="tb-mixer-pill" id="tbm-sfx-test">테스트</button>
            <button type="button" class="tb-mixer-pill" id="tbm-sfx-toggle">켜짐</button>
          </div>
        </div>
        <input type="range" min="0" max="100" step="5" class="tb-mixer-slider" id="tbm-sfx-vol" aria-label="효과음 볼륨">
      </div>
      <div class="tb-mixer-foot">
        <button type="button" class="tb-mixer-mute-all" id="tbm-mute-all">전체 음소거</button>
      </div>
    `;
    document.body.appendChild(el);
    mixerEl = el;

    el.querySelector('#tbm-bgm-toggle').addEventListener('click', () => {
      const th = isGamePage() ? 'calm' : autoTheme();
      if (bgmPlaying && bgmTheme !== 'arcade') {
        state.bgmEnabled = false;
        write(LS.bgmOn, false);
        stopBGM();
      } else {
        state.bgmEnabled = true;
        write(LS.bgmOn, true);
        startBGM(th);
      }
    });

    el.querySelector('#tbm-game-toggle').addEventListener('click', () => {
      if (bgmPlaying && bgmTheme === 'arcade') {
        state.gameEnabled = false;
        write(LS.gameOn, false);
        stopBGM();
      } else {
        state.gameEnabled = true;
        write(LS.gameOn, true);
        startBGM('arcade');
      }
    });

    el.querySelector('#tbm-sfx-toggle').addEventListener('click', () => {
      state.sfxEnabled = !state.sfxEnabled;
      write(LS.sfxOn, state.sfxEnabled);
      applyGains();
      if (state.sfxEnabled) api.play('toggle');
      syncMixerUI();
      updateHeaderIcon();
    });

    el.querySelector('#tbm-sfx-test').addEventListener('click', () => {
      ensure();
      if (!state.sfxEnabled) {
        state.sfxEnabled = true;
        write(LS.sfxOn, true);
        applyGains();
      }
      api.play('success');
      syncMixerUI();
    });

    el.querySelector('#tbm-bgm-vol').addEventListener('input', (e) => {
      state.bgmVol = Math.max(0, Math.min(1, Number(e.target.value) / 100));
      write(LS.bgmVol, state.bgmVol);
      applyGains();
    });

    el.querySelector('#tbm-game-vol').addEventListener('input', (e) => {
      state.gameVol = Math.max(0, Math.min(1, Number(e.target.value) / 100));
      write(LS.gameVol, state.gameVol);
      applyGains();
    });

    el.querySelector('#tbm-sfx-vol').addEventListener('input', (e) => {
      state.sfxVol = Math.max(0, Math.min(1, Number(e.target.value) / 100));
      write(LS.sfxVol, state.sfxVol);
      applyGains();
    });

    el.querySelector('#tbm-mute-all').addEventListener('click', () => {
      const anyOn = bgmPlaying || state.sfxEnabled;
      if (anyOn) {
        state.sfxEnabled = false;
        state.bgmEnabled = false;
        state.gameEnabled = false;
        write(LS.sfxOn, false);
        write(LS.bgmOn, false);
        write(LS.gameOn, false);
        stopBGM();
      } else {
        state.sfxEnabled = true;
        state.bgmEnabled = true;
        state.gameEnabled = true;
        write(LS.sfxOn, true);
        write(LS.bgmOn, true);
        write(LS.gameOn, true);
        startBGM(autoTheme());
        api.play('toggle');
      }
      applyGains();
      syncMixerUI();
      updateHeaderIcon();
    });

    syncMixerUI();
    return el;
  }

  function syncMixerUI() {
    if (!mixerEl) return;
    const st = mixerEl.querySelector('#tbm-status');
    if (st) {
      st.textContent = bgmPlaying ? `재생 중: ${BGM_THEMES[bgmTheme]?.label || bgmTheme}` : 'BGM 꺼짐';
      st.classList.toggle('is-live', bgmPlaying);
    }
    const bgmBtn = mixerEl.querySelector('#tbm-bgm-toggle');
    const bgmLive = bgmPlaying && bgmTheme !== 'arcade';
    if (bgmBtn) {
      bgmBtn.textContent = bgmLive ? '재생 중' : '켜기';
      bgmBtn.classList.toggle('is-on', bgmLive);
    }
    const gameBtn = mixerEl.querySelector('#tbm-game-toggle');
    const gameLive = bgmPlaying && bgmTheme === 'arcade';
    if (gameBtn) {
      gameBtn.textContent = gameLive ? '재생 중' : '켜기';
      gameBtn.classList.toggle('is-on', gameLive);
    }
    const sfxBtn = mixerEl.querySelector('#tbm-sfx-toggle');
    if (sfxBtn) {
      sfxBtn.textContent = state.sfxEnabled ? '켜짐' : '꺼짐';
      sfxBtn.classList.toggle('is-on', state.sfxEnabled);
    }
    mixerEl.querySelector('#tbm-bgm-vol').value = Math.round(state.bgmVol * 100);
    mixerEl.querySelector('#tbm-game-vol').value = Math.round(state.gameVol * 100);
    mixerEl.querySelector('#tbm-sfx-vol').value = Math.round(state.sfxVol * 100);

    const muteBtn = mixerEl.querySelector('#tbm-mute-all');
    if (muteBtn) muteBtn.textContent = (bgmPlaying || state.sfxEnabled) ? '전체 음소거' : '모두 켜기';
  }

  function positionMixer(anchor) {
    if (!mixerEl || !anchor) return;
    const r = anchor.getBoundingClientRect();
    mixerEl.style.top = `${Math.round(r.bottom + 8)}px`;
    const rightGap = Math.max(12, Math.round(window.innerWidth - r.right));
    mixerEl.style.right = `${rightGap}px`;
  }

  function toggleMixer(anchor) {
    const el = buildMixer();
    const willOpen = !el.classList.contains('is-open');
    el.classList.toggle('is-open', willOpen);
    if (willOpen) {
      positionMixer(anchor || document.querySelector('#header-audio-btn, .sound-toggle-btn'));
      syncMixerUI();
      ensure();
    }
  }

  function closeMixer() {
    if (mixerEl) mixerEl.classList.remove('is-open');
  }

  // Resume BGM gently after first gesture if user previously enabled it
  let autoResumed = false;
  function tryAutoResume() {
    if (autoResumed) return;
    const th = autoTheme();
    if (isChannelEnabled(th) && !bgmPlaying && (th !== 'arcade' || isGamePage())) {
      autoResumed = true;
      startBGM(th);
    }
  }
  document.addEventListener('pointerdown', tryAutoResume, { once: true, passive: true });
  document.addEventListener('keydown', tryAutoResume, { once: true, passive: true });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('#header-audio-btn, #header-bgm-btn, .sound-toggle-btn, .bgm-toggle-btn');
    if (btn) {
      e.preventDefault();
      e.stopPropagation();
      toggleMixer(btn);
      return;
    }
    if (mixerEl && mixerEl.classList.contains('is-open') && !mixerEl.contains(e.target)) {
      closeMixer();
    }
    const sfxEl = e.target.closest('.fw-btn-primary, .tb-btn-primary, .preset-chip, .nep-card');
    if (sfxEl) api.play('click');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMixer();
  });

  document.addEventListener('visibilitychange', () => {
    if (!ctx || !bgmGain) return;
    bgmGain.gain.setTargetAtTime(document.hidden || !bgmPlaying ? 0.0001 : activeChannelVol(bgmTheme || autoTheme()), ctx.currentTime, 0.12);
  });

  setTimeout(updateHeaderIcon, 500);
  setTimeout(updateHeaderIcon, 1600);

  const api = {
    play(name) {
      if (!state.sfxEnabled) return false;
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
    toggleMixer,
    closeMixer,
    setBGMVolume(v) {
      state.bgmVol = Math.max(0, Math.min(1, Number(v) || 0));
      write(LS.bgmVol, state.bgmVol);
      applyGains();
      syncMixerUI();
    },
    setGameBGMVolume(v) {
      state.gameVol = Math.max(0, Math.min(1, Number(v) || 0));
      write(LS.gameVol, state.gameVol);
      applyGains();
      syncMixerUI();
    },
    setSFXVolume(v) {
      state.sfxVol = Math.max(0, Math.min(1, Number(v) || 0));
      write(LS.sfxVol, state.sfxVol);
      applyGains();
      syncMixerUI();
    },
    isBGMPlaying: () => bgmPlaying,
    currentTheme: () => bgmTheme || autoTheme(),
    presets: Object.keys(presets),
    themes: Object.keys(BGM_THEMES),
    unlock: ensure
  };

  global.ToolBoxAudio = api;
})(window);
