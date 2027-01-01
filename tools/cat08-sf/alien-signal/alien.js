// SETI Alien Signal Generator
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('setiCanvas');
  const ctx = canvas.getContext('2d');
  const transmitBtn = document.getElementById('transmitBtn');
  const signalMode = document.getElementById('signalMode');
  const txPower = document.getElementById('txPower');

  let audioCtx = null;
  let isTransmitting = false;
  let osc = null;
  let lfo = null;
  let gain = null;
  let animId = null;

  function resize() {
    canvas.width = Math.max(240, canvas.parentElement.clientWidth - 48);
    canvas.height = 190;
  }
  window.addEventListener('resize', resize);
  resize();

  function drawWave() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2;
    ctx.beginPath();

    const t = Date.now() * 0.005;
    const powerScale = txPower ? parseInt(txPower.value, 10) / 80 : 1;
    const mode = signalMode ? signalMode.value : 'wow';
    const freqFactor = mode === 'pulsar' ? 0.11 : (mode === 'morse' ? 0.03 : 0.05);
    for (let x = 0; x < canvas.width; x++) {
      const y = canvas.height / 2 + Math.sin(x * freqFactor + t) * 35 * (isTransmitting ? 1.3 * powerScale : 0.2) + (Math.random() - 0.5) * (isTransmitting ? 14 * powerScale : 4);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    animId = requestAnimationFrame(drawWave);
  }
  drawWave();

  function applyModeParams() {
    if (!audioCtx || !osc || !lfo || !gain) return;
    const mode = signalMode ? signalMode.value : 'wow';
    const power = txPower ? parseInt(txPower.value, 10) / 100 : 0.8;
    const now = audioCtx.currentTime;
    if (mode === 'pulsar') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(320, now);
      lfo.frequency.setValueAtTime(1.4, now);
    } else if (mode === 'morse') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(700, now);
      lfo.frequency.setValueAtTime(3.2, now);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(440, now);
      lfo.frequency.setValueAtTime(6, now);
    }
    gain.gain.setValueAtTime(Math.max(0.03, power * 0.32), now);
  }

  function startAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    osc = audioCtx.createOscillator();
    gain = audioCtx.createGain();

    // Alien modulation
    lfo = audioCtx.createOscillator();
    lfo.type = 'sine';
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 80;

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    applyModeParams();
    lfo.start();
    osc.start();
  }

  function stopAudio() {
    if (osc) {
      try { osc.stop(); osc.disconnect(); } catch (e) {}
      osc = null;
    }
    if (lfo) {
      try { lfo.stop(); lfo.disconnect(); } catch (e) {}
      lfo = null;
    }
    if (gain) {
      try { gain.disconnect(); } catch (e) {}
      gain = null;
    }
  }

  if (signalMode) signalMode.addEventListener('change', applyModeParams);
  if (txPower) txPower.addEventListener('input', applyModeParams);

  transmitBtn.addEventListener('click', () => {
    isTransmitting = !isTransmitting;
    if (isTransmitting) {
      startAudio();
      transmitBtn.classList.replace('bg-emerald-600', 'bg-rose-600');
      transmitBtn.classList.replace('hover:bg-emerald-500', 'hover:bg-rose-500');
      transmitBtn.classList.add('text-white');
      transmitBtn.innerHTML = '<i class="fa-solid fa-stop"></i> <span>송출 중단</span>';
    } else {
      stopAudio();
      transmitBtn.classList.replace('bg-rose-600', 'bg-emerald-600');
      transmitBtn.classList.replace('hover:bg-rose-500', 'hover:bg-emerald-500');
      transmitBtn.classList.remove('text-white');
      transmitBtn.innerHTML = '<i class="fa-solid fa-tower-broadcast"></i> <span>심우주로 신호 송출 시작 (Web Audio)</span>';
    }
  });
});
