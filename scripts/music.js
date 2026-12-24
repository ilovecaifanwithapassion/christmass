/**
 * Discreet optional background music controller.
 *
 * Audio file location: ./assets/audio/christmas-music.m4a
 */

export const AUDIO_PLACEHOLDER_PATH = './assets/audio/christmas-music.m4a';

export function initMusicControls({ toggleBtn, labelEl, noteEl, audioEl }) {
  if (!toggleBtn || !audioEl) return () => {};

  let isPlaying = false;
  let hasLoadedSrc = false;
  let fadeRaf = null;
  let noteTimeout = null;

  function showNote(message, durationMs = 4000) {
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

  async function startAudio() {
    if (!hasLoadedSrc) {
      hasLoadedSrc = true;
      audioEl.src = AUDIO_PLACEHOLDER_PATH;
    }

    audioEl.volume = 0;

    try {
      await audioEl.play();
      setUiState(true);
      fadeVolume(0.55, 900);
    } catch {
      setUiState(false);
      showNote('Unable to play audio. Tap again to retry.');
    }
  }

  function pauseAudio() {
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
    setUiState(false);
    showNote('Audio file could not be loaded.');
  }

  toggleBtn.addEventListener('click', handleToggle);
  audioEl.addEventListener('error', handleAudioError);

  return () => {
    if (fadeRaf) cancelAnimationFrame(fadeRaf);
    if (noteTimeout) clearTimeout(noteTimeout);
    toggleBtn.removeEventListener('click', handleToggle);
    audioEl.removeEventListener('error', handleAudioError);
  };
}
