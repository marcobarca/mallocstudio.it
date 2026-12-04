// "Cosa facciamo": on desktop the list switches the drawing on the right when the
// visitor clicks (or, with a mouse, hovers) an item; on phones the section is
// pinned and each swipe moves to the next service.
(() => {
  // While the page climbs on a phone, every section shows its first step.
  const climbing = () => document.documentElement.classList.contains('going-up');
  const items = [...document.querySelectorAll('.svc-item')];
  const arts = [...document.querySelectorAll('.svc-art svg')];
  if (!items.length) return;

  const show = (i) => {
    items.forEach((el, k) => el.classList.toggle('active', k === i));
    arts.forEach((el, k) => el.classList.toggle('show', k === i));
    fit();
  };

  // Phones: the section is pinned and the scroll position picks the service,
  // like "Come lavoriamo".
  const section = document.querySelector('.svc');
  const bar = section.querySelector('.svc-bar');
  const pinned = () =>
    matchMedia('(max-width: 860px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  const update = () => {
    if (!pinned()) return;
    const r = section.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    const i = climbing() ? 0 : Math.min(items.length - 1, Math.round(p * (items.length - 1)));
    bar.style.setProperty('--p', (i + 1) / items.length);
    if (i !== current) show((current = i));
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);

  // Only the visitor opens an item: no automatic advance.
  items.forEach((el, i) => {
    el.addEventListener('click', () => !pinned() && show(i));
    if (matchMedia('(hover: hover)').matches) el.addEventListener('mouseenter', () => show(i));
  });

  // Drawing text keeps the same pixel size as the page text: --k is the
  // viewBox-to-pixel ratio, used by the SVG font sizes in CSS.
  function fit() {
    arts.forEach((svg) => {
      const w = svg.getBoundingClientRect().width;
      if (w) svg.style.setProperty('--k', (svg.viewBox.baseVal.width / w).toFixed(3));
    });
  }
  fit();
  addEventListener('resize', fit);

  // Dashboard drawing: a counter that keeps moving.
  const kpi = document.getElementById('kpi');
  if (kpi) {
    let value = 1284;
    setInterval(() => {
      value += Math.round(Math.random() * 6 - 2);
      kpi.textContent = value.toLocaleString('it-IT');
    }, 900);
  }
})();
