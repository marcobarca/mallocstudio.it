// "Come lavoriamo": a pinned section. The scroll position picks the phase;
// each phase's drawing then plays on its own clock.
//   data-d="ms"        scene duration (default 2600)
//   data-k="a,b"       element draws in (wires) or fades in between a and b (0..1)
//   data-out="a,b"     element fades and shrinks away between a and b
// Scenes reset when the section leaves the viewport, so they replay on return.
(() => {
  // While the page climbs on a phone, every section shows its first step.
  const climbing = () => document.documentElement.classList.contains('going-up');
  const section = document.querySelector('.process');
  if (!section) return;
  const scenes = [...section.querySelectorAll('.scene')];
  const phases = [...section.querySelectorAll('.phase')];
  const bar = section.querySelector('.pin-bar');
  const N = scenes.length;
  const pinned = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

  const range = (attr) => attr.split(',').map(Number);
  const ins = scenes.map((sc) =>
    [...sc.querySelectorAll('[data-k]')].map((el) => {
      const [a, b] = range(el.dataset.k);
      return { el, a, b, wire: el.classList.contains('wire') };
    }),
  );
  const outs = scenes.map((sc) =>
    [...sc.querySelectorAll('[data-out]')].map((el) => {
      const [a, b] = range(el.dataset.out);
      return { el, a, b };
    }),
  );
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  const paint = (i, t) => {
    outs[i].forEach(({ el, a, b }) => {
      const v = clamp01((t - a) / (b - a));
      el.style.opacity = 1 - v;
      el.style.transform = `scale(${1 - 0.12 * v})`;
    });
    ins[i].forEach(({ el, a, b, wire }) => {
      const v = clamp01((t - a) / (b - a));
      if (wire) el.style.strokeDashoffset = 1 - v;
      else el.style.opacity = v;
    });
  };

  let current = -1;
  let raf = 0;
  const play = (i) => {
    cancelAnimationFrame(raf);
    const t0 = performance.now();
    const duration = +scenes[i].dataset.d || 2600;
    const step = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      paint(i, t);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };

  const update = () => {
    if (!pinned()) return;
    const r = section.getBoundingClientRect();
    if (r.top > innerHeight * 0.5 || r.bottom < innerHeight * 0.5) {
      if (current !== -1) {
        current = -1;
        cancelAnimationFrame(raf);
        ins.forEach((_, k) => paint(k, 0));
      }
      return;
    }
    const progress = clamp01(-r.top / (r.height - innerHeight));
    const i = climbing() ? 0 : Math.min(N - 1, Math.round(progress * (N - 1)));
    bar.style.setProperty('--p', (i + 1) / N);
    if (i === current) return;
    current = i;
    scenes.forEach((s, k) => s.classList.toggle('cur', k === i));
    phases.forEach((s, k) => s.classList.toggle('cur', k === i));
    play(i);
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();
