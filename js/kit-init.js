import { initKit } from '../kit/kit.js?v=1';

const PLATO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const kit = await initKit({
  config: 'cliente.json',
  carta: {
    itemClass: 'platito-item',
    template: (p, ctx) => {
      const precio = ctx.money(p.precio) ?? (p.variantes?.length ? 'A confirmar' : 'A confirmar');
      return `<div class="platito">
        <div class="platito__foto">${p.foto ? `<img src="${esc(ctx.asset(p.foto))}" alt="" loading="lazy" width="64" height="64">` : PLATO}</div>
        <div><h3 class="platito__n">${esc(p.nombre)} ${(p.etiquetas || []).map(ctx.etiquetaHTML).join('')}</h3>${p.descripcion ? `<p class="platito__d">${esc(p.descripcion)}</p>` : ''}</div>
        <div class="platito__lado"><span class="platito__p">${esc(precio)}</span><div data-kit-qty="${esc(p.id)}"></div></div>
      </div>`;
    },
  },
  carrito: { label: 'Tu bandeja' },
  imagenes: { lqip: 'img/lqip.json' },
  badge: true,
});
window.kit = kit;

// pager Anterior / Siguiente de la carta (una sección por vez)
const caja = document.querySelector('.carta__caja');
function pager() {
  const tabs = [...caja.querySelectorAll('.kit-tab')], i = tabs.findIndex(t => t.classList.contains('is-on'));
  const [a, s] = caja.querySelectorAll('[data-pag]');
  a.disabled = i <= 0; s.disabled = i >= tabs.length - 1;
}
caja.addEventListener('click', e => {
  const b = e.target.closest('[data-pag]');
  if (b) {
    const tabs = [...caja.querySelectorAll('.kit-tab')], i = tabs.findIndex(t => t.classList.contains('is-on'));
    const n = tabs[i + +b.dataset.pag]; if (!n) return;
    n.click(); n.scrollIntoView({ block: 'nearest', inline: 'center' });
    const top = caja.getBoundingClientRect().top + scrollY - 80;
    if (scrollY > top) scrollTo({ top, behavior: 'smooth' });
  }
  setTimeout(pager);
});
document.addEventListener('kit:carta', () => setTimeout(pager));
pager();
