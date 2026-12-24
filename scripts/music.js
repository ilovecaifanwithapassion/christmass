/**
 * Discreet optional background music controller.
 *
 * Audio file location: ./assets/audio/christmas-music.m4a
 */

export const AUDIO_PLACEHOLDER_PATH = './assets/audio/christmas-music.m4a';

export function initMusicControls({ toggleBtn, labelEl, noteEl, audioEl }) {
  if (!toggleBtn || !audioEl) return () => {};

  let isPlaying = false;
  let isFallbackChime = false;
  let hasAttemptedFile = false;
  let fileAvailable = true;
  let fadeRaf = null;
  let noteTimeout = null;

  // Gentle Web Audio music-box chime fallback when the user has not added their MP3 yet
  let audioCtx = null;
  let chimeTimer = null;

  function showNote(message, durationMs = 4500) {
    if (!noteEl) return;
    noteEl.textContent = message;
    noteEl.classList.add('is-visible');
    if (noteTimeout) clearTimeout(noteTimeout);
    noteTimeout = setTimeout(() => {
      noteEl.classList.remove('is-visible');
    }, durationMs);
  }

  function setUiState(playing) {
    isPlaying = playing;
    toggleBtn.setAttribute('aria-pressed', String(playing));
    toggleBtn.setAttribute(
      'aria-label',
      playing ? 'Pause Christmas music' : 'Play Christmas music'
    );
    if (labelEl) {
      labelEl.textContent = playing ? 'Playing' : 'Music';
    }
  }

  function fadeVolume(target, durationMs = 700, onDone) {
    if (fadeRaf) cancelAnimationFrame(fadeRaf);
    const startVol = audioEl.volume;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / durationMs, 1);
      audioEl.volume = startVol + (target - startVol) * progress;
      if (progress < 1) {
        fadeRaf = requestAnimationFrame(step);
      } else {
        fadeRaf = null;
        if (onDone) onDone();
      }
    }

    fadeRaf = requestAnimationFrame(step);
  }

  function playGentleChimeLoop() {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      showNote('Unable to play assets/audio/christmas-music.m4a');
      setUiState(false);
      return;
    }

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    // Soft winter major-7th / bell arpeggio (Hz)
    const notes = [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 659.25];
    let stepIndex = 0;

    const triggerNote = () => {
      if (!audioCtx || !isFallbackChime) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[stepIndex % notes.length], now);
      stepIndex += 1;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 1.55);
    };

    isFallbackChime = true;
    setUiState(true);
    triggerNote();
    chimeTimer = setInterval(triggerNote, 900);
    showNote('Gentle chime · Using fallback audio', 4200);
  }

  function stopGentleChimeLoop() {
    isFallbackChime = false;
    if (chimeTimer) {
      clearInterval(chimeTimer);
      chimeTimer = null;
    }
  }

  async function startAudio() {
    if (!fileAvailable) {
      playGentleChimeLoop();
      return;
    }

    if (!hasAttemptedFile) {
      hasAttemptedFile = true;
      audioEl.src = AUDIO_PLACEHOLDER_PATH;
    }

    audioEl.volume = 0;

    try {
      await audioEl.play();
      setUiState(true);
      fadeVolume(0.55, 900);
    } catch {
      fileAvailable = false;
      playGentleChimeLoop();
    }
  }

  function pauseAudio() {
    if (isFallbackChime) {
      stopGentleChimeLoop();
      setUiState(false);
      return;
    }

    setUiState(false);
    fadeVolume(0, 400, () => {
      audioEl.pause();
    });
  }

  function handleToggle() {
    if (isPlaying) {
      pauseAudio();
    } else {
      startAudio();
    }
  }

  function handleAudioError() {
    fileAvailable = false;
    if (isPlaying && !isFallbackChime) {
      playGentleChimeLoop();
    }
  }

  toggleBtn.addEventListener('click', handleToggle);
  audioEl.addEventListener('error', handleAudioError);

  return () => {
    if (fadeRaf) cancelAnimationFrame(fadeRaf);
    if (noteTimeout) clearTimeout(noteTimeout);
    stopGentleChimeLoop();
    if (audioCtx && audioCtx.state !== 'closed') {
      audioCtx.close().catch(() => {});
    }
    toggleBtn.removeEventListener('click', handleToggle);
    audioEl.removeEventListener('error', handleAudioError);
  };
}
