/* Ondinas · main.js — IIFE, sin módulos */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');

  function safe(fn, name) {
    try { fn(); } catch (e) { if (window.console) console.warn('[ondinas] ' + name + ' falló', e); }
  }

  /* Header con sombra al hacer scroll + barra móvil */
  function initHeader() {
    var header = document.querySelector('.site-header');
    var dock = document.querySelector('.dock');
    var onScroll = function () {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle('is-scrolled', y > 8);
      if (dock) dock.classList.toggle('is-visible', y > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Menú móvil */
  function initMenu() {
    var btn = document.querySelector('.menu-btn');
    var nav = document.getElementById('mnav');
    if (!btn || !nav) return;
    function close() { nav.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Abrir menú'); }
    btn.addEventListener('click', function () {
      var open = nav.hidden;
      nav.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* Aparición al hacer scroll (umbral bajo + red de seguridad) */
  function initReveal() {
    var els = [].slice.call(document.querySelectorAll('.reveal'));
    // escalonado dentro de cada grupo
    var groups = {};
    els.forEach(function (el) {
      var p = el.parentElement;
      var key = p ? (p.__rid || (p.__rid = Math.random().toString(36).slice(2))) : 'x';
      groups[key] = (groups[key] || 0);
      el.style.setProperty('--d', Math.min(groups[key] * 0.08, 0.4) + 's');
      groups[key]++;
    });
    var showAll = function () { els.forEach(function (el) { el.classList.add('is-in'); }); };
    if (!('IntersectionObserver' in window)) { showAll(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
    setTimeout(showAll, 6000);
  }

  /* Estado abierto/cerrado con la hora de Madrid */
  function initStatus() {
    var nodes = document.querySelectorAll('[data-status]');
    if (!nodes.length) return;
    function madridNow() {
      var parts = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var h = 0, m = 0;
      parts.forEach(function (p) { if (p.type === 'hour') h = parseInt(p.value, 10) % 24; if (p.type === 'minute') m = parseInt(p.value, 10); });
      return h * 60 + m;
    }
    function update() {
      var t = madridNow(), open = 9 * 60, close = 23 * 60;
      var isOpen = t >= open && t < close, text;
      if (isOpen) {
        var left = close - t;
        text = left <= 60 ? 'Abierto · cierra en ' + left + ' min' : 'Abierto ahora · hasta las 23:00';
      } else {
        text = 'Cerrado · abrimos a las 9:00';
      }
      [].forEach.call(nodes, function (n) {
        n.classList.toggle('is-open', isOpen);
        n.classList.toggle('is-closed', !isOpen);
        var tx = n.querySelector('[data-status-text]');
        if (tx) tx.textContent = text;
      });
    }
    update();
    setInterval(update, 60000);
  }

  /* ¿Qué máquina necesito? */
  function initHelper() {
    var box = document.querySelector('[data-helper]');
    if (!box) return;
    var out = box.querySelector('[data-out]');
    var map = {
      diaria: '<strong>Lavadora 1 (12 kg) · 5&nbsp;€.</strong> Suficiente para la ropa de una o dos personas.',
      familia: '<strong>Lavadora 2 o 3 (20 kg) · 7&nbsp;€.</strong> Cabe la colada de una familia o varias mudas de cama.',
      edredon: '<strong>Lavadora 2 o 3 (20 kg) · 7&nbsp;€ + secadora 4 o 5 · 5&nbsp;€.</strong> El tambor grande deja que el edredón se mueva y quede bien aclarado.',
      plumas: '<strong>Lavadora de 20 kg + secadora de 20 kg.</strong> Añade 3 pelotas de tenis en la secadora para que las plumas no se apelmacen.'
    };
    var chips = box.querySelectorAll('.chip');
    [].forEach.call(chips, function (c) {
      c.addEventListener('click', function () {
        [].forEach.call(chips, function (o) { o.classList.remove('is-on'); o.setAttribute('aria-checked', 'false'); });
        c.classList.add('is-on'); c.setAttribute('aria-checked', 'true');
        if (out && map[c.dataset.k]) out.innerHTML = map[c.dataset.k];
      });
    });
  }

  /* Formulario → WhatsApp (no se guarda nada en la web) */
  function initForm() {
    var form = document.querySelector('[data-wa-form]');
    if (!form) return;
    var err = form.querySelector('[data-error]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, ok = true;
      ['nombre', 'telefono', 'direccion'].forEach(function (k) {
        var bad = !f[k].value.trim();
        f[k].classList.toggle('invalid', bad);
        if (bad) ok = false;
      });
      if (!f.privacidad.checked) ok = false;
      if (err) err.hidden = ok;
      if (!ok) return;
      var src = form.getAttribute('data-source') || 'web';
      var msg = 'Hola, vengo de la web de Ondinas (' + src + ') y quiero pedir una recogida.\n\n' +
        'Nombre: ' + f.nombre.value.trim() + '\n' +
        'Teléfono: ' + f.telefono.value.trim() + '\n' +
        'Dirección: ' + f.direccion.value.trim() + '\n' +
        'Servicio: ' + f.servicio.value + '\n' +
        (f.mensaje.value.trim() ? 'Detalles: ' + f.mensaje.value.trim() + '\n' : '') +
        (f.primera && f.primera.checked ? 'Es mi primera recogida (descuento de bienvenida -5 €).' : '');
      window.open('https://wa.me/34629057453?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }

  /* Vídeo del tambor: solo se reproduce cuando se ve */
  function initVideo() {
    var v = document.querySelector('video[data-autoplay]');
    if (!v) return;
    var play = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    if (!('IntersectionObserver' in window)) { play(); return; }
    new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) play(); else v.pause(); });
    }, { threshold: 0.01 }).observe(v);
  }

  /* Galería ampliada */
  function initLightbox() {
    var dlg = document.querySelector('[data-lightbox]');
    if (!dlg || typeof dlg.showModal !== 'function') return;
    var img = dlg.querySelector('img');
    [].forEach.call(document.querySelectorAll('.g[data-full]'), function (b) {
      b.addEventListener('click', function () {
        img.src = b.dataset.full;
        img.alt = (b.querySelector('img') || {}).alt || '';
        dlg.showModal();
      });
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('lb-close')) dlg.close(); });
  }

  function initYear() {
    var y = document.querySelector('[data-year]');
    if (y) y.textContent = new Date().getFullYear();
  }

  function boot() {
    safe(initHeader, 'header');
    safe(initMenu, 'menu');
    safe(initReveal, 'reveal');
    safe(initStatus, 'status');
    safe(initHelper, 'helper');
    safe(initForm, 'form');
    safe(initVideo, 'video');
    safe(initLightbox, 'lightbox');
    safe(initYear, 'year');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
