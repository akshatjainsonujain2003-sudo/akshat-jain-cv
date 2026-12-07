(function(){
  const $ = (s, c=document) => c.querySelector(s);
  const $$ = (s, c=document) => [...c.querySelectorAll(s)];
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = matchMedia('(min-width:1000px) and (hover:hover)').matches;
  const hasGsap = !!window.gsap && !!window.ScrollTrigger;

  /* ---------- Menu (works even without GSAP) ---------- */
  const btn = $('.menu-btn'), menu = $('.menu');
  let lenis = null;
  const setMenu = open => {
    body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  const goTo = sel => {
    const t = $(sel); if (!t) return;
    if (lenis) lenis.scrollTo(t, { offset: sel === '#top' ? 0 : -10 });
    else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  btn.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  $$('a', menu).forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); setMenu(false);
    setTimeout(() => goTo(a.getAttribute('href')), 380);
  }));
  $$('.lap a, .dock a, .job-link, .logo').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href'); if (h && h[0] === '#') { e.preventDefault(); goTo(h); }
  }));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });


  /* ---------- Live iframe previews (scaled, lazy) ---------- */
  const vps = $$('.viewport');
  const fit = vp => {
    const w = +vp.dataset.w, hgt = +vp.dataset.h, f = $('iframe', vp);
    vp.style.setProperty('--ar', w + '/' + hgt);
    if (f) { f.style.width = w + 'px'; f.style.height = hgt + 'px'; }
    vp.style.setProperty('--s', vp.clientWidth / w);
    const p = $('.pan', vp);
    if (p) { const d = Math.max(p.clientHeight - vp.clientHeight, 0); p.style.setProperty('--dist', d + 'px'); }
  };
  vps.forEach(fit);
  $$('.pan').forEach(p => p.addEventListener('load', () => fit(p.closest('.viewport'))));
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(es => es.forEach(e => fit(e.target))); vps.forEach(v => ro.observe(v)); }
  const loadFrame = f => { if (!f || !f.dataset.src || f.src) return; f.addEventListener('load', () => f.classList.add('ready'), { once: true }); f.src = f.dataset.src; };
  const frameIO = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { loadFrame($('iframe', en.target)); frameIO.unobserve(en.target); } }), { rootMargin: '300px 600px' });
  vps.forEach(v => frameIO.observe(v));
  /* Keepsake: fanned preview cards + Business / Gifts tabs */
  const fan = $('#fan');
  if (fan) {
    const cards = $$('.fcard', fan), n = cards.length, dots = $$('#fanDots i');
    const meta = [
      ['For Business', 'Mobile page', 'QR menu, loyalty card and WhatsApp orders for local businesses.', 'https://getkeepsake.in'],
      ['For Business', 'Website', 'A shop page, menu and UPI behind a single QR — ready in minutes.', 'https://getkeepsake.in'],
      ['Gifts', 'Mobile page', 'Personalised digital keepsakes: photos, a song and a letter.', 'https://getkeepsake.in/gifts'],
      ['Gifts', 'Website', 'Opened from a QR card, shared by link — from ₹99.', 'https://getkeepsake.in/gifts']
    ];
    const prevO = new Array(n).fill(0); let act = 0, timer = null, touched = false;
    const render = () => {
      cards.forEach((c, i) => {
        let o = ((i - act) % n + n) % n; if (o > n / 2) o -= n;
        const a = Math.abs(o);
        if (Math.abs(o - prevO[i]) > 2.5) { c.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => c.style.transition = '')); }
        prevO[i] = o;
        c.style.transform = 'translateX(' + (o * 44) + '%) scale(' + (1 - a * .14) + ') rotate(' + (o * 6) + 'deg)';
        c.style.zIndex = 10 - a * 2; c.style.opacity = a > 1.5 ? 0 : 1 - a * .22;
        c.style.pointerEvents = a > 1.5 ? 'none' : 'auto';
        c.classList.toggle('is-on', o === 0);
      });
      dots.forEach((d, i) => d.classList.toggle('on', i === act));
      const m = meta[act];
      $('#fanT').textContent = m[0]; $('#fanK').textContent = 'GetKeepsake · ' + m[1]; $('#fanS').textContent = m[2];
      $$('.ks-tabs button').forEach((b, i) => b.classList.toggle('on', i === (act < 2 ? 0 : 1)));
      const o = $('.ks-open'); if (o) o.href = m[3];
    };
    const go = d => { act = (act + d + n) % n; render(); };
    const stop = () => { touched = true; clearInterval(timer); };
    $('#fanPrev').addEventListener('click', () => { stop(); go(-1); });
    $('#fanNext').addEventListener('click', () => { stop(); go(1); });
    cards.forEach((c, i) => c.addEventListener('click', () => { if (i !== act) { stop(); act = i; render(); } }));
    $$('.ks-tabs button').forEach((b, i) => b.addEventListener('click', () => { stop(); act = i * 2; render(); }));
    let sx = null;
    fan.addEventListener('pointerdown', e => { sx = e.clientX; });
    fan.addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { stop(); go(dx < 0 ? 1 : -1); } });
    render();
    if (!reduce && 'IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(en => {
        clearInterval(timer);
        if (en.isIntersecting && !touched) timer = setInterval(() => go(1), 4200);
      }), { threshold: .4 }).observe(fan);
    }
  }

  /* Floating dock: highlight the current section */
  const dockLinks = $$('.dock a'), secs = $$('[data-sec]');
  const dmap = { top: 'top', experience: 'experience', value: 'experience', work: 'work', keepsake: 'keepsake', toolkit: 'keepsake', contact: 'contact' };
  let ticking = false;
  const spy = () => {
    ticking = false;
    let cur = 'top';
    secs.forEach(s => { if (s.getBoundingClientRect().top <= innerHeight * .5) cur = s.dataset.sec; });
    dockLinks.forEach(a => a.classList.toggle('on', a.dataset.d === dmap[cur]));
    body.classList.toggle('in-contact', cur === 'contact');
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
  spy();

  const loader = $('.loader'), gs = $$('.loader .g'), barI = $('.loader-bar i');

  /* ---------- No-GSAP / reduced-motion fallback ---------- */
  if (!hasGsap || reduce) {
    loader.remove(); body.classList.remove('loading');
    $$('[data-count]').forEach(el => el.textContent = el.dataset.count);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Smooth scroll (desktop) ---------- */
  if (window.Lenis && desktop) {
    lenis = new Lenis({ duration: 1.15 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  /* ---------- Initial hidden states (JS-only so no-JS stays visible) ---------- */
  gsap.set('.hero .ln > span', { yPercent: 115 });
  gsap.set('.hero [data-in]', { autoAlpha: 0, y: 30 });
  gsap.set('.hero-art img', { autoAlpha: 0, scale: .85, rotate: -8 });

  const countUp = el => {
    const end = +el.dataset.count, o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, { v: end, duration: 1.2, ease: 'power3.out', onUpdate: () => el.textContent = Math.round(o.v) });
  };

  /* ---------- Loader → hero intro ---------- */
  const intro = () => {
    const tl = gsap.timeline();
    tl.to(loader, { yPercent: -100, duration: .9, ease: 'power4.inOut' })
      .add(() => { body.classList.remove('loading'); if (lenis) lenis.start(); }, '-=.5')
      .to('.hero .ln > span', { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: .09 }, '-=.35')
      .to('.hero-art img', { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.3, ease: 'power3.out' }, '<.1')
      .to('.hero [data-in]', { autoAlpha: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .08 }, '-=.7')
      .add(() => $$('.stats b').forEach(countUp), '-=.5')
      .add(() => loader.remove());
  };
  gsap.set(gs, { opacity: 0, yPercent: 40 });
  const lt = gsap.timeline({ onComplete: intro });
  lt.to(barI, { scaleX: 1, duration: 2.1, ease: 'none' }, 0);
  gs.forEach((g, i) => {
    const last = i === gs.length - 1, t = i * .65;
    lt.to(g, { opacity: 1, yPercent: 0, duration: .3, ease: 'power3.out' }, t);
    if (!last) lt.to(g, { opacity: 0, yPercent: -40, duration: .22, ease: 'power2.in' }, t + .45);
  });
  lt.to({}, { duration: .35 });

  /* ---------- Scroll progress ---------- */
  gsap.to('.progress i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

  /* ---------- Generic reveals ---------- */
  gsap.set('.section [data-in], .work [data-in], .contact [data-in]', { autoAlpha: 0, y: 40 });
  ScrollTrigger.batch('.section [data-in], .work [data-in], .contact [data-in]', {
    start: 'top 90%', once: true,
    onEnter: els => gsap.to(els, { autoAlpha: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .09, overwrite: true })
  });

  /* ---------- Hero parallax + giant marquees driven by scroll ---------- */
  gsap.to('.hero-art img', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.b1', { yPercent: 25, xPercent: -10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.fromTo('.giant-row.r1', { xPercent: 0 }, { xPercent: -50, ease: 'none', scrollTrigger: { trigger: '.giant', start: 'top bottom', end: 'bottom top', scrub: .6 } });
  gsap.fromTo('.giant-row.r2', { xPercent: -50 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.giant', start: 'top bottom', end: 'bottom top', scrub: .6 } });

  /* ---------- Experience: sticky stack, previous cards recede ---------- */
  const jobs = $$('.job');
  jobs.forEach((j, i) => {
    if (i === jobs.length - 1) return;
    gsap.fromTo(j, { scale: 1, filter: 'brightness(1)' }, { scale: .94, filter: 'brightness(.93)', ease: 'none',
      scrollTrigger: { trigger: jobs[i + 1], start: 'top 85%', end: () => 'top ' + (96 + i * 18) + 'px', scrub: true } });
  });

  /* ---------- Websites rail: pinned horizontal scroll on desktop ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width:1000px)', () => {
    const wrap = $('.rail-wrap'), rail = $('.rail'), meter = $('.rail-meter i');
    const dist = () => Math.max(rail.scrollWidth - (innerWidth - 2 * parseFloat(getComputedStyle(wrap).paddingLeft)), 0);
    gsap.to(rail, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.work-pin', start: 'top top', end: () => '+=' + (dist() + 200), pin: true, scrub: .5, invalidateOnRefresh: true,
        onUpdate: s => meter.style.transform = 'scaleX(' + s.progress + ')' } });
  });
  /* mobile: meter follows native swipe */
  mm.add('(max-width:999px)', () => {
    const wrap = $('.rail-wrap'), meter = $('.rail-meter i');
    const f = () => meter.style.transform = 'scaleX(' + wrap.scrollLeft / Math.max(wrap.scrollWidth - wrap.clientWidth, 1) + ')';
    wrap.addEventListener('scroll', f, { passive: true });
    return () => wrap.removeEventListener('scroll', f);
  });

  /* ---------- Keepsake floating devices ---------- */
  $$('[data-float]').forEach(el => gsap.to(el, { y: +el.dataset.float, ease: 'none',
    scrollTrigger: { trigger: '.keepsake', start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* ---------- Contact gradient slides with scroll ---------- */
  gsap.fromTo('.contact', { backgroundPosition: '0% 0%' }, { backgroundPosition: '100% 0%', ease: 'none',
    scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  /* ---------- Lap tracker ---------- */
  const lapLinks = $$('.lap a');
  $$('[data-sec]').forEach(sec => ScrollTrigger.create({
    trigger: sec, start: 'top 55%', end: 'bottom 55%',
    onToggle: s => { if (s.isActive) { lapLinks.forEach(a => a.classList.toggle('on', a.dataset.s === sec.dataset.sec)); body.classList.toggle('in-work', sec.dataset.sec === 'work'); } }
  }));

  /* ---------- Desktop: custom cursor + magnetic buttons ---------- */
  if (desktop) {
    document.documentElement.classList.add('has-cursor');
    const cur = $('.cursor'), dot = $('span', cur);
    const qx = gsap.quickTo(cur, 'x', { duration: .25, ease: 'power3' }), qy = gsap.quickTo(cur, 'y', { duration: .25, ease: 'power3' });
    addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); });
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('pointerenter', () => { cur.classList.add('big'); dot.textContent = el.dataset.cursor; });
      el.addEventListener('pointerleave', () => { cur.classList.remove('big'); dot.textContent = ''; });
    });
    $$('.magnetic').forEach(el => {
      const mx = gsap.quickTo(el, 'x', { duration: .4, ease: 'power3' }), my = gsap.quickTo(el, 'y', { duration: .4, ease: 'power3' });
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .25); my((e.clientY - r.top - r.height / 2) * .35); });
      el.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
