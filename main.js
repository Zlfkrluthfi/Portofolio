// Vanilla JS, no dependencies. Respects prefers-reduced-motion.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Hero parallax (mouse) ---
  const hero = document.querySelector('.hero-visual');
  if (hero && !reduce && matchMedia('(pointer:fine)').matches) {
    const layers = hero.querySelectorAll('[data-depth]');
    const card = hero.querySelector('.photo-card');
    let raf;
    window.addEventListener('mousemove', e => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        layers.forEach(l => {
          const d = parseFloat(l.dataset.depth) * 14;
          if (l === card) l.style.transform = `rotateY(${-10 + x * 12}deg) rotateX(${5 - y * 10}deg)`;
          else l.style.transform = `translate(${x * d}px, ${y * d}px)`;
        });
      });
    }, { passive: true });
  }

  // --- Stacking panels: shrink/dim the panel being covered ---
  const panels = [...document.querySelectorAll('.panel')];
  const stacking = () => !reduce && innerWidth > 600;
  let ticking = false;
  const update = () => {
    ticking = false;
    panels.forEach((p, i) => {
      const next = panels[i + 1];
      if (!next || !stacking()) { p.style.transform = ''; p.style.filter = ''; return; }
      const top = next.getBoundingClientRect().top;
      const start = innerHeight, end = 90;
      const t = Math.min(1, Math.max(0, (start - top) / (start - end)));
      p.style.transform = `scale(${1 - t * 0.05})`;
      p.style.filter = `brightness(${1 - t * 0.35})`;
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  // A panel taller than the screen sticks with a negative top, so its carousel is always reachable.
  const fitTops = () => panels.forEach(p => {
    p.style.top = stacking() ? Math.min(90, innerHeight - p.offsetHeight - 16) + 'px' : '';
  });
  addEventListener('resize', () => { fitTops(); update(); });
  fitTops(); update();

  // --- Carousels ---
  document.querySelectorAll('.carousel').forEach(c => {
    const track = c.querySelector('.track');
    const cards = [...track.children];
    const count = c.querySelector('.count');
    const pad = n => String(n).padStart(2, '0');
    const idx = () => {
      const l = track.scrollLeft;
      let best = 0;
      cards.forEach((card, i) => { if (Math.abs(card.offsetLeft - track.offsetLeft - l) < Math.abs(cards[best].offsetLeft - track.offsetLeft - l)) best = i; });
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = cards.length - 1;
      return best;
    };
    const go = i => {
      i = Math.max(0, Math.min(cards.length - 1, i));
      track.scrollTo({ left: cards[i].offsetLeft - track.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    };
    const render = () => { count.textContent = `${pad(idx() + 1)} / ${pad(cards.length)}`; };
    c.querySelector('.prev').addEventListener('click', () => go(idx() - 1));
    c.querySelector('.next').addEventListener('click', () => go(idx() + 1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx() - 1); }
    });
    track.addEventListener('scroll', () => requestAnimationFrame(render), { passive: true });
    render();
  });
})();
