// Step scrolling: one gesture (wheel, key or touch swipe) moves exactly one step
// (a section, a screenful of a tall section, or a phase inside the pinned
// "Come lavoriamo" on desktop). Going down is limited to one step at a time;
// going up can queue steps. Also renders the side dots and handles anchor links.
(() => {
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const enabled = () => innerWidth > 860 && !reduced();
  const pinned = () => !reduced(); // "Come lavoriamo" is pinned on every screen
  const sections = () => document.querySelectorAll('header.hero, main > section');
  const DOT_LABELS = { hero: 'Home', servizi: 'Servizi', progetti: 'Progetti', contatti: 'Contatti' };

  let stops = [];
  let starts = []; // top of each section: going up lands only on these
  let moving = false;
  let queued = 0;

  const buildStops = () => {
    const vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    const list = [];
    sections().forEach((el) => {
      const top = el.getBoundingClientRect().top + scrollY;
      const h = el.offsetHeight;
      const phone = innerWidth <= 860 && !reduced();
      const steps = el.classList.contains('process') && pinned() ? '.scene'
        : el.classList.contains('svc') && pinned() ? '.svc-item'
        : phone && el.classList.contains('work') ? '.case' : null;
      if (steps) {
        const n = el.querySelectorAll(steps).length;
        for (let i = 0; i < n; i++) list.push(top + ((h - vh) * i) / (n - 1));
      } else {
        list.push(top);
        // A section only slightly taller than the screen gets no extra step.
        if (h - vh > vh * 0.25) {
          for (let y = top + vh * 0.85; y < top + h - vh; y += vh * 0.85) list.push(y);
          list.push(top + h - vh);
        }
      }
    });
    list.push(max);
    starts = [...sections()].map((el) => Math.round(Math.min(max, el.getBoundingClientRect().top + scrollY)));
    stops = [...new Set(list.map((v) => Math.round(Math.min(max, Math.max(0, v)))))].sort((a, b) => a - b);
  };

  const nearest = () => {
    let best = 0;
    let dist = Infinity;
    stops.forEach((v, i) => {
      const d = Math.abs(v - scrollY);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    return best;
  };

  // Starts moving at once with an ease-out, so there is no perceived lag.
  const tween = (to, done) => {
    moving = true;
    const from = scrollY;
    const delta = to - from;
    const duration = Math.min(520, 320 + Math.abs(delta) * 0.1);
    const t0 = performance.now();
    const ease = (x) => 1 - Math.pow(1 - x, 4);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / duration);
      scrollTo(0, from + delta * ease(k));
      if (k < 1) return requestAnimationFrame(step);
      moving = false;
      if (done) done();
      if (queued) {
        const dir = queued;
        queued = 0;
        go(dir);
      }
    };
    requestAnimationFrame(step);
  };

  const go = (dir) => {
    if (!stops.length) buildStops();
    // Phones: going up skips the inner steps: straight to the top of the section, where
    // its progress starts over; one more step up reaches the previous section.
    if (dir < 0 && innerWidth <= 860) {
      const prev = starts.filter((y) => y < scrollY - 4).pop();
      if (prev === undefined) return;
      // Sections are already reset while the page climbs, no visible rewind.
      const root = document.documentElement;
      root.classList.add('going-up');
      dispatchEvent(new Event('scroll'));
      tween(prev, () => {
        root.classList.remove('going-up');
        dispatchEvent(new Event('scroll'));
      });
      return;
    }
    const i = nearest();
    const atStop = Math.abs(stops[i] - scrollY) < 4;
    let j = atStop ? i + dir : dir > 0 ? (stops[i] > scrollY ? i : i + 1) : stops[i] < scrollY ? i : i - 1;
    j = Math.max(0, Math.min(stops.length - 1, j));
    if (Math.abs(stops[j] - scrollY) >= 1) tween(stops[j]);
  };

  // Mouse wheel: every notch fires. Touchpad: one swipe is one step, its
  // inertia is ignored. Going down, input is ignored until the wheel is quiet.
  let lastWheel = 0;
  let lastMag = 0;
  let downHold = false;
  let holdTimer = 0;
  const holdDown = () => {
    downHold = true;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => (downHold = false), 220);
  };
  addEventListener(
    'wheel',
    (e) => {
      if (!enabled() || e.ctrlKey) return;
      e.preventDefault();
      const now = performance.now();
      const gap = now - lastWheel;
      const mag = Math.abs(e.deltaY);
      const dir = Math.sign(e.deltaY);
      lastWheel = now;
      if (!dir) return;
      const notch = e.deltaMode === 1 || (mag >= 50 && Number.isInteger(e.deltaY));
      const fire = notch || gap > 120 || mag > lastMag * 1.8 + 6;
      lastMag = mag;
      if (dir > 0) {
        if (moving || downHold) return holdDown();
        if (!fire) return;
        holdDown();
        return go(1);
      }
      if (!fire) return;
      if (moving) queued = dir;
      else go(dir);
    },
    { passive: false },
  );

  // Touch: a vertical swipe moves one step; native scrolling is suppressed.
  let touchY = null;
  let touchX = 0;
  addEventListener(
    'touchstart',
    (e) => {
      if (reduced() || e.touches.length > 1) return (touchY = null);
      touchY = e.touches[0].clientY;
      touchX = e.touches[0].clientX;
    },
    { passive: true },
  );
  addEventListener(
    'touchmove',
    (e) => {
      if (touchY === null) return;
      // At the top, pulling down is left to the browser (pull to refresh).
      if (scrollY <= 0 && e.touches[0].clientY > touchY) return (touchY = null);
      if (e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  addEventListener(
    'touchend',
    (e) => {
      if (touchY === null) return;
      const t = e.changedTouches[0];
      const dy = touchY - t.clientY;
      const dx = touchX - t.clientX;
      touchY = null;
      if (Math.abs(dy) < 40 || Math.abs(dy) < Math.abs(dx)) return;
      const dir = Math.sign(dy);
      if (moving) {
        if (dir < 0) queued = dir;
      } else go(dir);
    },
    { passive: true },
  );

  addEventListener('keydown', (e) => {
    if (!enabled() || e.target.closest('input,textarea,select')) return;
    const map = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 };
    if (!map[e.key]) return;
    e.preventDefault();
    const dir = e.shiftKey && e.key === ' ' ? -1 : map[e.key];
    if (moving) {
      if (dir < 0) queued = dir;
    } else go(dir);
  });

  // Side dots: one per section; "Come lavoriamo" is a single dot.
  const dotsEl = document.querySelector('.dots');
  let dots = [];
  const markDot = () => {
    let active = 0;
    dots.forEach((d, i) => {
      if (scrollY >= d.y - innerHeight * 0.4) active = i;
    });
    if (scrollY >= document.documentElement.scrollHeight - innerHeight - 2) active = dots.length - 1;
    dots.forEach((d, i) => d.button.classList.toggle('on', i === active));
  };
  const renderDots = () => {
    if (!dotsEl) return;
    dotsEl.innerHTML = '';
    const max = document.documentElement.scrollHeight - innerHeight;
    dots = [...sections()].map((el) => {
      const y = Math.round(Math.min(max, el.getBoundingClientRect().top + scrollY));
      const label = el.classList.contains('process')
        ? 'Come lavoriamo'
        : DOT_LABELS[el.classList.contains('hero') ? 'hero' : el.id] || '';
      const button = document.createElement('button');
      button.setAttribute('aria-label', label);
      button.innerHTML = `<span>${label}</span><i></i>`;
      button.addEventListener('click', () => tween(y));
      dotsEl.append(button);
      return { y, button };
    });
    markDot();
  };
  addEventListener('scroll', markDot, { passive: true });

  // In-page links use the same motion as the steps.
  document.querySelectorAll('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      const target = href === '#' ? document.body : document.querySelector(href);
      if (!target || reduced()) return;
      e.preventDefault();
      tween(Math.round(target.getBoundingClientRect().top + scrollY));
    }),
  );

  const rebuild = () => {
    buildStops();
    renderDots();
  };
  addEventListener('load', rebuild);
  addEventListener('resize', rebuild);
  setTimeout(rebuild, 600);
})();
