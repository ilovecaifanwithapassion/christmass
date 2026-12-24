/**
 * Lightweight, adaptive canvas snowfall.
 * - Caps DPR at 2 for mid-range mobile performance
 * - Scales flake count by viewport width and adapts if FPS drops
 * - Pauses automatically when tab is hidden or reduced motion is enabled
 */

export function initSnowfall(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return () => {};

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafId = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let flakes = [];
  let lastTime = 0;
  let slowFrames = 0;
  let isReducedMotion = motionQuery.matches;

  function targetFlakeCount() {
    if (isReducedMotion) return 0;
    const isNarrow = window.innerWidth < 600;
    return isNarrow ? 22 : 36;
  }

  function createFlake(startTop = false) {
    const radius = 1.1 + Math.random() * 2.1;
    return {
      x: Math.random() * width,
      y: startTop ? -8 - Math.random() * 30 : Math.random() * height,
      r: radius,
      speedY: 14 + Math.random() * 20 + radius * 3.5,
      driftAmp: 8 + Math.random() * 14,
      driftFreq: 0.35 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.4,
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const desired = targetFlakeCount();
    if (flakes.length > desired) {
      flakes.length = desired;
    } else {
      while (flakes.length < desired) {
        flakes.push(createFlake(false));
      }
    }
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    ctx.clearRect(0, 0, width, height);
  }

  function tick(now) {
    if (document.hidden || isReducedMotion) {
      stop();
      return;
    }

    if (!lastTime) lastTime = now;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    // Gracefully simplify on slower mid-range mobile devices
    if (dt > 0.042) {
      slowFrames += 1;
      if (slowFrames >= 8 && flakes.length > 10) {
        flakes.length = Math.ceil(flakes.length * 0.65);
        slowFrames = 0;
      }
    } else {
      slowFrames = Math.max(0, slowFrames - 1);
    }

    ctx.clearRect(0, 0, width, height);
    const t = now * 0.001;

    for (let i = 0; i < flakes.length; i += 1) {
      const f = flakes[i];
      f.y += f.speedY * dt;
      const swayX = f.x + Math.sin(t * f.driftFreq + f.phase) * f.driftAmp;

      if (f.y > height + 10) {
        flakes[i] = createFlake(true);
        continue;
      }

      ctx.beginPath();
      ctx.arc(swayX, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 252, 246, ${f.alpha})`;
      ctx.fill();
    }

    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (isReducedMotion || document.hidden || rafId !== null) return;
    lastTime = 0;
    rafId = requestAnimationFrame(tick);
  }

  function handleVisibility() {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  }

  function handleMotionChange(event) {
    isReducedMotion = event.matches;
    if (isReducedMotion) {
      stop();
    } else {
      resize();
      start();
    }
  }

  resize();
  start();

  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);
  motionQuery.addEventListener('change', handleMotionChange);

  return () => {
    stop();
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', handleVisibility);
    motionQuery.removeEventListener('change', handleMotionChange);
  };
}
