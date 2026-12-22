// One native audio element for the collection. Playback is independent of WebGL.
export function createPlayer({needle, onPlayback, onNext}) {
  const get = id => document.getElementById(id);
  const audio = new Audio();
  const mode = get('track-mode');
  const seek = get('seek'), volume = get('volume'), mute = get('mute');
  const message = get('audio-message'), wave = document.querySelector('.signal path');
  const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  let song, length, source, request, playing = false;
  audio.volume = Number(volume.value) / 100;
  audio.preload = 'none';

  function update() {
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    const fraction = duration ? audio.currentTime / duration : 0;
    get('times').textContent = clock(audio.currentTime) + ' / ' + (duration ? clock(duration) : length);
    seek.disabled = !duration;
    seek.max = duration || 1;
    seek.value = audio.currentTime;
    seek.setAttribute('aria-valuetext', get('times').textContent);
    seek.parentElement.style.setProperty('--elapsed', (fraction * 100) + '%');
    onPlayback(playing, fraction);
  }
  function state(label, running = false) {
    playing = running;
    needle.dataset.playing = String(!audio.paused && !audio.ended);
    needle.querySelector('span').textContent = label;
    needle.setAttribute('aria-label', label + ' ' + song);
    update();
  }
  function fail() {
    audio.pause();
    message.textContent = 'Audio unavailable. Try another album or retry this track.';
    state('Retry');
  }
  function play() {
    if (!source) return;
    if (!audio.src || audio.error) { audio.src = source; audio.load(); }
    const selected = source;
    message.textContent = '';
    const pending = audio.play();
    state('Pause');
    pending.catch(error => {
      if (error.name === 'AbortError' || selected !== source) return;
      if (error.name === 'NotAllowedError') state('Play');
      else fail();
    });
  }
  function stop() {
    audio.pause();
    if (audio.readyState) audio.currentTime = 0;
    state('Play');
  }
  function select(record, start, highlight = Boolean(record.highlightSeconds)) {
    request?.abort();
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    [song, length] = record.tracks[record.featured - 1];
    needle.hidden = !record.audio;
    get('player').hidden = !record.audio;
    if (!record.audio) {
      source = null;
      onPlayback(false, 0);
      return;
    }
    const folder = highlight ? './audio/highlights/' : './audio/';
    source = new URL(folder + record.id + '.mp3', import.meta.url).href;
    if (highlight) length = clock(record.highlightSeconds);
    mode.hidden = !record.highlightSeconds;
    mode.textContent = highlight ? 'Full song' : 'Snippet';
    mode.onclick = () => select(record, !audio.paused && !audio.ended, !highlight);
    seek.setAttribute('aria-label', highlight ? 'Seek in snippet' : 'Seek in track');
    get('song').textContent = song;
    wave.removeAttribute('d');
    message.textContent = '';
    state('Play');
    if (start) play();
  }
  // Sample the actual recording at low resolution. Very long tracks retain
  // a plain scrubber to avoid decoding a second copy into memory.
  async function drawWave() {
    if (wave.hasAttribute('d') || audio.duration > 600 || !window.OfflineAudioContext) return;
    request?.abort();
    const controller = request = new AbortController();
    try {
      const response = await fetch(source, {signal: controller.signal});
      if (!response.ok) return;
      const data = await response.arrayBuffer();
      if (controller.signal.aborted || data.byteLength > 24000000) return;
      const context = new OfflineAudioContext(1, 1, 8000);
      const decoded = await context.decodeAudioData(data);
      if (controller.signal.aborted) return;
      const samples = decoded.getChannelData(0);
      const bars = Array.from({length:88}, (_, i) => {
        const start = Math.floor(samples.length*i/88);
        const end = Math.floor(samples.length*(i+1)/88);
        let energy = 0;
        for (let j=start; j<end; j++) energy += samples[j] ** 2;
        return Math.sqrt(energy / Math.max(1,end-start));
      });
      const peak = Math.max(.001,...bars);
      wave.setAttribute('d', bars.map((value,i)=>{
        const h = 1 + Math.round(18 * value / peak);
        return 'M'+(4*i+2)+' '+(22-h)+'v'+(2*h);
      }).join(''));
    } catch { /* A waveform is optional. Seeking works without it. */ }
  }
  needle.onclick = () => audio.error || audio.paused ? play() : audio.pause();
  audio.onplaying = () => {
    if (!audio.paused) {
      message.textContent = '';
      state('Pause', true);
    }
  };
  audio.onwaiting = () => {
    if (!audio.paused) {
      message.textContent = 'Loading audio…';
      state('Pause');
    }
  };
  audio.onpause = () => { if (audio.paused && !audio.error) state('Play'); };
  audio.onloadedmetadata = () => { update(); drawWave(); };
  audio.ontimeupdate = update;
  audio.onerror = () => { if (audio.error && audio.src) fail(); };
  audio.onended = onNext;
  seek.oninput = () => { audio.currentTime = Number(seek.value); update(); };
  volume.oninput = () => { audio.muted = false; audio.volume = Number(volume.value)/100; };
  mute.onclick = () => {
    if (!audio.volume) { audio.volume = .35; audio.muted = false; }
    else audio.muted = !audio.muted;
  };
  audio.onvolumechange = () => {
    const silent = audio.muted || audio.volume === 0;
    mute.textContent = silent ? 'Unmute' : 'Mute';
    volume.value = audio.volume * 100;
  };
  return {select, stop, get active() { return !audio.paused && !audio.ended; }};
}
