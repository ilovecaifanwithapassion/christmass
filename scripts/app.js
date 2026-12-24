import { initSnowfall } from './snow.js';
import { initMusicControls } from './music.js';
import { initEnvelopeExperience } from './envelope.js';

function bootstrap() {
  const snowCanvas = document.getElementById('snowCanvas');
  const landingView = document.getElementById('landingView');
  const envelopeBtn = document.getElementById('envelopeButton');
  const letterView = document.getElementById('letterView');
  const replayBtn = document.getElementById('replayButton');

  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');
  const musicNote = document.getElementById('musicNote');
  const bgMusic = document.getElementById('bgMusic');

  const cleanups = [
    initSnowfall(snowCanvas),
    initEnvelopeExperience({
      landingView,
      envelopeBtn,
      letterView,
      replayBtn,
    }),
    initMusicControls({
      toggleBtn: musicToggle,
      labelEl: musicLabel,
      noteEl: musicNote,
      audioEl: bgMusic,
    }),
  ];

  window.addEventListener(
    'pagehide',
    () => {
      cleanups.forEach((fn) => fn && fn());
    },
    { once: true }
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
