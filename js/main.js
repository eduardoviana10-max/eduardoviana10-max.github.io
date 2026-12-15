(() => {
/* ?motion=1 força as animações (útil para testar com "reduzir movimento" ligado) */
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches && !/[?&]motion=1/.test(location.search);

/* texto letra a letra (títulos) e palavra a palavra (contexto) */
document.querySelectorAll('.split').forEach(el => {
  const t = el.textContent;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = [...t].map(c => `<span class="ch">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
});
const cp = document.getElementById('ctxp'), ct = cp.textContent, hlw = new RegExp(cp.dataset.hl || 'depois');
cp.setAttribute('aria-label', ct);
cp.innerHTML = ct.split(' ').map(w => `<span class="wd${hlw.test(w) ? ' hl' : ''}" aria-hidden="true">${w}</span>`).join(' ');
const showWords = () => document.querySelectorAll('.wd').forEach(w => (w.style.opacity = 1));

/* 3D: partículas que nascem num fluxo só e se dividem em controle e variante */
let glOn = true;
const cv = document.getElementById('gl');
function startGL() {
  if (!window.THREE) return;
  let R;
  try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { cv.remove(); return; }
  R.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 768 ? 1.5 : 2));
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(50, 1, .1, 100);
  C.position.set(0, 0, 9);
  const N = innerWidth < 768 ? 900 : 2200, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), seed = [];
  const ca = new THREE.Color('#4a66ff'), cb = new THREE.Color('#ff3d8b'), cw = new THREE.Color('#c9cfee');
  for (let i = 0; i < N; i++) seed.push({ t: Math.random(), v: .04 + Math.random() * .06, g: i % 2 ? 1 : -1, r: Math.random() * .55, a: Math.random() * 6.28, z: (Math.random() - .5) * 2 });
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  G.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const M = new THREE.PointsMaterial({ size: .05, vertexColors: true, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(G, M);
  S.add(pts);
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix();
    pts.position.x = w < 768 ? 0 : 1.2; pts.scale.setScalar(w < 768 ? .6 : 1);
    if (RM) draw(0); /* setSize apaga o quadro: sem o loop, redesenha aqui */
  };
  let mx = 0, my = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; mx = t.clientX / innerWidth - .5; my = t.clientY / innerHeight - .5; }, { passive: true });
  const tmp = new THREE.Color();
  const draw = dt => {
    for (let i = 0; i < N; i++) {
      const s = seed[i]; s.t += s.v * dt; if (s.t > 1) s.t -= 1;
      const t = s.t, x = -6 + t * 12;
      const sp = Math.max(0, (t - .42) / .58), k = sp * sp * (3 - 2 * sp);
      const y = s.g * k * 1.9 + Math.sin(s.a + t * 9) * s.r * (1 - k * .4) * .9, z = s.z * (1 - k * .5) + Math.cos(s.a + t * 7) * s.r * .6;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      tmp.copy(cw).lerp(s.g > 0 ? ca : cb, Math.min(1, k * 1.4));
      const f = t < .06 ? t / .06 : t > .94 ? (1 - t) / .06 : 1;
      col[i * 3] = tmp.r * f; col[i * 3 + 1] = tmp.g * f; col[i * 3 + 2] = tmp.b * f;
    }
    G.attributes.position.needsUpdate = true; G.attributes.color.needsUpdate = true;
    const tt = performance.now() / 1000;
    pts.rotation.y += (mx * .5 + Math.sin(tt * .35) * .25 - pts.rotation.y) * .05;
    pts.rotation.x += (my * .3 + Math.cos(tt * .27) * .12 - pts.rotation.x) * .05;
    R.render(S, C);
  };
  new ResizeObserver(size).observe(cv); size();
  if (RM) return;
  let last = performance.now();
  const loop = n => { const dt = Math.min(.05, (n - last) / 1000); last = n; if (glOn) draw(dt); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
startGL();

/* projetos: setas e barra. Sem animação (ou sem GSAP) a fileira rola por conta própria (carrossel nativo);
   com animação, o bloco fixado mais abaixo registra pinnedGo e as setas passam a rolar a página. */
const hzEl = document.getElementById('projetos'), tr = document.getElementById('track');
const nav = hzEl.querySelector('.hz-nav'), bar = nav.querySelector('.hz-bar i'), prev = nav.querySelector('.hz-prev'), next = nav.querySelector('.hz-next');
let pinnedGo = null;
const setNav = p => {
  bar.style.transform = `scaleX(${p})`;
  prev.disabled = p < .01; next.disabled = p > .99;
  hzEl.classList.toggle('moved', p > .02);
};
const syncRow = () => {
  if (pinnedGo) return;
  const max = tr.scrollWidth - tr.clientWidth;
  setNav(max > 0 ? tr.scrollLeft / max : 1);
};
const goRow = dir => {
  const pad = parseFloat(getComputedStyle(tr).paddingLeft), base = tr.getBoundingClientRect().left;
  const offs = [...tr.children].map(c => c.getBoundingClientRect().left - base - pad);
  const d = dir > 0 ? offs.find(v => v > 8) : offs.slice().reverse().find(v => v < -8);
  tr.scrollBy({ left: d ?? dir * tr.clientWidth, behavior: 'smooth' });
};
prev.addEventListener('click', () => (pinnedGo ? pinnedGo(-1) : goRow(-1)));
next.addEventListener('click', () => (pinnedGo ? pinnedGo(1) : goRow(1)));
tr.addEventListener('scroll', syncRow, { passive: true });
addEventListener('resize', syncRow);
syncRow();

if (!window.gsap || !window.ScrollTrigger || RM) { showWords(); return; }
gsap.registerPlugin(ScrollTrigger);

/* rolagem suave (Lenis) sincronizada ao ticker do GSAP */
let L = null;
if (window.Lenis) {
  L = new Lenis({ lerp: .09 });
  L.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => L.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const el = document.querySelector(a.getAttribute('href'));
    if (el) { e.preventDefault(); L.scrollTo(el); }
  }));
}

/* barra de progresso */
gsap.to('#prog', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

/* abertura */
const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
tl.from('.hero .l1 .ch', { yPercent: 110, opacity: 0, rotate: 8, duration: 1.2, stagger: .045 })
  .from('.hero .l2 .ch', { yPercent: 110, opacity: 0, rotate: 8, duration: 1.2, stagger: .045 }, '-=1')
  .from('#hsub,.leg,.hint', { y: 24, opacity: 0, duration: 1, stagger: .1 }, '-=.8')
  .from('#gl', { opacity: 0, duration: 2, ease: 'power2.out' }, 0);
ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onToggle: s => (glOn = s.isActive) });
gsap.to('.hero .w', { yPercent: -30, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

ScrollTrigger.matchMedia({
  '(min-width:768px)': () => {
    /* contexto: seção fixada e palavras acendendo */
    gsap.timeline({ scrollTrigger: { trigger: '#ctx', start: 'top top', end: '+=120%', pin: true, scrub: .6 } })
      .to('#ctx .wd', { opacity: 1, stagger: .1, ease: 'none' })
      .from('#ctx small', { opacity: 0, y: 20 }, '-=.1');
    /* projetos: rolagem horizontal fixada */
    hzEl.classList.add('hz-pin');
    tr.scrollLeft = 0;
    const dist = () => Math.max(0, tr.scrollWidth - innerWidth);
    const sync = s => setNav(s.progress);
    const hz = gsap.to(tr, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#projetos', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, onUpdate: sync, onRefresh: sync } });
    /* a rolagem da página move a fileira 1:1, então ir a um cartão é rolar até start + posição dele */
    const toY = y => (L ? L.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: 'smooth' }));
    const go = dir => {
      const st = hz.scrollTrigger, x = scrollY - st.start, pad = parseFloat(getComputedStyle(tr).paddingLeft), d = dist();
      const stops = [...tr.children].map(c => Math.min(d, Math.max(0, c.offsetLeft - pad)));
      let t = dir > 0 ? stops.find(v => v > x + 8) : stops.slice().reverse().find(v => v < x - 8);
      if (t === undefined) t = dir > 0 ? d : 0;
      toY(st.start + t);
    };
    pinnedGo = go;
    /* arraste lateral do touchpad e Shift + roda também andam pelos projetos */
    let goal = null, goalT;
    const onWheel = e => {
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!dx) return;
      e.preventDefault(); e.stopPropagation(); /* o Lenis ouve a roda na janela e zeraria o deslocamento lateral */
      /* soma os toques num alvo próprio: chamadas seguidas ao scrollTo não acumulam sozinhas */
      goal = Math.min(ScrollTrigger.maxScroll(window), Math.max(0, (goal ?? scrollY) + dx));
      clearTimeout(goalT); goalT = setTimeout(() => (goal = null), 250);
      if (L) L.scrollTo(goal); else scrollTo(0, goal);
    };
    hzEl.addEventListener('wheel', onWheel, { passive: false });
    /* foco ou scrollIntoView podem rolar a seção por dentro (overflow escondido ainda rola): trava em 0 */
    const onInnerScroll = () => { if (hzEl.scrollLeft) hzEl.scrollLeft = 0; };
    hzEl.addEventListener('scroll', onInnerScroll);
    gsap.utils.toArray('.pn').forEach(p => gsap.from(p.children, { y: 40, opacity: 0, stagger: .06, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: p, containerAnimation: hz, start: 'left 85%' } }));
    return () => { pinnedGo = null; hzEl.classList.remove('hz-pin', 'moved'); requestAnimationFrame(syncRow); hzEl.removeEventListener('wheel', onWheel); hzEl.removeEventListener('scroll', onInnerScroll); };
  },
  '(max-width:767px)': () => {
    gsap.to('#ctx .wd', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#ctx', start: 'top 75%', end: 'bottom 60%', scrub: true } });
    gsap.utils.toArray('.pn,.tc').forEach(p => gsap.fromTo(p,
      { y: 60, opacity: 0, rotateX: 18, transformPerspective: 700, transformOrigin: '50% 100%' },
      { y: 0, opacity: 1, rotateX: 0, ease: 'power2.out', scrollTrigger: { trigger: p, start: 'top 95%', end: 'top 60%', scrub: .6 } }));
    document.querySelectorAll('.pn,.tc').forEach(c => c.addEventListener('touchstart', e => {
      const r = c.getBoundingClientRect(), t = e.touches[0];
      c.style.setProperty('--cx', (t.clientX - r.left) + 'px');
      c.style.setProperty('--cy', (t.clientY - r.top) + 'px');
      c.classList.add('tap'); setTimeout(() => c.classList.remove('tap'), 900);
    }, { passive: true }));
  }
});

/* luz que segue o mouse ou o dedo, e fundo com parallax */
const sp = document.getElementById('spot'), mv = (x, y) => { sp.style.setProperty('--sx', x + 'px'); sp.style.setProperty('--sy', y + 'px'); };
addEventListener('pointermove', e => mv(e.clientX, e.clientY), { passive: true });
addEventListener('touchstart', e => { const t = e.touches[0]; mv(t.clientX, t.clientY); }, { passive: true });
addEventListener('touchmove', e => { const t = e.touches[0]; mv(t.clientX, t.clientY); }, { passive: true });
gsap.to('.bgfx', { yPercent: -8, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

/* títulos das seções finais */
['#tl', '#contato'].forEach(s => gsap.from(s + ' .ch', { yPercent: 100, opacity: 0, stagger: .03, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 70%' } }));
if (innerWidth >= 768) gsap.from('.tc', { y: 40, opacity: 0, stagger: .08, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.tg4', start: 'top 80%' } });
gsap.fromTo('#glow', { scale: .6, rotate: 0 }, { scale: 1.1, rotate: 40, ease: 'none', scrollTrigger: { trigger: '#contato', start: 'top bottom', end: 'bottom bottom', scrub: true } });

/* fontes carregadas mudam as medidas: recalcula os gatilhos */
if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());

/* cursor próprio, cartões 3D e botão magnético: só desktop com mouse */
if (matchMedia('(pointer:fine) and (min-width:900px)').matches) {
  document.body.classList.add('cc');
  const cur = document.getElementById('cur'), ring = document.getElementById('ring');
  const cx = gsap.quickTo(cur, 'x', { duration: .1 }), cy = gsap.quickTo(cur, 'y', { duration: .1 });
  const rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
  addEventListener('pointermove', e => { cx(e.clientX); cy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
  document.querySelectorAll('a,[data-hover]').forEach(a => {
    a.addEventListener('pointerenter', () => ring.classList.add('big'));
    a.addEventListener('pointerleave', () => ring.classList.remove('big'));
  });
  document.querySelectorAll('.pn,.tc').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--cx', x * 100 + '%'); c.style.setProperty('--cy', y * 100 + '%');
      gsap.to(c, { rotateY: (x - .5) * 8, rotateX: (.5 - y) * 8, transformPerspective: 900, duration: .4, ease: 'power2.out' });
    });
    c.addEventListener('pointerleave', () => gsap.to(c, { rotateX: 0, rotateY: 0, duration: .7, ease: 'power3.out' }));
  });
  document.querySelectorAll('.mag').forEach(m => {
    const ms = m.querySelector('svg');
    m.addEventListener('pointermove', e => {
      const r = m.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
      gsap.to(m, { x: dx * .4, y: dy * .4, duration: .5, ease: 'power3.out' });
      gsap.to(ms, { x: dx * .15, y: dy * .15, duration: .5, ease: 'power3.out' });
    });
    m.addEventListener('pointerleave', () => gsap.to([m, ms], { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.35)' }));
  });
}
})();
