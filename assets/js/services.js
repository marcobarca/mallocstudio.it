// "Cosa facciamo": the list switches the drawing on the right. It advances on its
// own until the visitor hovers or clicks an item.
(() => {
  const items = [...document.querySelectorAll('.svc-item')];
  const arts = [...document.querySelectorAll('.svc-art svg')];
  if (!items.length) return;

  const show = (i) => {
    items.forEach((el, k) => el.classList.toggle('active', k === i));
    arts.forEach((el, k) => el.classList.toggle('show', k === i));
  };

  let current = 0;
  let userPicked = false;
  items.forEach((el, i) => {
    const pick = () => {
      userPicked = true;
      current = i;
      show(i);
    };
    el.addEventListener('mouseenter', pick);
    el.addEventListener('click', pick);
  });
  setInterval(() => {
    if (userPicked) return;
    current = (current + 1) % items.length;
    show(current);
  }, 4000);

  // Drawing text keeps the same pixel size as the page text: --k is the
  // viewBox-to-pixel ratio, used by the SVG font sizes in CSS.
  const fit = () =>
    arts.forEach((svg) => {
      const w = svg.getBoundingClientRect().width;
      if (w) svg.style.setProperty('--k', (svg.viewBox.baseVal.width / w).toFixed(3));
    });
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
