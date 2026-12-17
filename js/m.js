(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const H = document.documentElement, B = H.dataset.hero === 'b', celu = () => innerWidth < 768;
  const espera = ms => new Promise(r => setTimeout(r, ms));

  // ---- datos del WOW (nombres provisorios hasta tener la carta vigente) ----
  const AROMAS = [
    { id: 'tabla', kit: 'brunch-aromas', corto: 'Masa madre', aroma: 'Masa madre tostada', en: 'Sourdough', nombre: 'Brunch Aromas', desc: 'Para 2: tostadas de masa madre, huevos revueltos, tequeños, medialunas, budín, café y naranja.' },
    { id: 'tequenos', kit: 'brunch-primavera', corto: 'Tequeño frito', aroma: 'Tequeño recién frito', en: 'Fried tequeño', nombre: 'Brunch Primavera', desc: 'Avocados en waffle de chipá, tostadas francesas con miel, tequeños, chipá, budín, naranja y café.' },
    { id: 'arepa', kit: 'arepa-suprema-palta', corto: 'Maíz tostado', aroma: 'Maíz a la plancha', en: 'Toasted corn', nombre: 'Arepa de suprema y palta', desc: 'Arepa a la plancha con suprema deshebrada y crema de palta, como la reina pepiada de Caracas.' },
    { id: 'cachapa', kit: 'cachapa-carne', corto: 'Queso llanero', aroma: 'Queso llanero', en: 'Llanero cheese', nombre: 'Cachapa de carne deshebrada', desc: 'Maíz dulce a la plancha, doblada y rellena de carne deshebrada y mucho queso.' },
    { id: 'palta', kit: 'avocado-cherry', corto: 'Palta y sésamo', aroma: 'Palta y sésamo', en: 'Avocado & sesame', nombre: 'Avocado toast con cherry', desc: 'Huevos revueltos, tomates cherry, palta en abanico y sésamo negro sobre masa madre.' },
    { id: 'bowl', kit: 'yogurt-griego', corto: 'Frutos rojos', aroma: 'Frutos rojos y miel', en: 'Berries & honey', nombre: 'Yogur griego 400 g', desc: 'Granola alta en fibra, frutas de estación, compota y miel.' },
    { id: 'pancakes', kit: 'pancakes-nutella', corto: 'Cacao y banana', aroma: 'Cacao y banana', en: 'Cocoa & banana', nombre: 'Pancakes con Nutella', desc: 'Tres pancakes con Nutella, azúcar impalpable, frutillas y banana.' },
    { id: 'cafe', kit: 'flat-white', corto: 'Café molido', aroma: 'Café recién molido', en: 'Fresh coffee', nombre: 'Flat white', desc: 'Café de especialidad con granos de Brasil o Colombia y leche texturizada.' },
  ];
  const WISP = '<svg viewBox="0 0 16 22" aria-hidden="true"><path d="M5 21c-4-5 4-7 0-12s3-7 1-9"/><path d="M11 21c-3-4 3-6 0-10s3-6 1-8"/></svg>';
  const lista = $('.ronda__aromas'), fotos = $('.ronda__fotos'), plato = $('.ronda__plato'), ficha = $('.ficha'), ronda = $('.ronda');
  const ANG = [-52, -18, 16, 46, 134, 164, 198, 232]; // alrededor del plato, libre arriba (vapor) y abajo (ficha)
  AROMAS.forEach((a, i) => {
    const li = document.createElement('li');
    li.style.setProperty('--a', ANG[i] + 'deg');
    li.innerHTML = `<button class="aroma" type="button" aria-pressed="false" style="--fd:${(i * .7) % 4}s">${WISP}<span data-en="${a.en}">${a.corto}</span></button>`;
    lista.append(li);
  });
  // precarga suave de los platos
  const grande = () => innerWidth >= 900;
  const src = a => `img/${a.id}${grande() ? '' : '-s'}.webp`;
  const pre = [];
  const precargar = () => AROMAS.forEach(a => { const im = new Image(); im.decoding = 'async'; im.src = src(a); pre.push(im); });

  let actual = 0, auto = null;
  $$('.aroma')[0].setAttribute('aria-pressed', 'true');
  function elegir(i, desde) {
    if (i === actual) return;
    actual = i;
    const a = AROMAS[i];
    $$('.aroma').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    const viejo = fotos.querySelector('img:not(.sale)');
    const img = new Image(); img.src = src(a); img.width = img.height = 900; img.alt = a.nombre; img.decoding = 'async';
    const poner = () => {
      if (viejo) { viejo.classList.add('sale'); setTimeout(() => viejo.remove(), 720); }
      img.classList.add('entra'); fotos.append(img);
      plato.classList.remove('cambia'); void plato.offsetWidth; plato.classList.add('cambia');
      $('.ficha__aroma').textContent = a.aroma;
      $('.ficha__nombre').textContent = a.nombre;
      $('.ficha__desc').textContent = a.desc;
      ficha.classList.remove('cambia'); void ficha.offsetWidth; ficha.classList.add('cambia');
    };
    img.complete ? poner() : (img.onload = poner, img.onerror = poner);
    if (desde) soplo(desde);
  }
  // la palabra elegida "se inhala" hacia el plato
  function soplo(btn) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = btn.getBoundingClientRect(), p = plato.getBoundingClientRect();
    const s = document.createElement('span'); s.className = 'soplo'; s.textContent = btn.textContent.trim();
    s.style.left = r.left + 'px'; s.style.top = r.top + r.height / 2 - 10 + 'px'; document.body.append(s);
    const dx = p.left + p.width / 2 - r.left - r.width / 2, dy = p.top + p.height * .42 - r.top - r.height / 2;
    s.animate([{ transform: 'none', opacity: .9, filter: 'blur(0)' }, { transform: `translate(${dx}px,${dy}px) scale(.4)`, opacity: 0, filter: 'blur(6px)' }],
      { duration: 750, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => s.remove();
  }
  lista.addEventListener('click', e => {
    const b = e.target.closest('.aroma'); if (!b) return;
    parar(); ronda.classList.add('usada');
    elegir($$('.aroma').indexOf(b), b);
  });
  $('.mas').addEventListener('click', e => { const m = e.currentTarget; m.classList.remove('ok'); void m.offsetWidth; m.classList.add('ok'); window.kit?.carrito?.agregar(AROMAS[actual].kit); });
  window.aromasActual = () => AROMAS[actual];

  // ronda automática mientras nadie toca (solo con el WOW a la vista)
  function arrancar() { if (auto || ronda.classList.contains('usada')) return; auto = setInterval(() => elegir((actual + 1) % AROMAS.length), 4200); }
  function parar() { clearInterval(auto); auto = null; }
  new IntersectionObserver(([en]) => en.isIntersecting ? arrancar() : parar(), { threshold: .4 }).observe(ronda);

  // ---- estado abierto/cerrado (hora de Buenos Aires), hero y sedes ----
  const HS = {
    recoleta: { 0: [570, 1260], 1: [510, 1230], 2: [510, 1230], 3: [510, 1230], 4: [510, 1230], 5: [510, 1230], 6: [570, 1260] },
    palermo: { 0: [540, 1170], 1: [540, 1170], 2: [540, 1170], 3: [540, 1170], 4: [540, 1170], 5: [540, 1170], 6: [540, 1170] },
  };
  const hhmm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const EN = () => H.lang === 'en';
  function estadoDe(id) {
    const a = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
    const d = a.getDay(), m = a.getHours() * 60 + a.getMinutes(), [ab, ci] = HS[id][d];
    if (m >= ab && m < ci) return { abierto: true, txt: EN() ? `Open until ${hhmm(ci)} hs` : `Abierto hasta las ${hhmm(ci)} hs` };
    const prox = m < ab ? HS[id][d][0] : HS[id][(d + 1) % 7][0];
    const cuando = m < ab ? (EN() ? 'today' : 'hoy') : (EN() ? 'tomorrow' : 'mañana');
    return { abierto: false, txt: EN() ? `Closed · opens ${cuando} at ${hhmm(prox)} hs` : `Cerrado · abre ${cuando} a las ${hhmm(prox)} hs` };
  }
  function pintarEstados() {
    const r = estadoDe('recoleta'), p = estadoDe('palermo'), el = $('[data-estado]');
    if (el) {
      const alguno = r.abierto || p.abierto;
      el.classList.toggle('abierto', alguno);
      el.textContent = alguno ? (EN() ? 'Open now · Recoleta & Palermo' : 'Abierto ahora · Recoleta y Palermo') : r.txt + ' · Recoleta';
    }
    $$('[data-estado-sede]').forEach(x => { const s = estadoDe(x.dataset.estadoSede); x.textContent = s.txt; x.classList.toggle('abierto', s.abierto); });
  }
  window.pintarEstados = pintarEstados;
  pintarEstados(); setInterval(pintarEstados, 60000);

  // ---- barra ----
  const tope = $('.tope');
  const marca = () => tope.classList.toggle('solida', scrollY > innerHeight * .7);
  addEventListener('scroll', marca, { passive: true }); marca();
  // menú
  const menu = $('#menu');
  const abrir = () => { menu.hidden = false; document.body.style.overflow = 'hidden'; $('.menu__cerrar').focus(); };
  const cerrar = () => { if (menu.hidden) return; menu.hidden = true; document.body.style.overflow = ''; };
  $('[data-abre="menu"]').addEventListener('click', abrir);
  $$('[data-cierra]', menu).forEach(a => a.addEventListener('click', cerrar));
  addEventListener('keydown', e => e.key === 'Escape' && cerrar());

  // en la propuesta B el título del WOW es el h1
  if (B) { const t = $('#tW'), h1 = document.createElement('h1'); h1.id = 'tW'; h1.className = t.className; h1.innerHTML = t.innerHTML; t.replaceWith(h1); }

  // ---- entradas al bajar (firma: vapor) ----
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: .18 });
  const observar = () => $$('.vap').forEach((el, i) => { if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (el.closest('.heroA') ? i * 90 : 0) + 'ms'); io.observe(el); });

  // ---- intro: el cartel se dibuja, se prende y se abren las letras ----
  async function intro() {
    const ov = $('.intro'); if (!H.classList.contains('con-intro')) { entrar(); return; }
    const c = $('.cartel', ov), destino = B ? $('.mini') : $('.heroA .cartel');
    const tam = B ? Math.min(innerWidth * .6, 300) : destino.getBoundingClientRect().width;
    c.style.setProperty('--d', tam + 'px');
    $$('.cartel__nombre i', c).forEach((l, i) => l.style.setProperty('--x', ((2.5 - i) * tam * .055) + 'px'));
    const corto = celu();
    await Promise.race([Promise.all([document.fonts.ready, $('.heroA__plato img')?.decode?.().catch(() => {})]), espera(1200)]);
    ov.classList.add('dibuja'); await espera(corto ? 380 : 520);
    ov.classList.add('prende'); await espera(corto ? 160 : 240);
    ov.classList.add('letras'); await espera(corto ? 520 : 760);
    // FLIP: el mismo cartel viaja a su lugar
    const a = c.getBoundingClientRect(), d = (B ? destino.querySelector('span') ? destino : destino : destino).getBoundingClientRect();
    let tx, ty, sc;
    if (B) { const ring = { left: d.left, top: d.top + d.height / 2 - 15, width: 30 }; sc = ring.width / a.width; tx = ring.left - a.left; ty = ring.top - a.top; }
    else { sc = d.width / a.width; tx = d.left - a.left; ty = d.top - a.top; }
    ov.classList.add('fuera');
    const anim = c.animate([{ transform: 'none' }, { transform: `translate(${tx}px,${ty}px) scale(${sc})` }], { duration: corto ? 520 : 640, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' });
    if (B) c.animate([{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: corto ? 520 : 640, fill: 'forwards' });
    await anim.finished;
    H.classList.remove('con-intro'); ov.remove(); entrar();
  }
  function entrar() {
    $$('.heroA__plato').forEach((p, i) => { p.classList.add('entra-' + (i + 1)); requestAnimationFrame(() => requestAnimationFrame(() => p.classList.remove('entra-1', 'entra-2'))); });
    observar();
    const ioP = new IntersectionObserver(([e]) => { if (e.isIntersecting) { precargar(); ioP.disconnect(); } }, { rootMargin: '0px' }); ioP.observe(ronda);
  }
  intro();
})();
