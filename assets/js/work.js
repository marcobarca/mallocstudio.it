// "Lavori recenti" on phones: the section is pinned and each swipe shows the
// next project, like "Come lavoriamo".
(() => {
  // While the page climbs on a phone, every section shows its first step.
  const climbing = () => document.documentElement.classList.contains('going-up');
  const section = document.querySelector('.work');
  const cases = section ? [...section.querySelectorAll('.case')] : [];
  if (!cases.length) return;
  const bar = section.querySelector('.work-bar');
  const pinned = () =>
    matchMedia('(max-width: 860px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;

  let current = -1;
  const update = () => {
    if (!pinned()) return;
    const r = section.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    const i = climbing() ? 0 : Math.min(cases.length - 1, Math.round(p * (cases.length - 1)));
    bar.style.setProperty('--p', (i + 1) / cases.length);
    if (i === current) return;
    current = i;
    cases.forEach((c, k) => c.classList.toggle('cur', k === i));
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();
