// Motion layer: Lenis smooth scroll + GSAP ScrollTrigger (loaded from CDN in index.html).
// Everything degrades to a static, fully readable page if scripts fail or reduced motion is on.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer:fine)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  // Crawlers and audit tools (Google, AI search, Lighthouse) get the page fully visible, no scroll-gated reveals.
  const bot = /bot|crawl|spider|slurp|inspection|lighthouse|headless|preview|facebookexternalhit|linkedin/i.test(navigator.userAgent);
  const motion = !reduce && hasGsap && !bot;
  document.documentElement.classList.toggle('motion', motion);

  // ---------- Smooth scroll ----------
  let lenis = null;
  if (motion && window.Lenis) {
    document.documentElement.style.scrollBehavior = 'auto'; // native smooth scroll fights Lenis
    lenis = new Lenis({ lerp: 0.14, wheelMultiplier: 1, touchMultiplier: 1.2, smoothWheel: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    // Anchor links glide too
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const el = id.length > 1 && document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: el.classList.contains('panel') ? 0 : -90, duration: 1.4 });
      history.replaceState(null, '', id);
    }));
  }

  // ---------- Scroll progress line ----------
  const bar = document.querySelector('.progress');
  const setBar = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
  };
  addEventListener('scroll', setBar, { passive: true }); setBar();

  // ---------- Cursor ring (desktop) ----------
  if (!reduce && fine) {
    const ring = document.createElement('div'); ring.className = 'cursor'; document.body.appendChild(ring);
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; ring.classList.add('on'); }, { passive: true });
    document.addEventListener('mouseover', e => ring.classList.toggle('hover', !!e.target.closest('a,button,.track')));
    (function loop() { rx += (x - rx) * 0.18; ry += (y - ry) * 0.18; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); })();
  }

  // ---------- Hero parallax ----------
  const hero = document.querySelector('.hero-visual');
  if (hero && !reduce && fine) {
    const layers = hero.querySelectorAll('[data-depth]');
    const card = hero.querySelector('.photo-card');
    addEventListener('mousemove', e => {
      const px = e.clientX / innerWidth - 0.5, py = e.clientY / innerHeight - 0.5;
      layers.forEach(l => {
        const d = parseFloat(l.dataset.depth) * 16;
        if (l === card) l.style.setProperty('--tilt', `rotateY(${-8 + px * 12}deg) rotateX(${4 - py * 10}deg)`);
        else l.style.translate = `${px * d}px ${py * d}px`;
      });
    }, { passive: true });
  }

  // ---------- Count-up numbers ----------
  const counters = document.querySelectorAll('[data-count]');
  const runCount = el => {
    const end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (!motion) { el.textContent = end + suf; return; }
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.6, ease: 'power3.out', onUpdate: () => el.textContent = Math.round(o.v) + suf });
  };

  if (motion) {
    gsap.registerPlugin(ScrollTrigger);

    // Hero entrance
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .from('.nav', { y: -40, opacity: 0, duration: .9 })
      .from('.hero .eyebrow, .hero h1 .line, .hero .lead, .hero .open-to, .hero .cta', { y: 60, opacity: 0, filter: 'blur(10px)', duration: 1.1, stagger: .09 }, '-=.6')
      .from('.photo-card', { y: 80, opacity: 0, scale: .92, duration: 1.3 }, '-=1.1')
      .from('.platform', { scaleX: .3, opacity: 0, duration: 1.2 }, '-=1')
      .from('.chip-float', { scale: .6, opacity: 0, duration: .8, stagger: .08, ease: 'back.out(2)' }, '-=.8');

    // Reveal on scroll: fade + slide + un-blur, staggered per group
    document.querySelectorAll('[data-reveal]').forEach(group => {
      const items = group.dataset.reveal === 'children' ? group.children : [group];
      gsap.from(items, {
        y: 50, opacity: 0, filter: 'blur(8px)', duration: 1, ease: 'power3.out', stagger: .07,
        scrollTrigger: { trigger: group, start: 'top 85%', once: true }
      });
    });

    counters.forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => runCount(el) }));

    // Folders pop in
    gsap.from('.folders li', { y: 80, opacity: 0, rotateX: -30, duration: 1, ease: 'back.out(1.6)', stagger: .07,
      scrollTrigger: { trigger: '.folders', start: 'top 85%', once: true } });

    // Stacking panels: the covered panel scales down, dims and lifts its corners as the next one arrives
    const mm = gsap.matchMedia();
    mm.add('(min-width: 601px)', () => {
      const panels = gsap.utils.toArray('.panel');
      panels.forEach((p, i) => {
        const next = panels[i + 1];
        // content of each panel rises in as it arrives
        gsap.from(p.querySelectorAll('.panel-head, .opener, .highlights li, .carousel'), {
          y: 60, opacity: 0, duration: .9, ease: 'power3.out', stagger: .06,
          scrollTrigger: { trigger: p, start: 'top 70%', once: true }
        });
        if (!next) return;
        gsap.to(p, {
          scale: .92, filter: 'brightness(.6)', borderRadius: 44, ease: 'none',
          scrollTrigger: { trigger: next, start: 'top 75%', end: 'top top+=12', scrub: true }
        });
      });
    });
  } else {
    counters.forEach(runCount);
  }

  // ---------- Carousels: centre-focused cards, dots, arrows, swipe ----------
  document.querySelectorAll('.carousel').forEach(c => {
    const track = c.querySelector('.track');
    const cards = [...track.children];
    const count = c.querySelector('.count');
    const dots = document.createElement('div'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
    cards.forEach(() => dots.appendChild(document.createElement('i')));
    c.querySelector('.c-ctrl').prepend(dots);
    const pad = n => String(n).padStart(2, '0');
    const centre = card => card.offsetLeft + card.offsetWidth / 2;
    const current = () => {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0;
      cards.forEach((card, i) => { if (Math.abs(centre(card) - mid) < Math.abs(centre(cards[best]) - mid)) best = i; });
      return best;
    };
    const go = i => {
      i = (i + cards.length) % cards.length;
      track.scrollTo({ left: centre(cards[i]) - track.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
    };
    const render = () => {
      const mid = track.scrollLeft + track.clientWidth / 2, i = current();
      cards.forEach(card => {
        const d = Math.min(1, Math.abs(centre(card) - mid) / card.offsetWidth);
        card.style.setProperty('--d', d.toFixed(3));
      });
      count.textContent = `${pad(i + 1)} / ${pad(cards.length)}`;
      [...dots.children].forEach((dot, j) => dot.classList.toggle('on', j === i));
    };
    c.querySelector('.prev').addEventListener('click', () => go(current() - 1));
    c.querySelector('.next').addEventListener('click', () => go(current() + 1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
    });
    // Mouse drag on desktop (touch swipe is native)
    let down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; track.classList.add('drag'); });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; track.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; track.classList.remove('drag'); go(current()); });
    track.addEventListener('click', e => { if (moved) e.preventDefault(); }, true);
    track.addEventListener('scroll', () => requestAnimationFrame(render), { passive: true });
    addEventListener('resize', render);
    render();
  });

  addEventListener('load', () => hasGsap && ScrollTrigger.refresh());
})();

