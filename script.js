(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;
  const $ = (s, c=document) => c.querySelector(s);
  const $$ = (s, c=document) => [...c.querySelectorAll(s)];

  /* Smooth scroll */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    lenis.stop();
  }

  /* Split headlines into masked words (keeps <em> styling) */
  $$('.split').forEach(el => {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = part;
            w.appendChild(s); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    $$('.w > span', el).forEach((s, i) => s.style.transitionDelay = (i * 60) + 'ms');
  });

  /* Preloader: counter + rotating greeting (inspired by cinematic portfolio intros) */
  const loader = $('.loader'), countEl = $('#count'), hello = $('#hello');
  const greetings = ['Hello', 'नमस्ते', 'Welcome', 'Hello'];
  let started = false;
  const start = () => {
    if (started) return; started = true;
    loader.classList.add('done');
    body.classList.remove('loading');
    if (lenis) lenis.start();
    setTimeout(() => { $$('.hero .reveal, .hero .split').forEach(el => el.classList.add('in')); }, 350);
    setTimeout(() => loader.remove(), 1200);
  };
  if (reduce) { countEl.textContent = '100'; start(); }
  else {
    const t0 = performance.now(), dur = 2200;
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 2.2);
      const n = Math.round(e * 100);
      countEl.textContent = n;
      hello.textContent = greetings[Math.min(Math.floor(p * greetings.length), greetings.length - 1)];
      if (p < 1) requestAnimationFrame(tick); else setTimeout(start, 250);
    };
    requestAnimationFrame(tick);
    setTimeout(start, 5000); // safety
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
    setTimeout(() => lenis ? lenis.scrollTo(t, { offset: 0 }) : t.scrollIntoView({ behavior: 'smooth' }), 400);
  }));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* Reveal on scroll (hero items are triggered after the loader) */
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal, .split').forEach(el => { if (!el.closest('.hero')) io.observe(el); });

  if (reduce) return;

  /* Scroll progress bar + hero orb parallax */
  const bar = $('.progress i'), orb = $('.orb');
  /* Staircase image reveal driven by scroll (stepped clip-path) */
  const stairs = $('#stairs'), simg = stairs && $('img', stairs);
  const STEPS = 6;
  const stairClip = p => {
    const ys = [];
    for (let i = 0; i < STEPS; i++) {
      const local = Math.min(Math.max(p * (1 + STEPS * .14) - i * .14, 0), 1);
      ys.push(Math.round(local * 100));
    }
    const pts = ['0 0', '100% 0'];
    for (let i = STEPS - 1; i >= 0; i--) {
      const x1 = ((i + 1) * 100 / STEPS).toFixed(2) + '%', x0 = (i * 100 / STEPS).toFixed(2) + '%';
      pts.push(x1 + ' ' + ys[i] + '%', x0 + ' ' + ys[i] + '%');
    }
    return 'polygon(' + pts.join(',') + ')';
  };
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (scrollY / h) + ')';
    if (orb) orb.style.translate = '0 ' + (scrollY * -0.1) + 'px';
    if (stairs) {
      const r = stairs.getBoundingClientRect();
      const p = Math.min(Math.max((innerHeight * .95 - r.top) / (innerHeight * .75), 0), 1);
      stairs.style.clipPath = stairClip(p);
      simg.style.transform = 'scale(' + (1.1 - p * .1) + ')';
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Cursor glow */
  const cur = $('.cursor');
  let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
  (function loop(){ cx += (tx - cx) * .08; cy += (ty - cy) * .08; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();

  /* Magnetic buttons */
  $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });

  /* Card tilt */
  if (matchMedia('(hover:hover)').matches) $$('.tilt').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transition = 'transform .1s';
      el.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transition = 'transform .6s'; el.style.transform = ''; });
  });
})();
