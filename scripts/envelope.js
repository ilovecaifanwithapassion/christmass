/**
 * Interactive Envelope & Letter Reading Choreography.
 * - Single-tap touch friendly with double-tap lock
 * - GPU-composited transform & opacity sequencing
 * - Respects prefers-reduced-motion
 */

export function initEnvelopeExperience({
  landingView,
  envelopeBtn,
  letterView,
  replayBtn,
}) {
  if (!landingView || !envelopeBtn || !letterView) return () => {};

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const revealItems = Array.from(letterView.querySelectorAll('.reveal-item'));
  let state = 'idle'; // 'idle' | 'opening' | 'reading' | 'closing'
  let activeTimers = [];
  let observer = null;

  function scheduleTimer(fn, delayMs) {
    const id = setTimeout(fn, delayMs);
    activeTimers.push(id);
    return id;
  }

  function clearAllTimers() {
    activeTimers.forEach((id) => clearTimeout(id));
    activeTimers = [];
  }

  function disconnectObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function resetRevealItems() {
    disconnectObserver();
    revealItems.forEach((el) => {
      el.classList.remove('is-revealed');
      el.style.transitionDelay = '';
    });
  }

  function revealLetterParagraphs() {
    const reduced = motionQuery.matches;

    if (reduced) {
      revealItems.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    // Stagger initial items smoothly, observe lower items as user scrolls naturally
    if ('IntersectionObserver' in window) {
      let initialVisibleCount = 0;

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const target = entry.target;
            if (!target.classList.contains('is-revealed')) {
              const delay = Math.min(initialVisibleCount * 95, 380);
              target.style.transitionDelay = `${delay}ms`;
              initialVisibleCount += 1;
              requestAnimationFrame(() => {
                target.classList.add('is-revealed');
              });
            }
            observer?.unobserve(target);
          });
        },
        {
          root: null,
          threshold: 0.08,
          rootMargin: '0px 0px -4% 0px',
        }
      );

      revealItems.forEach((el) => observer.observe(el));

      // Safety fallback: ensure all paragraphs become visible after natural read time
      scheduleTimer(() => {
        revealItems.forEach((el) => {
          if (!el.classList.contains('is-revealed')) {
            el.style.transitionDelay = '0ms';
            el.classList.add('is-revealed');
          }
        });
      }, 2800);
    } else {
      revealItems.forEach((el, idx) => {
        el.style.transitionDelay = `${Math.min(idx * 90, 450)}ms`;
        requestAnimationFrame(() => el.classList.add('is-revealed'));
      });
    }
  }

  function openEnvelope() {
    if (state !== 'idle') return;
    state = 'opening';
    envelopeBtn.disabled = true;
    envelopeBtn.setAttribute('aria-expanded', 'true');

    const reduced = motionQuery.matches;
    landingView.classList.add('is-opening');

    if (reduced) {
      landingView.classList.add('is-fading');
      scheduleTimer(() => {
        landingView.hidden = true;
        letterView.hidden = false;
        window.scrollTo({ top: 0, behavior: 'auto' });
        requestAnimationFrame(() => {
          letterView.classList.add('is-visible');
          revealLetterParagraphs();
          state = 'reading';
        });
      }, 180);
      return;
    }

    // 1. Mid-flap open: push flap behind the emerging letter card
    scheduleTimer(() => {
      landingView.classList.add('is-flap-behind');
    }, 340);

    // 2. Slide letter card smoothly upward out of the pocket
    scheduleTimer(() => {
      landingView.classList.add('is-letter-rising');
    }, 480);

    // 3. Crossfade into the comfortable mobile letter-reading view
    scheduleTimer(() => {
      landingView.classList.add('is-fading');
    }, 1020);

    scheduleTimer(() => {
      landingView.hidden = true;
      letterView.hidden = false;
      window.scrollTo({ top: 0, behavior: 'auto' });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          letterView.classList.add('is-visible');
          revealLetterParagraphs();
          state = 'reading';
        });
      });
    }, 1440);
  }

  function returnToEnvelope() {
    if (state !== 'reading') return;
    state = 'closing';
    clearAllTimers();

    const reduced = motionQuery.matches;
    letterView.classList.remove('is-visible');

    scheduleTimer(() => {
      letterView.hidden = true;
      resetRevealItems();

      landingView.classList.remove(
        'is-opening',
        'is-flap-behind',
        'is-letter-rising',
        'is-fading'
      );
      landingView.hidden = false;
      envelopeBtn.disabled = false;
      envelopeBtn.setAttribute('aria-expanded', 'false');
      window.scrollTo({ top: 0, behavior: 'auto' });
      state = 'idle';
    }, reduced ? 160 : 480);
  }

  envelopeBtn.addEventListener('click', openEnvelope);
  if (replayBtn) {
    replayBtn.addEventListener('click', returnToEnvelope);
  }

  return () => {
    clearAllTimers();
    disconnectObserver();
    envelopeBtn.removeEventListener('click', openEnvelope);
    if (replayBtn) {
      replayBtn.removeEventListener('click', returnToEnvelope);
    }
  };
}