// Video cards: play muted while visible, sound toggle
(() => {
  const vids = document.querySelectorAll('.card-video video');
  if (!vids.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && e.intersectionRatio > .6 && !reduce) v.play().catch(() => {});
    else v.pause();
  }), { threshold: [0, .6, 1] });
  vids.forEach(v => io.observe(v));
  document.querySelectorAll('.v-sound').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    const v = b.parentElement.querySelector('video');
    v.muted = !v.muted; b.textContent = v.muted ? '🔇' : '🔊';
    b.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off');
    if (!v.muted) v.play().catch(() => {});
  }));
})();

// Click a card picture to view it full size
(() => {
  let down = null;
  document.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
  document.addEventListener('click', e => {
    const pic = e.target.closest('.cert-pics img');
    const card = pic ? pic.closest('li') : e.target.closest('.card');
    if (!card || (!pic && e.target.closest('a,button,video'))) return;
    const img = pic || card.querySelector('img');
    if (!img || (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6)) return;
    const cap = card.querySelector('figcaption') || (pic && { children: [...card.querySelectorAll(':scope > span, :scope > em')] });
    const lb = document.createElement('div');
    lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', img.alt);
    lb.innerHTML = `<button type="button" aria-label="Close">✕</button><img src="${img.currentSrc || img.src}" alt="${img.alt.replace(/"/g, '&quot;')}"><p>${cap ? [...cap.children].map(n => n.textContent.trim()).join(' · ') : ''}</p>`;
    const prev = document.activeElement;
    const close = () => { lb.classList.remove('on'); setTimeout(() => lb.remove(), 250); document.removeEventListener('keydown', key); window.lenis && lenis.start(); prev && prev.focus && prev.focus(); };
    const key = ev => { if (ev.key === 'Escape') close(); };
    lb.addEventListener('click', ev => { if (ev.target !== lb.querySelector('img')) close(); });
    document.addEventListener('keydown', key);
    document.body.appendChild(lb); requestAnimationFrame(() => lb.classList.add('on'));
    lb.querySelector('button').focus();
  });
})();

// Moving tool rows: repeat each list until it fills the screen, then slide by exactly one list width.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const SPEED = 38; // pixels per second
  document.querySelectorAll('.tool-row').forEach(row => {
    const list = row.querySelector('.tools');
    const items = [...list.children];
    const build = () => {
      list.querySelectorAll('[aria-hidden]').forEach(c => c.remove());
      row.classList.add('run');
      const w = items.reduce((sum, li) => sum + li.getBoundingClientRect().width + 12, 0);
      if (!w) return;
      for (let i = Math.ceil(row.clientWidth / w); i > 0; i--) {
        items.forEach(li => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); list.append(c); });
      }
      list.style.setProperty('--w', w + 'px');
      list.style.setProperty('--dur', (w / SPEED).toFixed(1) + 's');
    };
    let width = 0;
    new ResizeObserver(() => { if (row.clientWidth !== width) { width = row.clientWidth; build(); } }).observe(row);
    if (document.fonts) document.fonts.ready.then(build);
  });
})();
