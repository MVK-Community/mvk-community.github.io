// Efectos de la wiki: aparición al hacer scroll, foco que sigue al ratón, contadores y barra de lectura.
(function () {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const REVELAR = '.md-typeset h2, .md-typeset .grid.cards > ul > li, .mvk-datos > div, .mvk-pasos > div, .md-typeset .admonition, .md-typeset details, .md-typeset .md-typeset__table, .mvk-cta';
  const FOCO = '.md-typeset .grid.cards > ul > li, .mvk-pasos > div, .mvk-datos > div, .mvk-cta';
  let observador;

  function contar(b) {
    const m = b.textContent.match(/^(\D*)([\d,]+)(.*)$/);
    if (!m) return;
    const fin = +m[2].replace(/,/g, ''), t0 = performance.now();
    const paso = ahora => {
      const p = Math.min(1, (ahora - t0) / 1200), v = Math.round(fin * (1 - Math.pow(1 - p, 3)));
      b.textContent = m[1] + v.toLocaleString('en-US') + m[3];
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  function montar() {
    if (!document.querySelector('.mvk-progreso')) {
      const barra = document.createElement('div');
      barra.className = 'mvk-progreso';
      document.body.appendChild(barra);
    }
    document.body.classList.toggle('mvk-portada', !!document.querySelector('.mvk-hero'));

    if (observador) observador.disconnect();
    if (!quieto && 'IntersectionObserver' in window) {
      observador = new IntersectionObserver(vistos => vistos.forEach(v => {
        if (!v.isIntersecting) return;
        v.target.classList.add('mvk-visto');
        observador.unobserve(v.target);
        if (v.target.parentElement && v.target.parentElement.classList.contains('mvk-datos')) { const b = v.target.querySelector('b'); if (b) contar(b); }
      }), { rootMargin: '0px 0px -6% 0px' });
      const porPadre = new Map();
      document.querySelectorAll(REVELAR).forEach(el => {
        const n = porPadre.get(el.parentElement) || 0;
        porPadre.set(el.parentElement, n + 1);
        el.classList.add('mvk-revelar');
        el.style.setProperty('--mvk-i', Math.min(n, 8));
        observador.observe(el);
      });
    }

    document.querySelectorAll(FOCO).forEach(el => el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));

    const hero = document.querySelector('.mvk-hero');
    if (hero && !quieto) hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--hx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      hero.style.setProperty('--hy', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
    progreso();
  }

  function progreso() {
    const b = document.querySelector('.mvk-progreso'), h = document.documentElement;
    if (b) b.style.transform = 'scaleX(' + (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) + ')';
  }
  addEventListener('scroll', progreso, { passive: true });

  if (window.document$) window.document$.subscribe(montar);
  else addEventListener('DOMContentLoaded', montar);
})();
