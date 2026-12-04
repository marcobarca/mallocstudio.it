// Hero drawing: the app window cycles through its scenes. Between two scenes the
// content is "kneaded": an SVG turbulence displacement that peaks while the
// scenes swap, plus a slight squash and stretch.
(() => {
  const scenes = [...document.querySelectorAll('.hero-art .scene')];
  if (!scenes.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const group = document.querySelector('.hero-art .scenes');
  const turbulence = document.getElementById('morphT');
  const displacement = document.getElementById('morphD');
  const HOLD = 4500; // ms between two transitions
  const DURATION = 900; // ms of the transition itself

  // Phones (Safari above all) render the SVG displacement filter badly or not
  // at all: there the scenes just cross-fade.
  const simple = matchMedia('(max-width: 860px), (hover: none)').matches;

  const swap = () => {
    scenes[index].classList.remove('on');
    index = (index + 1) % scenes.length;
    const next = scenes[index];
    next.style.display = 'none'; // force the CSS animations to restart
    void next.getBoundingClientRect();
    next.style.display = '';
    next.classList.add('on');
  };

  let index = 0;
  let busy = false;

  const morph = () => {
    if (busy || document.hidden) return;
    if (simple) return swap();
    busy = true;
    group.setAttribute('filter', 'url(#morph)');
    const t0 = performance.now();
    let swapped = false;

    const frame = (now) => {
      const t = Math.min(1, (now - t0) / DURATION);
      const e = Math.sin(Math.PI * t); // 0 -> 1 -> 0
      displacement.setAttribute('scale', (e * 90).toFixed(1));
      turbulence.setAttribute('baseFrequency', (0.008 + 0.018 * e + 0.004 * Math.sin(now / 90)).toFixed(4));
      turbulence.setAttribute('seed', String(3 + (Math.floor(now / 120) % 7)));
      const wobble = 0.06 * Math.sin(now / 110) * e;
      group.style.transform = `scale(${(1 + wobble).toFixed(3)},${(1 - wobble).toFixed(3)})`;

      if (!swapped && t >= 0.5) {
        swapped = true;
        swap();
      }

      if (t < 1) return requestAnimationFrame(frame);
      displacement.setAttribute('scale', '0');
      group.removeAttribute('filter');
      group.style.transform = '';
      busy = false;
    };
    requestAnimationFrame(frame);
  };

  setInterval(morph, HOLD);
})();
