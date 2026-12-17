(() => {
  'use strict';

  // Wind, canopy rustle and wildlife levels, in route order.
  const levels = [
    [0.60, 0.17, 0.62], [0.55, 0.21, 0.80], [0.82, 0.13, 0.45],
    [0.38, 0.09, 0.38], [0.58, 0.12, 0]
  ];
  let ctx, master, wind, canopy, wildlife, noise;
  let enabled = false, away = false, index = 0;
  let callTimer, sleepTimer, lastTap = -1;
  const random = (a, b) => a + Math.random() * (b - a);
  const audible = () => enabled && !away && !document.hidden;

  function gain(parent, value) {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(parent);
    return node;
  }

  function fade(node, value, seconds) {
    const now = ctx.currentTime;
    const param = node.gain;
    const previous = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(previous, now);
    param.setTargetAtTime(value, now, seconds);
  }

  function breeze(hz, rate, depth) {
    const level = gain(master, 0);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = 0.68;
    noise.connect(filter);
    filter.connect(level);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = rate;
    lfo.connect(gain(filter.frequency, depth));
    lfo.start();
    return level;
  }

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      ctx = new Audio();
      master = gain(ctx.destination, 0);
      wildlife = gain(master, 0);
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 7, ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = random(-1, 1);
      noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      wind = breeze(380, 0.093, 135);
      canopy = breeze(1750, 0.151, 520);
      noise.start();
      return true;
    } catch (_) {
      if (ctx && ctx.close) ctx.close().catch(() => {});
      ctx = null;
      return false;
    }
  }

  // Each note has a soft attack and a short exponential tail.
  function tone(bus, delay, duration, from, to, volume, attack = 0.012) {
    const start = ctx.currentTime + delay;
    const end = start + duration;
    const env = gain(bus, 0);
    const voice = ctx.createOscillator();
    voice.frequency.setValueAtTime(from, start);
    voice.frequency.exponentialRampToValueAtTime(to, end);
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(volume, start + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, end);
    voice.connect(env);
    voice.onended = () => {
      voice.disconnect();
      env.disconnect();
    };
    voice.start(start);
    voice.stop(end);
  }

  function calls(delay) {
    clearTimeout(callTimer);
    if (!audible() || index === 4) return;
    callTimer = setTimeout(() => {
      if (!audible() || index === 4) return;
      const night = index === 3;
      if (ctx.state === 'running') {
        if (night) {
          const pitch = random(3450, 3850);
          const count = Math.floor(random(3, 6));
          for (let i = 0; i < count; i++) {
            tone(wildlife, i * 0.082, 0.068, pitch, pitch * 1.04, 0.068, 0.018);
          }
        } else {
          const pitch = random(1450, 2160);
          const gap = random(0.13, 0.21);
          tone(wildlife, 0, 0.14, pitch, pitch * 1.53, 0.069, 0.04);
          tone(wildlife, gap, 0.20, pitch * 1.38, pitch * 0.89, 0.060, 0.031);
          if (Math.random() < 0.36) {
            tone(wildlife, gap + 0.22, 0.12, pitch * 1.1, pitch * 1.45, 0.045, 0.025);
          }
        }
      }
      calls(night ? random(2100, 5800) : random(6700, 14800));
    }, delay);
  }

  function mix() {
    const [low, high, animals] = levels[index];
    fade(wind, low, 0.7);
    fade(canopy, high, 0.65);
    fade(wildlife, animals, 0.12);
    calls(random(1300, 3600));
  }

  function resume() {
    if (ctx && audible() && ctx.state !== 'running' && ctx.resume) {
      ctx.resume().catch(() => {});
    }
  }

  function sync() {
    if (!ctx) return;
    clearTimeout(sleepTimer);
    clearTimeout(callTimer);
    if (audible()) {
      resume();
      mix();
      fade(master, 0.17, 0.24);
    } else {
      const suspend = () => {
        if (!audible() && ctx.suspend) ctx.suspend().catch(() => {});
      };
      if (away || document.hidden) {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(0, ctx.currentTime);
        suspend();
      } else {
        fade(master, 0, 0.014);
        sleepTimer = setTimeout(suspend, 95);
      }
    }
  }

  window.forestAudio = {
    toggle() {
      if (!ctx && !init()) return false;
      enabled = !enabled;
      sync();
      return enabled;
    },
    scene(i) {
      if (!Number.isInteger(i) || !levels[i] || i === index) return;
      index = i;
      if (audible()) mix();
    },
    play(kind) {
      if (!audible() || !ctx) return;
      resume();
      if (kind === 'stamp') {
        tone(master, 0, 0.16, 205, 66, 0.46, 0.003);
        tone(master, 0, 0.05, 790, 260, 0.18, 0.002);
        tone(master, 0.09, 0.33, 988, 988, 0.11);
        tone(master, 0.18, 0.43, 1319, 1319, 0.09);
      } else if (kind === 'hello') {
        tone(master, 0, 0.22, 523, 659, 0.18);
        tone(master, 0.115, 0.29, 784, 880, 0.15);
      } else if (kind === 'tap' && ctx.currentTime - lastTap > 0.06) {
        lastTap = ctx.currentTime;
        tone(master, 0, 0.095, 650, 490, 0.16, 0.004);
      }
    }
  };

  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { away = true; sync(); });
  window.addEventListener('pageshow', () => { away = false; sync(); });
  // Safari can require a fresh gesture after system audio interruptions.
  for (const event of ['touchend', 'pointerdown', 'keydown']) {
    window.addEventListener(event, resume, { passive: true, capture: true });
  }
})();
