// Small interface behaviours: solid navbar after the top, reveal on scroll,
// magnetic buttons.
(() => {
  const nav = document.querySelector('nav');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 40), { passive: true });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Reveal on scroll, with a small stagger among siblings. Not on phones: with
  // step scrolling the text must already be there when the screen arrives.
  if (!matchMedia('(max-width: 860px)').matches) {
  const selector = ['.h2', '.label', '.svc-list', '.svc-item', '.contact .pill', 'footer .wrap'].join(',');
  document.querySelectorAll(selector).forEach((el) => {
    if (el.closest('.hero')) return;
    el.classList.add('rv');
    const siblings = [...el.parentElement.children].filter((c) => c.matches(selector));
    el.style.setProperty('--d', siblings.indexOf(el) * 0.05 + 's');
  });
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      }),
    { threshold: 0, rootMargin: '0px 0px 35% 0px' },
  );
  document.querySelectorAll('.rv').forEach((el) => io.observe(el));
  }

  // Buttons follow the cursor a little.
  document.querySelectorAll('.pill').forEach((b) => {
    b.addEventListener('mousemove', (e) => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.25;
      const y = (e.clientY - r.top - r.height / 2) * 0.35;
      b.style.transform = `translate(${x}px,${y}px)`;
    });
    b.addEventListener('mouseleave', () => (b.style.transform = ''));
  });
})();
