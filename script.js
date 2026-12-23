(function(){
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smooth = reduce ? 'auto' : 'smooth';

  /* ---------- Websites: swipe or tap, the section changes to the project's colours ---------- */
  const work = $('#work'), rail = $('#rail'), picks = $$('.picker button');
  let cur = 0;
  const paint = i => {
    if (i === cur) return;
    cur = i; work.dataset.p = i;
    picks.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    const row = picks[i].parentElement;
    row.scrollTo({ left: picks[i].offsetLeft - row.offsetLeft - 20, behavior: smooth });
  };
  rail.addEventListener('scroll', () => paint(Math.round(rail.scrollLeft / rail.clientWidth)), { passive: true });
  picks.forEach((b, i) => b.addEventListener('click', () => rail.scrollTo({ left: i * rail.clientWidth, behavior: smooth })));
  rail.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); rail.scrollTo({ left: Math.max(0, cur + d) * rail.clientWidth, behavior: smooth }); }
  });
  addEventListener('resize', () => rail.scrollTo({ left: cur * rail.clientWidth, behavior: 'auto' }));

  /* ---------- GetKeepsake: Business / Gifts ---------- */
  const ks = $('#keepsake');
  const setK = k => {
    ks.dataset.k = k;
    $$('.seg button', ks).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    $$('.ks-panel', ks).forEach(p => p.hidden = p.dataset.for !== k);
  };
  $$('.seg button', ks).forEach(b => b.addEventListener('click', () => setK(b.dataset.k)));
  $$('.phone', ks).forEach(p => p.addEventListener('click', () => setK(p.dataset.for)));
  if ('IntersectionObserver' in window) new IntersectionObserver(es => ks.classList.toggle('play', es[0].isIntersecting), { threshold: .15 }).observe(ks);

  /* ---------- Current section in the nav and dock ---------- */
  const secs = $$('[data-sec]'), links = $$('[data-d]'), nav = $('#nav'), dock = $('.dock');
  let tick = false;
  const spy = () => {
    tick = false;
    let s = 'top';
    secs.forEach(x => { if (x.getBoundingClientRect().top <= innerHeight * .45) s = x.dataset.sec; });
    const inDock = s === 'strengths' ? 'keepsake' : s;
    links.forEach(a => a.classList.toggle('on', a.dataset.d === (a.closest('.dock') ? inDock : s)));
    nav.classList.toggle('stuck', scrollY > 40);
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(spy); } }, { passive: true });
  spy();

  /* ---------- Loader, hero entrance, scroll motion ---------- */
  const loader = $('.loader'), done = () => { document.body.classList.remove('loading'); loader.remove(); };
  if (reduce || !window.gsap || !window.ScrollTrigger) { done(); return; }
  gsap.registerPlugin(ScrollTrigger);

  gsap.set('.ln > span', { yPercent: 115 });
  gsap.set('[data-in]', { autoAlpha: 0, y: 24 });
  gsap.set('.mono', { autoAlpha: 0, scale: .86, rotate: -8 });
  gsap.set('.reel img', { yPercent: 60, autoAlpha: 0 });

  const intro = () => gsap.timeline()
    .to(loader, { yPercent: -100, duration: .8, ease: 'power4.inOut' })
    .add(done)
    .to('.ln > span', { yPercent: 0, duration: 1, ease: 'power4.out', stagger: .08 }, '-=.3')
    .to('.mono', { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.2, ease: 'power3.out' }, '<.1')
    .to('[data-in]', { autoAlpha: 1, y: 0, duration: .7, ease: 'power3.out', stagger: .08 }, '<.25')
    .to('.reel img', { yPercent: 0, autoAlpha: 1, duration: 1, ease: 'power3.out', stagger: .07 }, '<');

  /* greet once per visit, then go straight to the page */
  let seen = false; try { seen = sessionStorage.getItem('hi'); sessionStorage.setItem('hi', '1'); } catch (e) {}
  if (seen) { loader.style.visibility = 'hidden'; intro().timeScale(1.4); }
  else {
    const gs = $$('.g'), t = gsap.timeline({ onComplete: intro });
    t.to('.loader-bar i', { scaleX: 1, duration: 1.7, ease: 'none' }, 0);
    gs.forEach((g, i) => {
      t.fromTo(g, { yPercent: 35, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .28, ease: 'power3.out' }, i * .52);
      if (i < gs.length - 1) t.to(g, { yPercent: -35, opacity: 0, duration: .18, ease: 'power2.in' }, i * .52 + .36);
    });
    t.to({}, { duration: .25 });
  }

  /* the row of work slides sideways as you scroll */
  const reel = $('.reel-in');
  gsap.to(reel, { x: () => -Math.max(0, reel.scrollWidth - innerWidth), ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } });

  /* experience cards recede as the next one covers them */
  const jobs = $$('.job');
  jobs.slice(0, -1).forEach((j, i) => gsap.to(j, { scale: .94, ease: 'none',
    scrollTrigger: { trigger: jobs[i + 1], start: 'top 85%', end: 'top 15%', scrub: true } }));

  addEventListener('load', () => ScrollTrigger.refresh());
})();
