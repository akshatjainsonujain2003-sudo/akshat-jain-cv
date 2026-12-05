(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Smooth scroll (Lenis) — same feel as the reference site
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  // Menu overlay
  const body = document.body;
  const btn = document.querySelector('.menu-btn');
  const menu = document.querySelector('.menu');
  const setMenu = open => {
    body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  btn.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    setMenu(false);
    const target = document.querySelector(a.getAttribute('href'));
    setTimeout(() => lenis ? lenis.scrollTo(target, { offset: 0 }) : target.scrollIntoView({ behavior: 'smooth' }), 350);
  }));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Scroll reveals
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Count-up numbers
  const co = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    co.unobserve(en.target);
    const el = en.target, to = +el.dataset.to, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = to + suf; return; }
    const t0 = performance.now(), dur = 1400;
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: .4 });
  document.querySelectorAll('.count').forEach(el => co.observe(el));

  // Hero orb parallax
  const orb = document.querySelector('.hero-orb');
  if (orb && !reduce) addEventListener('scroll', () => {
    orb.style.translate = `0 ${scrollY * -0.12}px`;
  }, { passive: true });
})();
