(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wide = matchMedia('(min-width:761px)'), body = document.body;
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  const clamp = gsap.utils.clamp(0, 1);

  /* menu */
  const burger = $('.burger'), menu = $('#menu'), nav = $('#nav');
  const setMenu = on => { body.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); $('span', burger).textContent = on ? 'Close' : 'Menu'; menu.inert = !on; };
  burger.onclick = () => setMenu(!body.classList.contains('open'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('open')) { setMenu(false); burger.focus(); } });
  const pics = $$('.menu-pics img');
  $$('.menu li a').forEach((a, i) => { a.onclick = () => setMenu(false); a.onpointerenter = a.onfocus = () => pics.forEach((p, j) => p.classList.toggle('on', i === j)); });
  let last = 0;
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - last) > 6) { nav.classList.toggle('up', y > last && y > 300); last = y; } }, { passive: true });

  /* GetKeepsake halves */
  const halves = $$('.half');
  const duo = matchMedia('(min-width:1081px)');
  const pick = h => halves.forEach(x => { x.classList.toggle('on', x === h); $('.half-t', x).setAttribute('aria-expanded', !duo.matches || x === h); });
  halves.forEach(h => h.addEventListener('click', () => duo.matches && pick(h)));
  pick(halves[0]); duo.addEventListener('change', () => pick(halves[0]));

  /* results table */
  const rows = $$('.row');
  const openRow = r => { rows.forEach(x => { const on = x === r && !x.classList.contains('open'); x.classList.toggle('open', on); $('button', x).setAttribute('aria-expanded', on); }); setTimeout(() => ScrollTrigger.refresh(), 750); };
  rows.forEach(r => $('button', r).onclick = () => openRow(r));
  rows[0].classList.add('open');

  /* statement words */
  const say = $('#say'); say.innerHTML = say.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
  const words = $$('.w', say);
  ScrollTrigger.create({ trigger: say, start: 'top 80%', end: 'bottom 48%', onUpdate: s => words.forEach((w, i) => w.classList.toggle('on', s.progress * words.length > i)) });
  if (calm) words.forEach(w => w.classList.add('on'));

  /* the lap */
  const line = $('#lapline'), car = $('#car'), stops = $$('.stop'), L = line.getTotalLength(), marks = $('#marks');
  line.style.strokeDasharray = `${L} ${L}`;
  const at = i => .04 + i * .92 / (stops.length - 1);
  const dots = stops.map((_, i) => { const p = line.getPointAtLength(L * at(i)), c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 14); marks.append(c); return c; });
  const drive = () => {
    const eye = innerHeight * (wide.matches ? .5 : .72), mid = stops.map(s => { const r = $('h3', s).getBoundingClientRect(); return r.top + r.height / 2; });
    let f = mid[0] >= eye ? 0 : mid[mid.length - 1] <= eye ? mid.length - 1 : 0;
    for (let i = 0; i < mid.length - 1; i++) if (mid[i] < eye && mid[i + 1] >= eye) f = i + (eye - mid[i]) / (mid[i + 1] - mid[i]);
    const t = at(0) + f / (stops.length - 1) * (at(stops.length - 1) - at(0)), p = line.getPointAtLength(L * t);
    line.style.strokeDashoffset = L * (1 - t); car.setAttribute('transform', `translate(${p.x} ${p.y})`);
    const n = Math.round(f); stops.forEach((s, i) => s.classList.toggle('on', i === n)); dots.forEach((d, i) => d.classList.toggle('on', at(i) <= t + .01));
  };
  ScrollTrigger.create({ trigger: '.lap', start: 'top bottom', end: 'bottom top', onUpdate: drive, onRefresh: drive }); drive();

  /* ColonyWalk: map to 3D */
  const stage = $('.stage');
  const wipe = p => stage.style.setProperty('--p', p);
  if (calm) wipe(.55); else { wipe(0); ScrollTrigger.create({ trigger: '.colony', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => wipe(clamp((s.progress - .1) / .7)) }); }

  /* strengths light up as they pass the middle */
  $$('.skills li').forEach(li => ScrollTrigger.create({ trigger: li, start: 'top 62%', end: 'bottom 62%', toggleClass: { targets: li, className: 'on' } }));

  if (calm) { $('.loader').remove(); body.classList.remove('loading'); return; }

  /* scroll-driven strips */
  const reel = $('.reel-in');
  gsap.fromTo(reel, { x: 0 }, { x: () => -(reel.scrollWidth - innerWidth), ease: 'none', scrollTrigger: { trigger: '.reel', start: 'top bottom', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } });
  $$('.phone').forEach(p => gsap.to($('img', p), { yPercent: -45, ease: 'none', scrollTrigger: { trigger: p, start: 'top 70%', end: '+=1200', scrub: .6 } }));
  gsap.fromTo('.sign span', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: '.sign', start: 'top 92%', end: 'bottom 98%', scrub: .8 } });
  gsap.to('.mono', { yPercent: -22, rotation: 7, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* monogram: a chrome patch follows the pointer, or drifts by itself on phones */
  const fire = $('.fire'), mono = $('.mono'), set = (x, y) => { fire.style.setProperty('--x', x + '%'); fire.style.setProperty('--y', y + '%'); };
  const pt = { x: 50, y: 50 }, px = gsap.quickTo(pt, 'x', { duration: .6, onUpdate: () => set(pt.x, pt.y) }), py = gsap.quickTo(pt, 'y', { duration: .6 });
  const rad = v => gsap.to(fire, { '--rad': v, duration: .6, overwrite: 'auto' });
  if (matchMedia('(hover:hover)').matches) {
    $('.hero').addEventListener('pointermove', e => { const r = mono.getBoundingClientRect(); px((e.clientX - r.left) / r.width * 100); py((e.clientY - r.top) / r.height * 100); });
    $('.hero').addEventListener('pointerenter', () => rad('17%')); $('.hero').addEventListener('pointerleave', () => rad('0%'));
  } else {
    let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(mono); fire.style.setProperty('--rad', '15%');
    gsap.ticker.add(t => { if (vis) set(50 + 38 * Math.sin(t * .8), 50 + 34 * Math.cos(t * 1.1)); });
  }

  /* greeting, then the line is drawn and the headline comes up */
  let seen = 0; try { seen = sessionStorage.getItem('hi'); sessionStorage.setItem('hi', 1); } catch {}
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } }), gs = $$('.g');
  gsap.set('.race', { strokeDashoffset: 1 });
  (seen ? gs.slice(2) : gs).forEach((g, i, a) => { tl.fromTo(g, { opacity: 0, yPercent: 30 }, { opacity: 1, yPercent: 0, duration: .4 }).to(g, { opacity: i === a.length - 1 ? 1 : 0, duration: .12 }, '+=.22'); });
  tl.to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: .8, ease: 'power4.inOut' }).fromTo('.loader', { clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)', duration: .8, ease: 'power4.inOut' }, '<')
    .add(() => { body.classList.remove('loading'); $('.loader').remove(); ScrollTrigger.refresh(); })
    .from('.ln>span', { yPercent: 105, duration: 1, stagger: .1 }, '-=.45').to('.race', { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut' }, '<')
    .from('.mono img', { scale: .6, opacity: 0, duration: 1.1 }, '<.2').from('.grid-now>*', { y: 40, opacity: 0, duration: .8, stagger: .08 }, '<.2');
  setTimeout(() => { body.classList.remove('loading'); }, 6000);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
