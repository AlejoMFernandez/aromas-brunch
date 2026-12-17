(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const H = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- idioma ES / EN (textos de la página; el kit sigue en castellano) ----
  const orig = new Map();
  function idioma(lang) {
    H.lang = lang;
    $$('[data-en]').forEach(el => {
      if (!orig.has(el)) orig.set(el, el.innerHTML);
      el.innerHTML = lang === 'en' ? el.dataset.en : orig.get(el);
    });
    try { localStorage.setItem('aromas-lang', lang); } catch (e) {}
    window.pintarEstados?.();
  }
  $('[data-idioma]')?.addEventListener('click', () => idioma(H.lang === 'en' ? 'es' : 'en'));
  if (H.lang === 'en') idioma('en');
  // los aromas del WOW se crean por JS: se traducen al crearlos
  document.addEventListener('DOMContentLoaded', () => { if (H.lang === 'en') idioma('en'); });

  // ---- arrastrar con el mouse cualquier fila deslizable (desde cualquier parte) ----
  function arrastre(el) {
    let x0 = 0, s0 = 0, mov = false, activo = false, vel = 0, tx = 0, lastX = 0, lastT = 0;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || el.scrollWidth <= el.clientWidth + 2) return;
      if (e.target.closest('button,a,input,[data-kit-qty]')) return;
      activo = true; mov = false; x0 = lastX = e.clientX; s0 = el.scrollLeft; lastT = performance.now(); vel = 0;
    });
    addEventListener('pointermove', e => {
      if (!activo) return;
      const dx = e.clientX - x0;
      if (!mov && Math.abs(dx) > 5) { mov = true; el.classList.add('arrastrando'); }
      if (mov) {
        e.preventDefault(); el.scrollLeft = s0 - dx;
        const t = performance.now(); vel = (e.clientX - lastX) / Math.max(1, t - lastT); lastX = e.clientX; lastT = t;
      }
    }, { passive: false });
    addEventListener('pointerup', () => {
      if (!activo) return; activo = false;
      if (!mov) return;
      // inercia corta y después se acomoda solo al snap
      let v = vel * 16; const paso = () => { if (Math.abs(v) < .5) { el.classList.remove('arrastrando'); return; } el.scrollLeft -= v; v *= .9; requestAnimationFrame(paso); };
      requestAnimationFrame(paso);
      el.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
    });
    el.addEventListener('dragstart', e => e.preventDefault());
  }
  $$('[data-arrastre]').forEach(arrastre);

  // ---- platos venezolanos que giran con el scroll ----
  const vplatos = $$('.vplato__foto img');
  let tic = false;
  function girar() {
    tic = false;
    vplatos.forEach((im, i) => {
      const r = im.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (r.top + r.height / 2) / innerHeight - .5;
      im.style.setProperty('--giro', (p * (i % 2 ? -50 : 50)).toFixed(1) + 'deg');
    });
  }
  if (!reduce) addEventListener('scroll', () => { if (!tic) { tic = true; requestAnimationFrame(girar); } }, { passive: true });

  // ---- tortas ----
  const TORTAS = [
    { id: 'torta-cheesecake', img: 't-cheesecake', n: 'Cheesecake de frutos rojos' },
    { id: 'torta-limon', img: 't-limon', n: 'Limón pie' },
    { id: 'torta-matilda', img: 't-matilda', n: 'Matilda' },
    { id: 'torta-redvelvet', img: 't-redvelvet', n: 'Red velvet' },
    { id: 'torta-chocotorta', img: 't-chocotorta', n: 'Chocotorta' },
    { id: 'torta-selva', img: 't-selva', n: 'Selva negra' },
    { id: 'torta-decorada', img: 't-decorada', n: 'Decorada a pedido' },
  ];
  const fila = $('.tortas__fila');
  fila.innerHTML = TORTAS.map(t => `<button type="button" class="torta" data-abre-torta="${t.id}">
      <span class="torta__foto"><img src="img/${t.img}-s.webp" srcset="img/${t.img}-s.webp 480w, img/${t.img}.webp 800w" sizes="(max-width:767px) 68vw, 300px" width="800" height="800" alt="${t.n}" loading="lazy" draggable="false"></span>
      <span class="torta__n">${t.n}</span><span class="torta__p" data-en="18 or 24 cm · price to confirm">18 o 24 cm · precio a confirmar</span></button>`).join('');
  $$('[data-mueve]').forEach(b => b.addEventListener('click', () => {
    const w = fila.querySelector('.torta')?.getBoundingClientRect().width || 300;
    fila.scrollBy({ left: (w + 30) * +b.dataset.mueve, behavior: reduce ? 'auto' : 'smooth' });
  }));

  const pop = $('#pop-torta'), chips = $('.pop__chips', pop), foto = $('.pop__foto img', pop);
  chips.innerHTML = TORTAS.map(t => `<button type="button" class="chip" role="radio" aria-checked="false" data-t="${t.id}">${t.n}</button>`).join('');
  let elegida = TORTAS[0].id, tam = '18', yScroll = 0;
  function elegir(id) {
    elegida = id; const t = TORTAS.find(x => x.id === id);
    $$('.chip', chips).forEach(c => { const on = c.dataset.t === id; c.classList.toggle('is-on', on); c.setAttribute('aria-checked', on); });
    foto.src = `img/${t.img}-s.webp`; foto.alt = t.n; foto.classList.remove('cambia'); void foto.offsetWidth; foto.classList.add('cambia');
  }
  function abrirPop(id) {
    elegir(id || elegida); pop.hidden = false; H.classList.add('pop-abierto');
    yScroll = scrollY; document.body.style.cssText = `position:fixed;top:-${yScroll}px;left:0;right:0`;
    $('.pop__x', pop).focus();
  }
  function cerrarPop() {
    if (pop.hidden) return; pop.hidden = true; H.classList.remove('pop-abierto');
    document.body.style.cssText = ''; scrollTo(0, yScroll);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-abre-torta]'); if (b) { abrirPop(b.dataset.abreTorta); return; }
    if (e.target.closest('[data-cierra-pop]')) cerrarPop();
    const c = e.target.closest('.chip'); if (c) elegir(c.dataset.t);
    const tb = e.target.closest('.tam'); if (tb) { tam = tb.dataset.tam; $$('.tam', pop).forEach(x => { const on = x === tb; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on); }); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') cerrarPop(); });
  $('[data-sumar-torta]').addEventListener('click', () => {
    const k = window.kit; cerrarPop();
    if (!k) return;
    k.carrito.agregar(elegida, 1, { variante: tam });
    k.carrito.abrir?.();
  });

  // ---- locales: el mapa va al local elegido ----
  $$('.sede').forEach(s => s.querySelector('.sede__ver').addEventListener('click', () => {
    $$('.sede').forEach(x => x.classList.toggle('is-on', x === s));
    const m = $('[data-kit-mapa]').__kitMapa;
    m?.irA({ lat: +s.dataset.lat, lng: +s.dataset.lng, nombre: s.dataset.nombre, direccion: s.dataset.direccion, destino: s.dataset.destino });
  }));
})();
// en el celu, la píldora del panel se esconde mientras se ven el hero o el WOW
(() => {
  const vis = new Set();
  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target));
    document.documentElement.classList.toggle('oculta-pill', innerWidth < 768 && vis.size > 0);
  }, { threshold: .25 });
  document.querySelectorAll('.heroA, .aromas').forEach(s => io.observe(s));
})();
