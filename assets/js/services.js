// "Cosa facciamo": the list switches the drawing on the right when the visitor
// clicks (or, with a mouse, hovers) an item.
(() => {
  const items = [...document.querySelectorAll('.svc-item')];
  const arts = [...document.querySelectorAll('.svc-art svg')];
  if (!items.length) return;

  // On phones the drawing box moves inside the open item, under its text.
  const box = document.querySelector('.svc-art');
  const home = box.parentElement;
  const phone = matchMedia('(max-width: 860px)');
  let currentItem = 0;
  const place = () => {
    const target = phone.matches ? items[currentItem] : home;
    if (box.parentElement !== target) target.append(box);
  };

  const show = (i) => {
    currentItem = i;
    items.forEach((el, k) => el.classList.toggle('active', k === i));
    arts.forEach((el, k) => el.classList.toggle('show', k === i));
    place();
    fit();
  };

  // Only the visitor opens an item: no automatic advance.
  items.forEach((el, i) => {
    el.addEventListener('click', () => show(i));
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
  place();
  fit();
  addEventListener('resize', () => {
    place();
    fit();
  });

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
