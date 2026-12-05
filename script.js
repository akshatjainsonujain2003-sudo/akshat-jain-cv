(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;
  const $ = (s, c=document) => c.querySelector(s);
  const $$ = (s, c=document) => [...c.querySelectorAll(s)];

  /* Smooth scroll (desktop only — native momentum is better on phones) */
  let lenis = null;
  if (window.Lenis && !reduce && matchMedia('(hover:hover) and (min-width:1000px)').matches) {
    lenis = new Lenis({ duration: 1.1 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    lenis.stop();
  }

  /* Reveal on scroll */
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => { if (!el.closest('.hero')) io.observe(el); });

  /* Count-ups */
  const countUp = el => {
    const end = +el.dataset.count; if (!end || reduce) return;
    const t0 = performance.now(), dur = 1100;
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = '0'; requestAnimationFrame(tick);
  };

  /* Short loader: counter + rotating greeting */
  const loader = $('.loader'), countEl = $('#count'), hello = $('#hello');
  const greetings = ['Hello', 'नमस्ते', 'Welcome'];
  let started = false;
  const start = () => {
    if (started) return; started = true;
    loader.classList.add('done');
    body.classList.remove('loading');
    if (lenis) lenis.start();
    setTimeout(() => {
      $$('.hero .reveal').forEach((el, i) => setTimeout(() => el.classList.add('in'), i * 110));
      $$('.stats b').forEach(countUp);
    }, 300);
    setTimeout(() => loader.remove(), 1100);
  };
  if (reduce) { start(); }
  else {
    const t0 = performance.now(), dur = 1300;
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1);
      countEl.textContent = Math.round((1 - Math.pow(1 - p, 2)) * 100);
      hello.textContent = greetings[Math.min(Math.floor(p * greetings.length), greetings.length - 1)];
      if (p < 1) requestAnimationFrame(tick); else setTimeout(start, 150);
    };
    requestAnimationFrame(tick);
    setTimeout(start, 3500); // safety
  }

  /* Menu */
  const btn = $('.menu-btn'), menu = $('.menu');
  const setMenu = open => {
    body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  btn.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  $$('a', menu).forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); setMenu(false);
    const t = $(a.getAttribute('href'));
    setTimeout(() => lenis ? lenis.scrollTo(t, { offset: 0 }) : t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }), 350);
  }));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* Scroll progress */
  const bar = $('.progress i');
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  if (reduce || !matchMedia('(hover:hover)').matches) return;

  /* Desktop only: cursor glow + magnetic buttons */
  const cur = $('.cursor');
  let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
  (function loop(){ cx += (tx - cx) * .08; cy += (ty - cy) * .08; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
  $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .2}px,${(e.clientY - r.top - r.height / 2) * .3}px)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });
})();
