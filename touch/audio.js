(() => {
  'use strict';

  // Same recordings, integrated loudness and target (-27.31 LUFS) as the desktop story.
  const clips = [
    ['line-1.wav', 'ae2e7f1b7487', -22.44],
    ['common.mp3', '675478c40316', -24.98],
    ['need.mp3', 'bb413c78883b', -24.32],
    ['apart65.mp3', '1da7f18ed43c', -26.29],
    ['turn.mp3', 'c36c054ec8fc', -26.30],
    ['challenge59.mp3', '762012a7d56a', -24.61],
    ['teams59.mp3', 'b6fd24fb1030', -24.78],
    ['fair59.mp3', 'd01a6d278bff', -24.65],
    ['rewards59.mp3', '463aeba5a26d', -24.57],
    ['year47.mp3', '408984e0d101', -27.31],
    ['fans.mp3', 'fcf98f0581b9', -20.51],
    ['gyms.mp3', '1d4efa84c587', -20.01],
    ['employees.mp3', '9f25b95f1cb3', -23.84],
    ['followers.mp3', '7b6254cb8eec', -20.51],
    ['sponsors.mp3', '576e64ff0409', -26.07],
    ['growth.mp3', '3c5575260ccf', -23.69],
    ['build.mp3', 'c12fa55df0ac', -24.32]
  ];

  window.createTouchAudio = function (button) {
    const Context = window.AudioContext || window.webkitAudioContext;
    const cache = new Map();
    let context, active, unlock, pending;
    let enabled = false, current = 0, revision = 0, delay, deadline;

    function paint() {
      button.setAttribute('aria-pressed', String(enabled));
      button.setAttribute('aria-label', enabled ? 'Mute narration' : 'Enable narration');
    }

    function cancel() {
      revision++;
      clearTimeout(delay);
      clearTimeout(deadline);
      pending?.abort();
      pending = null;
      if (active) {
        const { source, gain } = active;
        active = null;
        const now = context.currentTime;
        if (enabled && context.state === 'running') {
          gain.gain.cancelScheduledValues(now);
          gain.gain.setTargetAtTime(0, now, 0.005);
          source.stop(now + 0.025);
        } else {
          source.stop();
        }
      }
    }

    function silence() {
      enabled = false;
      cancel();
      paint();
    }

    // A slow or unavailable clip does not revoke the listener's opt-in.
    function skip(token) {
      if (revision !== token) return;
      if (document.hidden || context.state !== 'running') return silence();
      cancel();
    }

    async function play(index, token, expires) {
      try {
        const [file, version, loudness] = clips[index];
        let buffer = cache.get(index);
        if (!buffer) {
          pending = new AbortController();
          const response = await fetch('/assets/story/audio/' + file + '?v=' + version,
            { signal: pending.signal });
          if (!response.ok) throw new Error('Narration unavailable');
          const bytes = await response.arrayBuffer();
          if (revision !== token) return;
          buffer = await context.decodeAudioData(bytes);
          cache.set(index, buffer);
        }
        await unlock;
        if (revision !== token) return;
        if (document.hidden || context.state !== 'running') return silence();
        if (performance.now() >= expires) return skip(token);
        pending = null;
        clearTimeout(deadline);
        const source = context.createBufferSource();
        const gain = context.createGain();
        source.buffer = buffer;
        source.connect(gain).connect(context.destination);
        const now = context.currentTime;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(10 ** ((-27.31 - loudness) / 20), now + 0.025);
        source.onended = () => {
          source.disconnect();
          gain.disconnect();
          if (active?.source === source) active = null;
        };
        source.start();
        active = { source, gain };
      } catch {
        skip(token);
      }
    }

    function request(wait) {
      cancel();
      if (!enabled || current < 0) return;
      const token = revision, index = current;
      // Skip transient stops during a swipe. Never queue narration behind a stalled load.
      const expires = performance.now() + 1500;
      delay = setTimeout(() => play(index, token, expires), wait);
      deadline = setTimeout(() => skip(token), 1500);
    }

    function cue(index) {
      if (!Number.isInteger(index) || index < -1 || index >= clips.length || current === index) return;
      current = index;
      request(90);
    }

    function toggle() {
      if (enabled || document.hidden) return silence();
      try {
        if (!context || context.state === 'closed') {
          context = new Context();
          context.onstatechange = () => {
            if (context.state !== 'running' && enabled) silence();
          };
        }
        // Resume inside the original tap, before any asynchronous network work.
        const attempt = context.resume();
        unlock = attempt;
        attempt.catch(() => {
          if (unlock === attempt) silence();
        });
        enabled = true;
        paint();
        request(0);
      } catch {
        silence();
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) silence();
    });
    window.addEventListener('pagehide', silence);
    button.disabled = !Context;
    paint();
    return { cue, toggle };
  };
})();
