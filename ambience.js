(() => {
  const button = document.querySelector('.sound');
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!button) return;
  if (!Audio) { button.hidden = true; return; }

  let audio, master, enabled = true, sleep, nextCall, ready = false;
  const range = (lo, hi) => lo + Math.random() * (hi - lo);

  // A shared gain per track also adjusts sounds that are already playing.
  function volumeTrack(id) {
    const input = document.getElementById(id);
    const key = 'reminiscent-moon:' + id;
    let node;
    if (input) {
      try {
        const saved = localStorage.getItem(key);
        if (saved !== null) input.value = saved;
      } catch {} // Private browsing can disable storage.
      input.addEventListener('input', () => {
        if (node && audio) node.gain.setTargetAtTime(input.valueAsNumber / 80, audio.currentTime, .025);
        try { localStorage.setItem(key, input.value); } catch {}
      });
    }
    return () => {
      if (!node || node.context !== audio) {
        node = audio.createGain();
        node.gain.value = input ? input.valueAsNumber / 80 : 1;
        node.connect(master);
      }
      return node;
    };
  }
  const waves = volumeTrack('waves-volume');
  const birds = volumeTrack('gulls-volume');

  // A brass bell's upper partials fade first, leaving a soft beating pair.
  let lastRing = -Infinity;
  window.ringBoat = () => {
    if (!enabled || !audio || audio.currentTime - lastRing < .3) return;
    if (audio.state === 'suspended') audio.resume().catch(syncButton);
    const t = lastRing = audio.currentTime;
    for (const [hz, peak, decay] of [
      [734,.042,1.8], [737,.017,1.45], [1101,.019,.9],
      [1540,.022,.64], [2040,.013,.34], [3265,.007,.13]
    ]) {
      const tone = audio.createOscillator();
      const env = audio.createGain();
      tone.frequency.value = hz;
      env.gain.setValueAtTime(0,t);
      env.gain.linearRampToValueAtTime(peak,t+.004);
      env.gain.exponentialRampToValueAtTime(.00001,t+decay);
      tone.connect(env).connect(master);
      tone.start(t);
      tone.stop(t+decay);
    }
  };

  // CC0 field recordings, filtered, mixed and crossfaded into a minute loop.
  // esh9419 https://freesound.org/s/417797/ and mellow_minx https://freesound.org/s/711024/
  // Gull calls excerpted from mycompasstv's CC0 field recording, https://freesound.org/s/738675/
  const base = document.currentScript.src;
  let gulls, lastCall = -1;
  async function loadSound(name) {
    const response = await fetch(new URL(name, base));
    if (!response.ok) throw new Error(name + ' unavailable');
    return audio.decodeAudioData(await response.arrayBuffer());
  }

  async function surf() {
    const source = audio.createBufferSource();
    source.buffer = await loadSound('shore.mp3');
    source.loop = true;
    source.connect(waves());
    source.start();
    // The waves can play independently if the bird recording fails to load.
    loadSound('gulls.mp3').then(buffer => {
      gulls = buffer;
      ready = true;
      syncButton();
    }).catch(console.warn);
  }

  function flock() {
    nextCall = null;
    if (!enabled || audio.state !== 'running') return;
    // Four faded excerpts, each four seconds long. Avoid consecutive repeats.
    lastCall = lastCall < 0 ? 0 : (lastCall + Math.floor(range(1,4))) % 4;
    const call = audio.createBufferSource();
    call.buffer = gulls;
    const position = audio.createStereoPanner();
    position.pan.value = range(-.48,.48);
    const level = audio.createGain();
    level.gain.value = range(.65,.82);
    call.connect(position).connect(level).connect(birds());
    call.start(0, lastCall * 4, 4);
    nextCall = setTimeout(flock, range(10000,19000));
  }

  function syncButton() {
    const playing = enabled && audio?.state === 'running';
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', 'Beach sounds');
    button.title = playing ? 'Mute beach sounds' : 'Play beach sounds';
    if (!playing) {
      clearTimeout(nextCall);
      nextCall = null;
    } else if (ready && !nextCall) {
      nextCall = setTimeout(flock, 1700);
    }
  }

  function start() {
    clearTimeout(sleep);
    enabled = true;
    if (!audio) {
      audio = new Audio();
      lastRing = -Infinity;
      audio.onstatechange = syncButton;
      master = audio.createGain();
      master.gain.value = 0;
      master.connect(audio.destination);
      surf().catch(error => {
        console.warn(error);
        enabled = false;
        clearTimeout(sleep);
        audio.onstatechange = null;
        audio.close();
        audio = null;
        syncButton();
        button.title = 'Beach sounds unavailable. Click to retry.';
      });
    }
    master.gain.setTargetAtTime(1.36, audio.currentTime, .18);
    audio.resume().catch(syncButton);
    syncButton();
  }

  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') !== 'true') return start();
    enabled = false;
    master.gain.setTargetAtTime(0, audio.currentTime, .035);
    sleep = setTimeout(() => audio.suspend(), 220);
    syncButton();
  });

  // Browsers may require a gesture before allowing the first playback.
  function unlock(event) {
    if (enabled && audio?.state === 'suspended' && !button.contains(event.target))
      audio.resume().catch(syncButton);
  }
  document.addEventListener('click', unlock, true);
  document.addEventListener('keydown', unlock, true);
  start();
})();
