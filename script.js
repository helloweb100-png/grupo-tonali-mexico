/* ==========================================================================
   Grupo Tonali México · "Tu lugar bajo el sol"
   Un solo bucle rAF con progreso suavizado (lerp .085) = el "slow motion".
   Todo estado oculto cuelga de la clase .js y siempre hay respaldo.
   ========================================================================== */

// Único lugar donde vive el número de WhatsApp (formato 52 + 10 dígitos).
const WHATSAPP_NUMBER = "525572422238";
const waLink = (texto) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;

(function () {
  'use strict';

  const doc = document, root = doc.documentElement;
  const $ = (s, c = doc) => c.querySelector(s);
  const $$ = (s, c = doc) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (n, a) => { const e = doc.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const money = (n) => '$' + Math.round(n).toLocaleString('es-MX');

  root.classList.remove('no-js'); root.classList.add('js');

  /* ------------------------------------------------------------------ Imágenes */
  const STAMP = {
    '002': '20261221-174751', '003': '20261221-174752', '004': '20261221-174752', '006': '20261221-174753',
    '007': '20261221-174754', '009': '20261221-174754', '013': '20261221-174759', '014': '20261221-174800',
    '021': '20261221-174812', '023': '20261221-174812', '026': '20261221-174812', '029': '20261221-174813',
    '032': '20261221-174815', '035': '20261221-174816', '036': '20261221-174816', '037': '20261221-174816',
    '038': '20261221-174817', '040': '20261221-174817', '046': '20261221-174817',
    '053': '20261221-180719', '057': '20261221-180719', '060': '20261221-180719',
    '062': '20261221-181217', '063': '20261221-181218', '069': '20261221-181218',
    '073': '20261221-181219', '075': '20261221-181219', '077': '20261221-181219', '080': '20261221-181220',
    '083': '20261221-181408', '085': '20261221-181409', '089': '20261221-181409',
    '093': '20261221-181410', '095': '20261221-181410', '099': '20261221-181410'
  };
  const imgPath = (n) => `assets/img/${n}-whatsapp-image-${STAMP[n]}.jpg`;
  const GAL = {
    brisas: ['021', '002', '003', '006', '007', '009', '013', '023', '029', '004', '014', '026'],
    mar: ['032', '035', '040', '046', '036', '037', '038'],
    temixco: ['085', '093', '099', '089', '083', '095'],
    zapata: ['073', '075', '077', '080', '063', '069', '062'],
    terreno: ['053', '057', '060']
  };

  /* ------------------------------------------------------------------ WhatsApp */
  const hasWA = !!WHATSAPP_NUMBER;
  if (!hasWA) {
    $$('[data-wa],[data-wa-dyn],#waFloat,#formWrap,.menu__cta').forEach((e) => e.classList.add('is-off'));
    const form = $('#formWrap'); if (form) form.setAttribute('hidden', '');
  } else {
    $$('[data-wa]').forEach((a) => {
      a.href = waLink(a.dataset.msg || 'Hola, vi la página de Grupo Tonali México y quiero información.');
      a.target = '_blank'; a.rel = 'noopener';
    });
  }

  /* ------------------------------------------------------------------ Espirales y trazos */
  function spiralD(cx, cy, r0, r1, turns, steps = 260) {
    const T = turns * Math.PI * 2; let d = '';
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * T, r = r0 + (r1 - r0) * (i / steps);
      d += (i ? 'L' : 'M') + (cx + r * Math.cos(t)).toFixed(1) + ' ' + (cy + r * Math.sin(t)).toFixed(1) + ' ';
    }
    return d;
  }
  $$('[data-spiral]').forEach((svg) => {
    svg.appendChild(mk('path', { d: spiralD(300, 300, +svg.dataset.r0 || 6, +svg.dataset.r1 || 200, +svg.dataset.turns || 3), pathLength: '1' }));
  });
  $$('.draw path').forEach((p) => { if (!p.classList.contains('lan-win')) p.setAttribute('pathLength', '1'); });

  /* ------------------------------------------------------------------ Cargador */
  const loader = $('#loader');
  let loaderDone = false;
  (function buildLoaderRays() {
    const s = $('#ldRays'); if (!s) return;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2, r0 = 218, r1 = i % 4 === 0 ? 288 : 252;
      const l = mk('line', { x1: (r0 * Math.cos(a)).toFixed(1), y1: (r0 * Math.sin(a)).toFixed(1), x2: (r1 * Math.cos(a)).toFixed(1), y2: (r1 * Math.sin(a)).toFixed(1) });
      l.style.animationDelay = (0.15 + i * 0.022).toFixed(2) + 's';
      s.appendChild(l);
    }
  })();
  function runLoaderCounter() {
    const num = $('#ldNum'); if (!num) return;
    const dur = reduce ? 400 : 1400, t0 = performance.now();
    (function step(t) {
      const k = clamp((t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      num.textContent = String(Math.round(e * 100)).padStart(3, '0');
      if (k < 1 && !loaderDone) requestAnimationFrame(step); else if (k >= 1) num.textContent = '100';
    })(t0);
  }
  function finishLoader() {
    if (loaderDone) return; loaderDone = true;
    loader.classList.add('out');
    setTimeout(() => { doc.body.classList.add('loaded'); startHero(); }, 120);
    setTimeout(() => { loader.style.display = 'none'; }, reduce ? 50 : 680);
  }
  requestAnimationFrame(() => { loader.classList.add('go'); runLoaderCounter(); });
  setTimeout(finishLoader, reduce ? 600 : 1500);
  setTimeout(finishLoader, 1900); // failsafe
  window.addEventListener('load', () => setTimeout(finishLoader, reduce ? 0 : 1500));

  /* ------------------------------------------------------------------ Hero: sol-espiral */
  const sunParts = {};
  (function buildSun() {
    const svg = $('#sunSvg'); if (!svg) return;
    const gR = mk('g', { class: 'rays' });
    for (let i = 0; i < 72; i++) {
      const a = (i * 5 * Math.PI) / 180, long = i % 4 === 0, r0 = 252, r1 = long ? 292 : 270;
      gR.appendChild(mk('line', { x1: (r0 * Math.cos(a)).toFixed(1), y1: (r0 * Math.sin(a)).toFixed(1), x2: (r1 * Math.cos(a)).toFixed(1), y2: (r1 * Math.sin(a)).toFixed(1) }));
    }
    const gRing = mk('g'); gRing.appendChild(mk('circle', { class: 'ring', cx: 0, cy: 0, r: 296 }));
    const gCoil = mk('g'); gCoil.appendChild(mk('path', { class: 'coil', d: spiralD(0, 0, 205, 242, 3, 300), pathLength: '1' }));
    svg.append(gRing, gR, gCoil);
    sunParts.rays = gR; sunParts.ring = gRing; sunParts.coil = gCoil;
  })();
  function startHero() {
    if (window.anime && !reduce) {
      try { window.anime({ targets: '#sunSvg .rays line', opacity: [0, 0.8], delay: window.anime.stagger(14), duration: 900, easing: 'easeOutQuad' }); } catch (e) { /* respaldo CSS */ }
    }
  }

  /* ------------------------------------------------------------------ Revelados */
  const revealables = $$('.reveal, .lantana, .panel__sky');
  const reveals = $$('.reveal');
  reveals.forEach((e) => e.style.setProperty('--d', e.dataset.d || 0));
  $$('[data-count]').forEach((c) => { if (!c.closest('.reveal.in') && !reduce) c.textContent = c.dataset.fmt === 'money' ? '$0' : '0'; });

  function runCounters(el) {
    const list = el.matches('[data-count]') ? [el] : $$('[data-count]', el);
    list.forEach((c) => {
      if (c._ran) return; c._ran = true;
      const to = +c.dataset.count, isMoney = c.dataset.fmt === 'money';
      const set = (v) => { c.textContent = isMoney ? money(v) : Math.round(v).toLocaleString('es-MX'); };
      if (window.anime && !reduce) {
        const o = { v: 0 };
        try { window.anime({ targets: o, v: to, duration: 1800, easing: 'easeOutExpo', update: () => set(o.v), complete: () => set(to) }); }
        catch (e) { set(to); }
      } else set(to);
    });
  }
  function show(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    setTimeout(() => el.classList.add('done'), 1800);
    runCounters(el);
  }
  if (reduce) { revealables.forEach(show); }
  else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealables.forEach((e) => io.observe(e));
  }
  function geoReveal() {
    const vh = window.innerHeight;
    reveals.forEach((e) => {
      if (e.classList.contains('in')) return;
      const r = e.getBoundingClientRect();
      if (r.top < vh * 0.95 && r.bottom > 0) show(e);
    });
  }
  setTimeout(geoReveal, 2000);
  setTimeout(() => revealables.forEach(show), 4500); // último respaldo: nada queda oculto

  /* ------------------------------------------------------------------ Motor de scroll suavizado */
  const scr = $$('[data-scrub]').map((el) => ({ el, mode: el.dataset.scrub, cur: 0, tgt: 0, init: false, last: -1, fn: null }));
  const byId = (id) => scr.find((s) => s.el.id === id);

  // --- Manifiesto: palabras
  const words = [];
  (function splitWords() {
    const box = $('#manifestTxt'); if (!box) return;
    (function walk(node) {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = doc.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((tok) => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) frag.appendChild(doc.createTextNode(' '));
            else { const s = doc.createElement('span'); s.className = 'w'; s.textContent = tok; frag.appendChild(s); words.push(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    })(box);
  })();
  const wordHook = (p) => {
    const n = words.length;
    words.forEach((w, i) => {
      const k = clamp((p * 1.15 - (i / n) * 0.85) / 0.12);
      if (w._k !== k) { w._k = k; w.style.setProperty('--k', k.toFixed(3)); }
    });
  };
  const mans = byId('manifest'); if (mans) mans.fn = wordHook;

  // --- Brisas: la imagen se abre
  const bris = byId('brisasScrub');
  if (bris) bris.fn = (p) => {
    bris.el.style.setProperty('--k', (1 - clamp(p / 0.6)).toFixed(4));
    bris.el.style.setProperty('--t', clamp((p - 0.45) / 0.25).toFixed(4));
  };

  // --- Proceso: línea que se dibuja
  const stepsS = byId('steps');
  if (stepsS) stepsS.fn = (p) => stepsS.el.style.setProperty('--q', clamp((p - 0.05) / 0.62).toFixed(4));

  // --- Portafolio horizontal fijado
  const port = $('#propiedades'), track = $('#portTrack');
  let hz = false, portDist = 0;
  const portS = scr.find((s) => s.el === port);
  function layoutPort() {
    const want = window.innerWidth >= 1024 && !reduce;
    port.classList.toggle('hz', want); hz = want;
    if (want) {
      track.style.transform = '';
      portDist = Math.max(0, track.scrollWidth - window.innerWidth);
      port.style.height = (portDist + window.innerHeight) + 'px';
    } else { port.style.height = ''; track.style.transform = ''; portDist = 0; }
    dirty = true;
  }
  if (portS) portS.fn = (p) => {
    if (!hz) return;
    track.style.transform = `translate3d(${(-p * portDist).toFixed(1)}px,0,0)`;
    const idx = Math.min(6, Math.round(p * 5) + 1);
    const i = $('#portIdx'); if (i) i.textContent = String(idx).padStart(2, '0');
    const b = $('#portBar'); if (b) b.style.setProperty('--p', p.toFixed(4));
  };

  function measure() {
    const vh = window.innerHeight;
    scr.forEach((s) => {
      const r = s.el.getBoundingClientRect(); let p;
      if (s.mode === 'sticky') p = r.height > vh ? -r.top / (r.height - vh) : 0;
      else if (s.mode === 'exit') p = -r.top / Math.max(1, r.height);
      else p = (vh - r.top) / (vh + r.height);
      s.tgt = clamp(p);
      if (!s.init) { s.cur = s.tgt; s.init = true; s.last = -1; }
    });
  }

  /* ------------------------------------------------------------------ Trabajo ligado al scroll */
  const hd = $('#hd'), progress = $('.progress'), rail = $('#rail');
  const railLinks = $$('#rail a');
  const secs = railLinks.map((a) => $(a.getAttribute('href')));
  const stepEls = $$('.step'), whyCards = $$('.why__card'), tiles = $$('.tile img');
  const waFloat = $('#waFloat'), formEl = $('#leadForm');
  let lastY = window.scrollY, heroVisible = true;

  function scrollWork() {
    const y = window.scrollY, vh = window.innerHeight;
    const max = Math.max(1, doc.documentElement.scrollHeight - vh);
    const sp = clamp(y / max);
    root.style.setProperty('--sp', sp.toFixed(4));
    // encabezado
    hd.classList.toggle('sm', y > 80);
    if (!doc.body.classList.contains('menu-open')) {
      if (y > lastY + 6 && y > 200) hd.classList.add('hide');
      else if (y < lastY - 6 || y < 200) hd.classList.remove('hide');
    }
    lastY = y;
    // riel solar
    if (rail && secs.length) {
      let cur = 0;
      secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= vh * 0.45) cur = i; });
      railLinks.forEach((a, i) => {
        a.classList.toggle('on', i === cur);
        a.style.top = (i / (railLinks.length - 1) * 100).toFixed(2) + '%';
      });
    }
    geoReveal();
    heroVisible = $('#inicio').getBoundingClientRect().bottom > 0;
    if (reduce) return;
    // pasos del proceso
    stepEls.forEach((s) => { s.classList.toggle('act', s.getBoundingClientRect().top < vh * 0.62); });
    // tarjetas apiladas
    whyCards.forEach((c, i) => {
      let n = 0;
      for (let j = i + 1; j < whyCards.length; j++) {
        if (whyCards[j].getBoundingClientRect().top <= vh * 0.12 + j * 28 + 4) n++;
      }
      c.style.setProperty('--sc', (1 - 0.04 * n).toFixed(3));
      c.style.setProperty('--br', (1 - 0.12 * n).toFixed(3));
    });
    // paralaje de la galería
    tiles.forEach((img) => {
      const t = img.closest('.tile'), r = t.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const off = (r.top + r.height / 2 - vh / 2) / vh;
      img.style.translate = `0 ${(off * -6 * (+img.dataset.speed || 1)).toFixed(2)}%`;
    });
    // botón de WhatsApp: se oculta mientras el formulario está a la vista
    if (waFloat && formEl) {
      const r = formEl.getBoundingClientRect();
      waFloat.classList.toggle('wa--hide', r.top < vh * 0.8 && r.bottom > vh * 0.2);
    }
  }

  let dirty = true, vel = 0, lastT = performance.now();
  ['scroll', 'resize'].forEach((ev) => window.addEventListener(ev, () => { dirty = true; }, { passive: true }));
  window.addEventListener('resize', () => { layoutPort(); });
  layoutPort();

  function frame(now) {
    requestAnimationFrame(frame);
    if (doc.hidden) { lastT = now; return; }
    const dt = Math.min(64, now - lastT || 16); lastT = now;
    vel = lerp(vel, Math.abs(window.scrollY - (frame._y || 0)), 0.12); frame._y = window.scrollY;
    if (dirty) { dirty = false; if (!reduce) measure(); scrollWork(); }
    if (reduce) return;
    const f = 1 - Math.pow(1 - 0.085, dt / 16.67);
    scr.forEach((s) => {
      const d = s.tgt - s.cur;
      s.cur = Math.abs(d) < 0.0003 ? s.tgt : s.cur + d * f;
      if (s.cur !== s.last) {
        s.last = s.cur;
        s.el.style.setProperty('--p', s.cur.toFixed(4));
        if (s.fn) s.fn(s.cur);
      }
    });
    // el sol del hero: gira más rápido al scrollear
    if (heroVisible && sunParts.rays) {
      const m = 1 + Math.min(vel, 60) * 0.15, sec = dt / 1000;
      frame.a = (frame.a || 0) + sec * 3 * m; frame.b = (frame.b || 0) - sec * 4.5 * m; frame.c = (frame.c || 0) + sec * 6 * m;
      sunParts.rays.setAttribute('transform', `rotate(${frame.a.toFixed(2)})`);
      sunParts.ring.setAttribute('transform', `rotate(${frame.b.toFixed(2)})`);
      sunParts.coil.setAttribute('transform', `rotate(${frame.c.toFixed(2)})`);
    }
  }
  requestAnimationFrame(frame);
  window.addEventListener('load', () => { layoutPort(); dirty = true; setTimeout(() => { layoutPort(); dirty = true; }, 800); });

  /* ------------------------------------------------------------------ Menú móvil */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    doc.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.setAttribute('aria-hidden', String(!open));
    if (open) hd.classList.remove('hide');
  }
  burger.addEventListener('click', () => setMenu(!doc.body.classList.contains('menu-open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && doc.body.classList.contains('menu-open')) setMenu(false); });

  /* ------------------------------------------------------------------ Polvo de sol (canvas) */
  function Dust(canvas, count) {
    if (!canvas || reduce) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    let w = 0, h = 0, dpr = 1, ps = [], vis = true, mx = -999, my = -999;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect(); w = r.width; h = r.height;
      canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function seed() {
      ps = Array.from({ length: count }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 1.9, s: 0.15 + Math.random() * 0.5, f: 0.6 + Math.random() * 1.6, ph: Math.random() * 6.28 }));
    }
    size(); seed();
    window.addEventListener('resize', () => { size(); seed(); });
    window.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; }).observe(canvas.parentElement);
    (function loop(t) {
      requestAnimationFrame(loop);
      if (!vis || doc.hidden) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.y -= p.s; p.x += Math.sin(t / 1000 * p.f + p.ph) * 0.3;
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 14400) { const d = Math.sqrt(d2) || 1, k = (120 - d) / 120 * 2.2; p.x += dx / d * k; p.y += dy / d * k; }
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        const a = 0.25 + 0.6 * Math.abs(Math.sin(t / 900 * p.f + p.ph));
        ctx.beginPath(); ctx.fillStyle = `rgba(255,214,107,${a.toFixed(2)})`;
        ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
    })(0);
  }
  Dust($('#heroDust'), window.innerWidth < 768 ? 34 : 70);
  Dust($('#contactDust'), window.innerWidth < 768 ? 22 : 38);

  /* ------------------------------------------------------------------ Puntero: luz, imán, inclinación */
  if (fine && !reduce) {
    const glow = $('#glow');
    window.addEventListener('pointermove', (e) => {
      glow.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
      glow.classList.toggle('on', !!(e.target.closest && e.target.closest('.s-dark')));
    }, { passive: true });

    $$('.btn').forEach((b) => {
      b.style.transition = 'translate .3s cubic-bezier(.2,.8,.2,1),background .3s,color .3s,box-shadow .3s,border-color .3s';
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - r.left - r.width / 2) / r.width * 16, -8, 8), dy = clamp((e.clientY - r.top - r.height / 2) / r.height * 16, -8, 8);
        b.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = '0 0'; });
    });

    const tilt = (el, max) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', ((0.5 - y) * max * 2).toFixed(2) + 'deg');
        el.style.setProperty('--ry', ((x - 0.5) * max * 2).toFixed(2) + 'deg');
        el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    };
    $$('.svc').forEach((c) => tilt(c, 6));
    $$('.pcard').forEach((c) => tilt(c, 3));

    const art = $('#heroArt'), pt = $('#portalTilt');
    if (art && pt) {
      art.addEventListener('pointermove', (e) => {
        if (window.innerWidth < 1024) return;
        const r = art.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        pt.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg');
        pt.style.setProperty('--ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
      });
      art.addEventListener('pointerleave', () => { pt.style.setProperty('--rx', '0deg'); pt.style.setProperty('--ry', '0deg'); });
    }
  }

  /* ------------------------------------------------------------------ Lightbox */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbX = $('#lbX'), lbPrev = $('#lbPrev'), lbNext = $('#lbNext'), lbWa = $('#lbWa');
  let lbList = [], lbIdx = 0, lbTitle = '', lbFocus = null, lbTimer = 0;
  function lbShow() {
    const n = lbList[lbIdx];
    lbImg.classList.remove('ready');
    lbImg.onload = () => lbImg.classList.add('ready');
    lbImg.src = imgPath(n);
    lbImg.alt = `${lbTitle}, foto ${lbIdx + 1} de ${lbList.length}`;
    clearTimeout(lbTimer); lbTimer = setTimeout(() => lbImg.classList.add('ready'), 700);
    $('#lbCount').textContent = `${String(lbIdx + 1).padStart(2, '0')} / ${String(lbList.length).padStart(2, '0')}`;
    $('#lbTitle').textContent = lbTitle;
    if (hasWA) lbWa.href = waLink(`Hola, me interesa esta propiedad de Grupo Tonali México: ${lbTitle}. ¿Me pueden dar más información?`);
    [1, -1].forEach((d) => { const i = new Image(); i.src = imgPath(lbList[(lbIdx + d + lbList.length) % lbList.length]); });
  }
  function lbOpen(key, i, title) {
    lbList = GAL[key]; if (!lbList) return;
    lbIdx = clamp(+i || 0, 0, lbList.length - 1); lbTitle = title || ''; lbFocus = doc.activeElement;
    lb.hidden = false; doc.body.classList.add('lb-open');
    requestAnimationFrame(() => lb.classList.add('open'));
    lbShow(); lbX.focus();
  }
  function lbClose() {
    lb.classList.remove('open'); doc.body.classList.remove('lb-open');
    setTimeout(() => { lb.hidden = true; lbImg.removeAttribute('src'); }, 350);
    if (lbFocus && lbFocus.focus) lbFocus.focus();
  }
  const lbMove = (d) => { lbIdx = (lbIdx + d + lbList.length) % lbList.length; lbShow(); };
  lbX.addEventListener('click', lbClose);
  lbPrev.addEventListener('click', () => lbMove(-1));
  lbNext.addEventListener('click', () => lbMove(1));
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb__fig')) lbClose(); });
  doc.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') lbClose();
    else if (e.key === 'ArrowLeft') lbMove(-1);
    else if (e.key === 'ArrowRight') lbMove(1);
    else if (e.key === 'Tab') {
      const f = [lbX, lbPrev, lbNext, lbWa].filter((x) => !x.classList.contains('is-off'));
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let tx = 0;
  lb.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) lbMove(dx < 0 ? 1 : -1); }, { passive: true });
  doc.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('[data-open]');
    if (t) lbOpen(t.dataset.open, t.dataset.i, t.dataset.title);
  });
  doc.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.tile[data-open]')) { e.preventDefault(); lbOpen(e.target.dataset.open, e.target.dataset.i, e.target.dataset.title); }
  });

  /* ------------------------------------------------------------------ Plazas (acordeón) */
  const panels = $$('.panel');
  const activate = (p) => panels.forEach((x) => x.classList.toggle('is-active', x === p));
  panels.forEach((p) => {
    p.addEventListener('click', () => activate(p));
    p.addEventListener('focus', () => activate(p));
    if (fine) p.addEventListener('mouseenter', () => activate(p));
  });

  /* ------------------------------------------------------------------ Presupuesto */
  const range = $('#budgetRange');
  if (range) {
    const slider = $('#slider'), out = $('#budgetMoney'), msg = $('#budgetMsg'), cta = $('#budgetCta'), list = $('#bchips');
    const chips = $$('.bchip', list);
    let first = true;
    function upd() {
      const v = +range.value, min = +range.min, max = +range.max;
      slider.style.setProperty('--pct', ((v - min) / (max - min)).toFixed(4));
      out.textContent = money(v);
      const before = chips.map((c) => c.getBoundingClientRect());
      const ok = chips.filter((c) => +c.dataset.price <= v);
      chips.forEach((c) => c.classList.toggle('on', +c.dataset.price <= v));
      const order = chips.slice().sort((a, b) => {
        const ao = +a.dataset.price <= v, bo = +b.dataset.price <= v;
        return ao === bo ? +b.dataset.price - +a.dataset.price : (ao ? -1 : 1);
      });
      order.forEach((c, i) => { c.style.order = i; });
      if (!first && !reduce && c0.animate) {
        chips.forEach((c, i) => {
          const a = before[i], b = c.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
          if (dx || dy) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' });
        });
      }
      first = false;
      const n = ok.length;
      msg.textContent = n === 0 ? 'Sube un poco el presupuesto o platícanos tu caso.' : `Con ${money(v)} puedes ver ${n} ${n === 1 ? 'propiedad' : 'propiedades'}.`;
      if (hasWA) {
        const nombres = order.filter((c) => c.classList.contains('on')).map((c) => c.dataset.name).join(', ');
        cta.href = waLink(n ? `Hola, mi presupuesto es de ${money(v)}. Me interesa ver: ${nombres}. ¿Me pueden dar más información?` : `Hola, mi presupuesto es de ${money(v)}. ¿Qué opciones me recomiendan?`);
        cta.target = '_blank'; cta.rel = 'noopener';
      }
    }
    const c0 = chips[0];
    range.addEventListener('input', upd);
    upd();
  }

  /* ------------------------------------------------------------------ Formulario → WhatsApp */
  const form = $('#leadForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!hasWA) return;
      const nombre = form.nombre.value.trim(), tipo = form.tipo.value;
      let bad = null;
      [['nombre', nombre.length >= 2], ['tipo', !!tipo]].forEach(([k, ok]) => {
        const f = form[k].closest('.field'); f.classList.toggle('bad', !ok);
        if (!ok && !bad) bad = form[k];
      });
      if (bad) { bad.focus(); return; }
      const zona = form.zona.value, pres = form.presupuesto.value, extra = form.mensaje.value.trim();
      const busco = tipo === 'Aún no lo sé' ? 'opciones de inmuebles' : tipo.toLowerCase();
      const dondeTxt = zona === 'Cualquiera' ? 'cualquier zona' : zona;
      const texto = `Hola, soy ${nombre}. Vi la página de Grupo Tonali México y busco ${busco} en ${dondeTxt}. Presupuesto: ${pres}. ${extra ? extra + ' ' : ''}¿Me pueden compartir opciones?`;
      const btn = form.querySelector('.form__btn'); btn.classList.add('sending');
      setTimeout(() => {
        const w = window.open(waLink(texto), '_blank', 'noopener');
        if (!w) window.location.href = waLink(texto);
        btn.classList.remove('sending');
      }, reduce ? 0 : 700);
    });
    form.addEventListener('input', (e) => { const f = e.target.closest('.field'); if (f) f.classList.remove('bad'); });
  }

  /* ------------------------------------------------------------------ Globo del botón flotante */
  const tip = $('#waTip');
  if (tip && hasWA) {
    setTimeout(() => tip.classList.add('show'), 6000);
    setTimeout(() => tip.classList.remove('show'), 12500);
    const wb = $('.wa__btn'); if (wb) wb.addEventListener('click', () => tip.classList.remove('show'));
  }
})();
