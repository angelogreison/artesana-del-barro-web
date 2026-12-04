/* Artesana del Barro · site.js (v6, desde cero). Sin dependencias. */
(function () {
  'use strict';
  /* ---------- Consentimiento de cookies (banner). Sin consentimiento no se cargan GTM, Meta Pixel ni GA4 ---------- */
  var CK_KEY = 'ab_cookies';
  var ckTP = null, ckGA = null;
  function ckGet() { try { return localStorage.getItem(CK_KEY); } catch (_) { return null; } }
  function ckSet(v) { try { if (v) localStorage.setItem(CK_KEY, v); else localStorage.removeItem(CK_KEY); } catch (_) {} }
  function cookiesOK() { return ckGet() === 'si'; }
  function ckCargar() { if (ckTP) ckTP(); if (ckGA) ckGA(); }
  function ckQuitar() { var b = document.getElementById('ck-banner'); if (b) b.parentNode.removeChild(b); }
  function ckMostrar() {
    if (document.getElementById('ck-banner')) return;
    var b = document.createElement('div');
    b.id = 'ck-banner'; b.className = 'ck-banner'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Aviso de cookies');
    b.innerHTML = '<div class="ck-in"><p class="ck-txt"><strong>Cookies de medición.</strong> Usamos Google Analytics, Google Tag Manager y Meta Pixel. Si aceptás, se cargan; si rechazás, no. <a href="/politica-de-privacidad/">Más info</a></p><div class="ck-btns"><button type="button" class="ck-no">Rechazar</button><button type="button" class="ck-yes">Aceptar</button></div></div>';
    document.body.appendChild(b);
    b.querySelector('.ck-yes').addEventListener('click', function () { ckSet('si'); ckQuitar(); ckCargar(); });
    b.querySelector('.ck-no').addEventListener('click', function () { ckSet('no'); ckQuitar(); });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-ck-reset]');
    if (!t) return;
    e.preventDefault(); ckSet(null); ckQuitar(); ckMostrar();
  });
  /* Planes en celular: "Ver más" despliega el detalle del plan */
  (function () {
    document.querySelectorAll('.pl-track .plan').forEach(function (p) {
      if (p.getAttribute('data-vm')) return;
      p.setAttribute('data-vm', '1');
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'bh-more-btn'; b.textContent = 'Ver más';
      b.addEventListener('click', function () {
        var open = p.classList.toggle('is-open');
        b.textContent = open ? 'Ver menos' : 'Ver más';
      });
      var list = p.querySelector('.plan-list');
      (list || p.querySelector('.plan-unit') || p).insertAdjacentElement(list ? 'beforebegin' : 'afterend', b);
    });
  })();
  /* Terceros (Google Tag Manager y pixel de Meta): se cargan al primer scroll o toque, o a los 3 s */
  (function () {
    var done = false;
    function loadThirdParty() {
      if (done || !cookiesOK()) return; done = true;
      (function (w, d, s, l, i) { w[l] = w[l] || []; w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' }); var f = d.getElementsByTagName(s)[0], j = d.createElement(s), dl = l != 'dataLayer' ? '&l=' + l : ''; j.async = true; j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl; f.parentNode.insertBefore(j, f); })(window, document, 'script', 'dataLayer', 'GTM-KHZP79KC');
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', '1002053692646882'); window.fbq('track', 'PageView');
    }
    ckTP = loadThirdParty;
    /* Solo con la primera interacción real (scroll, toque, tecla o clic). Sin temporizador. */
    ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) {
      window.addEventListener(ev, loadThirdParty, { once: true, passive: true });
    });
    /* Mapas embebidos: también recién con la primera interacción */
    var mapsLoaded = false;
    function loadMaps() {
      if (mapsLoaded) return; mapsLoaded = true;
      document.querySelectorAll('iframe[data-map-src]').forEach(function (f) {
        f.src = f.getAttribute('data-map-src'); f.removeAttribute('data-map-src');
      });
    }
    ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) {
      window.addEventListener(ev, loadMaps, { once: true, passive: true });
    });
    /* Y también cuando el mapa se acerca a la pantalla (página corta o sin scroll) */
    if ('IntersectionObserver' in window && document.querySelector('iframe[data-map-src]')) {
      var mapObs = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { loadMaps(); mapObs.disconnect(); }
      }, { rootMargin: '300px 0px' });
      document.querySelectorAll('iframe[data-map-src]').forEach(function (f) { mapObs.observe(f); });
    }
  })();
  /* Buscador: ejemplos de búsqueda que se alternan en el campo (search-q.rotar) */
  (function () {
    var q = document.getElementById('search-q');
    if (!q) return;
    var ej = ['Buscá precios', 'Buscá horarios', 'Buscá alfarería', 'Buscá regalos'];
    var i = 0;
    q.placeholder = ej[0];
    setInterval(function () { i = (i + 1) % ej.length; q.placeholder = ej[i]; }, 2500);
  })();
  /* Móvil: las secciones del pie arrancan plegadas */
  (function () {
    if (window.matchMedia && window.matchMedia('(max-width:767px)').matches) {
      document.querySelectorAll('details.foot-acc').forEach(function (d) { d.removeAttribute('open'); });
    }
  })();
  var WA = '5491156206435';
  /* ===== Conexión con Google Sheets (opcional) =====
     SHEET_CSV_URL: link de "Publicar en la web" (formato CSV) de la hoja de horarios y precios.
     LEADS_URL: URL de la aplicación web de Apps Script que guarda las reservas en otra hoja.
     Si están vacíos, el sitio usa los datos de respaldo que están más abajo. */
  var SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQz9QfkstOZ6xhcdiya3aPfIrEIdEe9d83PiPVfDwymuaXIUalYUVMlnJsLVFdhPtI7i2kqWoUWtFE6/pub?gid=0&single=true&output=csv';   /* hoja de cupos publicada: pisa los turnos de horarios.csv */
  var LEADS_URL = '';
  var HORARIOS_URL = '/assets/horarios.csv';   /* archivo que se edita a mano para actualizar turnos y precios */
  var header = document.getElementById('site-header');
  function money(n) { return '$' + Math.round(n).toLocaleString('es-AR'); }

  /* Alto disponible para los paneles que cuelgan de la cabecera (menú y buscador) */
  function setAvail() {
    if (!header) return;
    var b = header.getBoundingClientRect().bottom;
    document.documentElement.style.setProperty('--avail', Math.max(240, window.innerHeight - b) + 'px');
  }
  window.addEventListener('resize', setAvail, { passive: true });

  /* ---------- Menú móvil ---------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  var searchBtn = document.getElementById('search-btn');
  var searchPanel = document.getElementById('search');
  function setSearch(open) {
    if (!searchBtn || !searchPanel) return;
    if (open) setMenu(false);
    searchBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    searchPanel.hidden = !open;
    if (open) { setAvail(); loadIndex(); setTimeout(function () { document.getElementById('search-q').focus(); }, 30); }
  }
  function setMenu(open) {
    if (!burger || !menu) return;
    if (open) { setSearch(false); setAvail(); }
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.hidden = !open;
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    window.matchMedia('(min-width:1024px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { setMenu(false); if (searchPanel && !searchPanel.hidden) { setSearch(false); searchBtn.focus(); } }
  });

  /* ---------- Video del hero: solo en pantallas anchas y sin ahorro de datos ---------- */
  var vid = document.getElementById('heroVideo');
  if (vid) {
    var conn = navigator.connection || {};
    var ok = window.matchMedia('(min-width:768px)').matches &&
      !window.matchMedia('(prefers-reduced-motion:reduce)').matches && !conn.saveData;
    if (ok) {
      var go = function () {
        vid.muted = true; vid.defaultMuted = true; vid.loop = true; vid.playsInline = true;
        vid.src = vid.getAttribute('data-src');
        var start = function () { var p = vid.play(); if (p && p.catch) p.catch(retry); };
        /* si el navegador bloquea la reproducción automática, se reintenta con el primer gesto de la persona */
        var retry = function () {
          var once = function () { ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) { window.removeEventListener(ev, once, true); }); start(); };
          ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, once, { capture: true, passive: true }); });
        };
        vid.addEventListener('canplay', start, { once: true });
        start();
      };
      if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
    }
  }

  /* ---------- Turnos con cupo ---------- */
  /* Mantener sincronizado con la grilla de /servicios/planes-y-horarios/ (solo turnos con cupo). */
  var PRICES = { Modelado: 82000, Alfarería: 93500, Verano: 50000 };
  /* Clase de prueba (una sola clase, no es plan mensual): precios publicados en la página de clase de prueba */
  var PRICES_PRUEBA = { Modelado: 28000, Alfarería: 40000 };
  var SLOTS = [
    { d: 'Lunes', s: '14:00', e: '16:00', c: 'Modelado', n: 'Disponible' },
    { d: 'Lunes', s: '16:00', e: '18:00', c: 'Alfarería', n: 'Disponible' },
    { d: 'Lunes', s: '18:30', e: '20:30', c: 'Modelado', n: 'Último cupo' },
    { d: 'Lunes', s: '18:30', e: '20:30', c: 'Alfarería (con experiencia previa)', n: 'Pocos cupos' },
    { d: 'Martes', s: '18:30', e: '20:30', c: 'Modelado', n: 'Último cupo' },
    { d: 'Martes', s: '18:30', e: '20:30', c: 'Alfarería', n: 'Pocos cupos' },
    { d: 'Miércoles', s: '16:00', e: '18:00', c: 'Modelado', n: 'Disponible' },
    { d: 'Miércoles', s: '18:00', e: '20:00', c: 'Modelado', n: 'Disponible' },
    { d: 'Jueves', s: '15:30', e: '17:30', c: 'Modelado', n: 'Último cupo' },
    { d: 'Jueves', s: '18:00', e: '20:00', c: 'Modelado', n: 'Último cupo' },
    { d: 'Viernes', s: '14:00', e: '16:00', c: 'Alfarería', n: 'Disponible' },
    { d: 'Viernes', s: '18:30', e: '20:30', c: 'Modelado', n: 'Último cupo' },
    { d: 'Sábado', s: '14:00', e: '16:00', c: 'Modelado', n: 'Pocos cupos' }
  ];
  /* Turnos completos: no se pueden reservar, pero se muestran en rojo en la grilla de horarios */
  var FULL = [
    { d: 'Martes', s: '10:30', e: '12:30', c: 'Alfarería', n: 'Sin cupos' },
    { d: 'Sábado', s: '11:00', e: '13:00', c: 'Modelado', n: 'Sin cupos' }
  ];
  var DAY_ORDER = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  var onData = [];   /* funciones a llamar cuando llegan datos nuevos de la hoja */

  function csvRows(text) {
    var rows = [], row = [], cur = '', q = false;
    for (var k = 0; k < text.length; k++) {
      var ch = text[k];
      if (q) { if (ch === '"') { if (text[k + 1] === '"') { cur += '"'; k++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cur); cur = ''; }
      else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (ch !== '\r') cur += ch;
    }
    if (cur.length || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }
  function plain(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  /* La hoja de cupos de Mariana viene como: "Lunes 18:30 - 20:30 MODELADO - NOMBRE", máx., inscriptas, disponibilidad.
     Se convierte al formato interno (dia, inicio, fin, clase, nota, estado). El nombre de la profe NO se usa ni se muestra. */
  function cuposToRows(rows) {
    var out = [['dia', 'inicio', 'fin', 'clase', 'nota', 'estado']];
    var dispIdx = rows[0].map(plain).indexOf('disponibilidad');
    var DIAS = { lunes: 'Lunes', martes: 'Martes', miercoles: 'Miércoles', jueves: 'Jueves', viernes: 'Viernes', sabado: 'Sábado', sabados: 'Sábado' };
    function hhmm(h, m) { return (h.length < 2 ? '0' + h : h) + ':' + (m || '00'); }
    rows.slice(1).forEach(function (r) {
      var txt = String(r[0] || '');
      var dia = DIAS[plain(txt.split(/\s+/)[0])];
      var t = txt.match(/(\d{1,2})(?::(\d{2}))?\s*(?:hs)?\s*-\s*(\d{1,2})(?::(\d{2}))?\s*(?:hs)?/i);
      var n = parseInt(String(r[dispIdx] || '').replace(/\D/g, ''), 10);
      if (!dia || !t || isNaN(n)) return;
      var resto = plain(txt.slice(txt.indexOf(t[0]) + t[0].length));
      var clase = /alfar|torno/.test(resto) ? 'Alfarería' : 'Modelado';
      var nota = /experiencia previa/.test(resto) ? 'con experiencia previa' : '';
      var estado = n <= 0 ? 'Sin cupos' : n === 1 ? 'Último cupo' : n === 2 ? 'Pocos cupos' : 'Disponible';
      out.push([dia, hhmm(t[1], t[2]), hhmm(t[3], t[4]), clase, nota, estado]);
    });
    return out;
  }  function applySheet(text) {
    var rows = csvRows(text.replace(/^\uFEFF/, '')); if (rows.length < 2) return false;
    if (rows[0].map(plain).indexOf('disponibilidad') > -1) rows = cuposToRows(rows);
    if (rows.length < 2) return false;
    var head = rows[0].map(plain), col = function (n) { return head.indexOf(n); };
    var iD = col('dia'), iS = col('inicio'), iE = col('fin'), iC = col('clase'), iN = col('nota'), iT = col('estado');
    if (iD < 0 || iS < 0 || iC < 0 || iT < 0) return false;
    var slots = [], full = [], prices = {};
    rows.slice(1).forEach(function (r) {
      var dia = (r[iD] || '').trim(), clase = (r[iC] || '').trim(), est = (r[iT] || '').trim();
      if (!dia) return;
      var kind = /torno|alfar/i.test(clase) ? 'Alfarería' : 'Modelado';
      if (plain(dia) === 'precio') { var n = parseInt(est.replace(/\D/g, ''), 10); if (n > 0) prices[kind] = n; return; }
      var e = plain(est); if (!e) return;
      if (/sin cupo|completo|lleno|agotado/.test(e)) { var dF = DAY_ORDER.filter(function (d) { return plain(d) === plain(dia); })[0]; if (dF) full.push({ d: dF, s: (r[iS] || '').trim(), e: iE > -1 ? (r[iE] || '').trim() : '', c: kind + ((iN > -1 && (r[iN] || '').trim()) ? ' (' + (r[iN] || '').trim() + ')' : ''), n: 'Sin cupos' }); return; }
      var label = /ultimo/.test(e) ? 'Último cupo' : /poco/.test(e) ? 'Pocos cupos' : 'Disponible';
      var nota = iN > -1 ? (r[iN] || '').trim() : '';
      var diaOk = DAY_ORDER.filter(function (d) { return plain(d) === plain(dia); })[0];
      if (!diaOk) return;
      slots.push({ d: diaOk, s: (r[iS] || '').trim(), e: iE > -1 ? (r[iE] || '').trim() : '', c: kind + (nota ? ' (' + nota + ')' : ''), n: label });
    });
    if (!slots.length) return false;
    slots.sort(function (a, b) { return DAY_ORDER.indexOf(a.d) - DAY_ORDER.indexOf(b.d) || a.s.localeCompare(b.s); });
    SLOTS = slots; FULL = full;
    if (prices.Modelado) PRICES.Modelado = prices.Modelado;
    if (prices.Alfarería) PRICES.Alfarería = prices.Alfarería;
    return true;
  }
  function fetchText(url, ms) {
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, ms);
    return fetch(url, { cache: 'no-cache', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { clearTimeout(to); if (!r.ok) throw new Error(r.status); return r.text(); });
  }
  function loadSheet() {
    if (!window.fetch) return;
    var notify = function () { onData.forEach(function (fn) { fn(); }); };
    /* 1) horarios.csv (en el sitio): precios y turnos de respaldo. 2) hoja de cupos publicada: pisa los turnos. */
    var base = HORARIOS_URL ? fetchText(HORARIOS_URL, 5000).then(function (t) { if (applySheet(t)) notify(); }).catch(function () {}) : Promise.resolve();
    base.then(function () {
      if (!SHEET_CSV_URL) return;
      var pedirHoja = function () { return fetchText(SHEET_CSV_URL + '&t=' + Date.now(), 8000).then(function (t) { if (applySheet(t)) notify(); }).catch(function () { /* si falla, quedan los datos anteriores */ }); };
      pedirHoja();
      setInterval(pedirHoja, 300000); /* se vuelve a leer la hoja cada 5 minutos */
    });
  }  function planOf(x) { return /^Alfarería/.test(x.c) ? 'Alfarería' : 'Modelado'; }
  /* Turnos de modelado: el plan lo elige la persona (Modelado o Verano, que comparten horarios) */
  function planDe(x, sel) { if (/^Alfarería/.test(x.c)) return 'Alfarería'; return sel === 'Verano' ? 'Verano' : 'Modelado'; }
  function leyendaPlan(plan) { return plan === 'Verano' ? ' (2 clases) · <strong>vigente del 01/12/2026 al 28/02/2027</strong>' : ' (por mes)'; }

  /* ---------- Barra dinámica: mensajes rotativos con pausa ---------- */
  var msgEl = document.getElementById('infomsg');
  if (msgEl) {
    var list = [];
    var buildList = function () {
      list.length = 0;
      var last = SLOTS.filter(function (x) { return x.n === 'Último cupo'; });
      if (last.length) list.push({ t: 'Últimos cupos: ' + last.map(function (x) { return x.d.slice(0, 3) + ' ' + x.s + ' (' + x.c.split(' ')[0].toLowerCase() + ')'; }).join(', '), h: '/#inscripcion' });
      var free = SLOTS.filter(function (x) { return x.n === 'Disponible'; });
      if (free.length) list.push({ t: 'Con lugar: ' + free.map(function (x) { return x.d.slice(0, 3) + ' ' + x.s; }).join(', '), h: '/#inscripcion' });
      list.push({ t: 'Clase de prueba: modelado $28.000 o alfarería $40.000', h: '/servicios/clases-de-ceramica/clase-de-prueba/' });
      list.push({ t: 'Horneado de piezas para ceramistas en horno de 70 litros', h: '/servicios/horneado-ceramica/' });
    };
    buildList();
    var i = 0, timer = null;
    var reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    var movil = window.matchMedia('(max-width:819px)');
    var show = function (k) {
      var a = msgEl.querySelector('a'); if (!a) return; i = (k + list.length) % list.length;
      msgEl.style.opacity = 0;
      setTimeout(function () { a.textContent = list[i].t; a.setAttribute('href', list[i].h); msgEl.style.opacity = 1; }, 220);
    };
    var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    var start = function () { stop(); if (movil.matches || reduce) return; timer = setInterval(function () { show(i + 1); }, 5000); };
    /* Celular: todos los mensajes en una cinta que se desliza despacio (si la persona pidió menos movimiento, queda el primero fijo) */
    var armarCinta = function () {
      msgEl.classList.add('ticker'); msgEl.style.opacity = 1;
      if (reduce) { msgEl.classList.add('fijo'); msgEl.innerHTML = '<a href="' + list[0].h + '">' + escHtml(list[0].t) + '</a>'; return; }
      var items = list.map(function (m) { return '<a href="' + m.h + '">' + escHtml(m.t) + '</a>'; }).join('<span class="sep" aria-hidden="true">•</span>');
      var copia = items.replace(/<a /g, '<a tabindex="-1" ');
      msgEl.innerHTML = '<span class="ticker-track"><span class="ticker-set">' + items + '<span class="sep" aria-hidden="true">•</span></span>' +
        '<span class="ticker-set" aria-hidden="true">' + copia + '<span class="sep">•</span></span></span>';
      /* Medir después del pintado (evita un reflow forzado dentro de esta misma tarea) */
      requestAnimationFrame(function () {
        var track = msgEl.querySelector('.ticker-track'), set = msgEl.querySelector('.ticker-set');
        if (!track || !set) return;
        var ancho = set.getBoundingClientRect().width;
        if (ancho) track.style.animationDuration = Math.max(25, Math.round(ancho / 32)) + 's';   /* unos 32 px por segundo */
      });
    };
    var armarRotativa = function () {
      msgEl.classList.remove('ticker', 'fijo');
      msgEl.innerHTML = '<a href="' + list[i % list.length].h + '">' + escHtml(list[i % list.length].t) + '</a>';
    };
    var aplicar = function () { if (movil.matches) { stop(); armarCinta(); } else { armarRotativa(); start(); } };
    aplicar();
    onData.push(function () { buildList(); aplicar(); });
    if (movil.addEventListener) movil.addEventListener('change', aplicar);
    msgEl.addEventListener('mouseenter', stop);
    msgEl.addEventListener('mouseleave', start);
    msgEl.addEventListener('focusin', stop);
    msgEl.addEventListener('focusout', start);
  }
  /* ---------- Envío de una reserva (hero y mini formulario de horarios) ---------- */
  function sendReservation(x, v, src, modo) {
    var prueba = modo === 'prueba';
    var plan = planDe(x, v.plan), p = prueba ? PRICES_PRUEBA[plan] : PRICES[plan];
    var msg = '¡Hola Mariana! Quiero reservar un lugar en el taller:\n\n' +
      'Nombre: ' + v.nombre + '\n' +
      'Email: ' + v.email + '\n' +
      'WhatsApp: ' + v.whatsapp + '\n' +
      'Día: ' + x.d + '\n' +
      'Horario: ' + x.s + ' a ' + x.e + 'hs (' + x.c + ')\n' +
      (prueba ? 'Clase de prueba: ' + plan + ' (' + money(p) + ')' : 'Plan: Plan ' + plan + ' (' + money(p) + (plan === 'Verano' ? '2 clases, vigente del 01/12/2026 al 28/02/2027' : 'por mes') + ')\n' + 'Seña (50%): ' + money(p / 2));
    if (window.fbq) { try { window.fbq('track', 'Lead'); } catch (_) {} }
    if (window.gtag) { try { window.gtag('event', 'generate_lead', { method: src }); } catch (_) {} }
    if (LEADS_URL && !v.web && window.fetch) {
      try {
        fetch(LEADS_URL, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ nombre: v.nombre, email: v.email, whatsapp: v.whatsapp,
            dia: x.d, horario: x.s + ' a ' + x.e, clase: x.c, plan: prueba ? 'Clase de prueba' : 'Plan ' + plan, precio: p, sena: prueba ? null : p / 2, pagina: location.pathname, origen: src }) }).catch(function () {});
      } catch (_) {}
    }
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    var w = window.open(url, '_blank', 'noopener');
    if (!w) window.location.href = url;
  }
  /* ---------- Formulario de reserva ---------- */
  var form = document.getElementById('enroll');
  if (form) {
    var dia = form.elements.dia, hor = form.elements.horario;
    var err = document.getElementById('enroll-err'), box = document.getElementById('enroll-price');
    function buildDays() {
      var prev = dia.value, days = [];
      SLOTS.forEach(function (x) { if (days.indexOf(x.d) < 0) days.push(x.d); });
      dia.length = 1;
      days.forEach(function (d) { dia.add(new Option(d, d)); });
      if (days.indexOf(prev) > -1) dia.value = prev;
      fillHours();
    }
    buildDays(); onData.push(buildDays);
    var prueba = form.getAttribute('data-modo') === 'prueba';
    var planWrap = document.getElementById('f-plan-wrap'), planSel = form.elements.plan;
    function showPrice() {
      if (hor.value === '') { box.hidden = true; box.innerHTML = ''; if (planWrap) planWrap.hidden = true; return; }
      var x = SLOTS[+hor.value], plan = planDe(x, planSel ? planSel.value : ''), p = PRICES[plan], sena = p / 2;
      if (planWrap) planWrap.hidden = prueba || /^Alfarería/.test(x.c);
      if (prueba) {
        box.innerHTML = '<div class="main"><span><strong>Clase de prueba · ' + plan + '</strong></span><b>' + money(PRICES_PRUEBA[plan]) + '</b></div>' + 'Si seguís, lo que pagaste se descuenta del plan mensual.';
        box.hidden = false;
        return;
      }
      box.innerHTML = '<div class="main"><span><strong>Plan ' + plan + '</strong>' + leyendaPlan(plan) + '</span><b>' + money(p) + '</b></div>' +
        'Seña para reservar (50%): <strong>' + money(sena) + '</strong><br>El resto (' + money(sena) + ') se abona en la primera clase o antes del 06 del mes, lo que ocurra primero.';
      box.hidden = false;
    }
    function fillHours() {
      hor.length = 1;
      var list = SLOTS.filter(function (x) { return x.d === dia.value; });
      list.forEach(function (x) {
        hor.add(new Option(x.s + ' a ' + x.e + ' · ' + x.c + ' (' + x.n + ')', String(SLOTS.indexOf(x))));
      });
      hor.disabled = !list.length;
      hor.options[0].text = list.length ? 'Elegí un horario' : 'Elegí primero un día';
      showPrice();
    }
    dia.addEventListener('change', fillHours);
    hor.addEventListener('change', showPrice);
    if (planSel) planSel.addEventListener('change', showPrice);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      if (!form.checkValidity() || !f.horario.value) {
        err.classList.add('on');
        (form.querySelector(':invalid') || f.horario).focus();
        return;
      }
      err.classList.remove('on');
      sendReservation(SLOTS[+f.horario.value], { nombre: f.nombre.value.trim(), email: f.email.value.trim(), whatsapp: f.whatsapp.value.trim(), web: f.web.value, plan: f.plan ? f.plan.value : '' }, 'form_hero', prueba ? 'prueba' : '');
    });
  }

  /* ---------- Buscador del sitio ---------- */
  var INDEX = null, loading = false, lastQ = '';
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function loadIndex() {
    if (INDEX || loading) return; loading = true;
    fetch('/assets/search-index.json').then(function (r) { return r.json(); }).then(function (j) {
      INDEX = j.map(function (p) { return { p: p, t: norm(p.t), d: norm(p.d), h: norm(p.h), k: norm(p.k), u: norm(p.u) }; });
      var q = document.getElementById('search-q'); if (q && q.value) run(q.value);
    }).catch(function () { loading = false; });
  }
  function run(raw) {
    var out = document.getElementById('search-results'), st = document.getElementById('search-status'), sug = document.getElementById('search-suggest');
    var q = norm(raw).trim(); out.innerHTML = '';
    if (!q) { sug.hidden = false; st.textContent = ''; return; }
    sug.hidden = true;
    if (window.gtag && q.length > 2 && q !== lastQ) { lastQ = q; try { window.gtag('event', 'search', { search_term: q }); } catch (_) {} }
    if (!INDEX) { st.textContent = 'Buscando…'; return; }
    var toks = q.split(/\s+/).filter(function (t) { return t.length > 1; });
    var res = INDEX.map(function (it) {
      var sc = 0, all = true;
      toks.forEach(function (t) {
        var s = (it.t.indexOf(t) > -1 ? 6 : 0) + (it.k.indexOf(t) > -1 ? 8 : 0) + (it.h.indexOf(t) > -1 ? 2 : 0) + (it.d.indexOf(t) > -1 ? 1 : 0) + (it.u.indexOf(t) > -1 ? 1 : 0);
        if (!s) all = false; sc += s;
      });
      return { it: it, sc: all ? sc : 0 };
    }).filter(function (r) { return r.sc > 0; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 6);
    if (!res.length) {
      out.innerHTML = '<li class="none">No encontramos resultados para “' + raw.replace(/[<>&"]/g, '') + '”. Probá con otra palabra o <a href="https://wa.me/' + WA + '" target="_blank" rel="noopener noreferrer"><u>escribinos por WhatsApp</u></a>.</li>';
      st.textContent = 'Sin resultados'; return;
    }
    res.forEach(function (r) {
      var li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('strong'), d = document.createElement('span');
      a.href = r.it.p.u; s.textContent = r.it.p.t; d.textContent = r.it.p.d; a.appendChild(s); a.appendChild(d); li.appendChild(a); out.appendChild(li);
    });
    st.textContent = res.length + (res.length === 1 ? ' resultado' : ' resultados');
  }
  if (searchBtn && searchPanel) {
    searchBtn.addEventListener('click', function () { setSearch(searchPanel.hidden); });
    var sq = document.getElementById('search-q'), tm;
    /* El índice se carga al tocar el campo (la barra está siempre visible, no solo al abrir el panel) */
    sq.addEventListener('focus', loadIndex);
    sq.addEventListener('input', function () { loadIndex(); clearTimeout(tm); tm = setTimeout(function () { run(sq.value); }, 120); });
    /* Enter: muestra los resultados y abre el primero */
    document.getElementById('search-form').addEventListener('submit', function (e) {
      e.preventDefault(); loadIndex(); run(sq.value);
      var a = document.querySelector('#search-results a'); if (a) window.location.href = a.href;
    });
    document.getElementById('search-suggest').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-q]'); if (!b) return; sq.value = b.getAttribute('data-q'); run(sq.value); sq.focus();
    });
    searchPanel.addEventListener('click', function (e) { if (e.target.closest('#search-results a')) setSearch(false); });
  }

  loadSheet();

  /* ---------- WebMCP: herramientas de solo lectura para agentes (solo si el navegador las soporta) ---------- */
  if (document.modelContext && typeof document.modelContext.registerTool === 'function') {
    try {
      var WM_DATOS = {
        contacto: {
          nombre: 'Artesana del Barro',
          titular: 'Mariana Virginia Parra Corrales',
          direccion: 'Otamendi 79, Caballito, límite con Almagro, C1405BQA Cdad. Autónoma de Buenos Aires, Argentina',
          whatsapp: '+54 9 11 5620-6435',
          email: 'artesanadelbarro@gmail.com',
          horarios: 'Lunes a viernes de 9:00 a 20:30; sábados hasta las 17:00; domingos cerrado'
        },
        planes: [
          { nombre: 'Plan Modelado', precio_mensual: '$82.000' },
          { nombre: 'Plan Alfarería', precio_mensual: '$93.500' },
          { nombre: 'Plan Verano', precio: '$50.000' }
        ],
        clase_de_prueba: {
          duracion: '2 horas',
          modelado: '$28.000',
          alfareria: '$40.000',
          materiales: 'Incluidos (materiales y herramientas). Las horneadas y el esmaltado tienen costo extra.'
        }
      };
      var WM_TOOLS = [
        { name: 'obtener_contacto', description: 'Devuelve el nombre, la dirección, el WhatsApp, el email y los horarios de Artesana del Barro, taller de cerámica en Caballito, CABA.', fn: function () { return WM_DATOS.contacto; } },
        { name: 'obtener_planes', description: 'Devuelve los planes de clases de cerámica y sus precios.', fn: function () { return WM_DATOS.planes; } },
        { name: 'obtener_clase_de_prueba', description: 'Devuelve la duración y los precios de la clase de prueba de modelado y de alfarería.', fn: function () { return WM_DATOS.clase_de_prueba; } }
      ];
      WM_TOOLS.forEach(function (t) {
        document.modelContext.registerTool({
          name: t.name,
          description: t.description,
          annotations: { readOnlyHint: true },
          execute: async function () { return t.fn(); }
        });
      });
    } catch (_) {}
  }

  /* ---------- Reseñas de Google (reputationhub) cargadas al acercarse ---------- */
  var rev = document.getElementById('reviews-widget');
  function loadReviews() {
    if (document.getElementById('rh-js')) return;
    var f = rev && rev.querySelector('iframe[data-src]');
    if (f) { f.src = f.getAttribute('data-src'); f.removeAttribute('data-src'); }
    var s = document.createElement('script');
    s.id = 'rh-js'; s.src = 'https://reputationhub.site/reputation/assets/review-widget.js'; s.async = true;
    document.head.appendChild(s);
  }
  if (rev) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { loadReviews(); io.disconnect(); }
      }, { rootMargin: '500px' });
      io.observe(rev);
    } else { loadReviews(); }
  }

  /* ---------- Google Analytics 4: solo tras la primera interacción (sin temporizador) ---------- */
  ckGA = loadGA;
  var gaDone = false;
  function loadGA() {
    if (gaDone || !cookiesOK()) return; gaDone = true;
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=G-9HD0M84T4R';
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', 'G-9HD0M84T4R');
  }
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, loadGA, { once: true, passive: true });
  });

  /* ---------- Planes y horarios: precios [data-price] / [data-sena] y grilla #horarios-grid ---------- */
  var slotGrid = document.getElementById('horarios-grid');
  var priceNodes = document.querySelectorAll('[data-price],[data-sena]');
  function escHtml(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function paintPrices() {
    Array.prototype.forEach.call(priceNodes, function (el) {
      var k = el.getAttribute('data-price'), h = el.getAttribute('data-sena');
      if (k && PRICES[k]) el.textContent = money(PRICES[k]).slice(1);
      else if (h && PRICES[h]) el.textContent = money(PRICES[h] / 2).slice(1);
    });
  }
  var shown = [];
  function paintSlots() {
    if (!slotGrid || !SLOTS.length) return;
    var list = SLOTS.concat(FULL).map(function (x, n) { return { x: x, n: n }; }).sort(function (a, b) {
      return DAY_ORDER.indexOf(a.x.d) - DAY_ORDER.indexOf(b.x.d) || a.x.s.localeCompare(b.x.s) || a.n - b.n;
    }).map(function (o) { return o.x; });
    var html = '', day = '';
    shown = list;
    list.forEach(function (x) {
      if (x.d !== day) { day = x.d; html += '<h3 class="slot-day">' + escHtml(day) + '</h3>'; }
      var cls = x.n === 'Sin cupos' ? ' full' : x.n === 'Último cupo' ? ' last' : x.n === 'Pocos cupos' ? ' few' : '';
      var when = x.s + (x.e ? ' a ' + x.e : '');
      html += '<div class="slot' + cls + '"><span><strong>' + escHtml(when) + '</strong> · ' + escHtml(x.c) + '</span>' +
        '<span class="st">' + escHtml(x.n) + '</span>' +
        (x.n === 'Sin cupos' ? '<a class="btn line" href="https://docs.google.com/forms/d/e/1FAIpQLSc_2N-3LJi2xo3if-7LSAW6xaHB7lzH3qI6YMIpVi8gb1RDbw/viewform" target="_blank" rel="noopener noreferrer">Lista de espera</a>' : '<button type="button" class="btn line" data-book="' + shown.indexOf(x) + '" aria-label="Reservar ' + escHtml(day + ' ' + when + ', ' + x.c) + '">Reservar</button>') + '</div>';
    });
    slotGrid.innerHTML = html;
  }

  /* ---------- Mini formulario de reserva desde la grilla de horarios ---------- */
  var bookDlg = null, bookSlot = null;
  function buildBook() {
    bookDlg = document.createElement('dialog');
    bookDlg.className = 'book';
    bookDlg.setAttribute('aria-labelledby', 'book-t');
    bookDlg.innerHTML =
      '<div class="enroll book-card">' +
      '<button type="button" class="book-x" aria-label="Cerrar">×</button>' +
      '<h2 id="book-t">Reservá este turno</h2>' +
      '<p class="book-slot" id="book-slot"></p>' +
      '<div class="price-box" id="book-price" aria-live="polite"></div>' +
      '<form id="book-form" novalidate>' +
      '<div class="field" id="b-plan-wrap"><label for="b-plan">Plan</label><select id="b-plan" name="plan"><option value="Modelado">Plan Modelado · $82.000 por mes</option><option value="Verano">Plan Verano · $50.000</option></select></div>' +
      '<div class="field"><label for="b-nombre">Nombre y apellido</label><input id="b-nombre" name="nombre" type="text" autocomplete="name" required></div>' +
      '<div class="field"><label for="b-email">Email</label><input id="b-email" name="email" type="email" autocomplete="email" inputmode="email" required></div>' +
      '<div class="field"><label for="b-wa">WhatsApp</label><input id="b-wa" name="whatsapp" type="tel" autocomplete="tel" inputmode="tel" placeholder="+54 9 11 …" required></div>' +
      '<div class="hp" aria-hidden="true"><label>No completar <input name="web" tabindex="-1" autocomplete="off"></label></div>' +
      '<p class="err" id="book-err" role="alert">Completá todos los datos para reservar.</p>' +
      '<button class="btn send block" type="submit">Reservar por WhatsApp</button>' +
      '<p class="fine">Se abre WhatsApp con tus datos y este turno ya elegido, para que Mariana te confirme el lugar.</p>' +
      '</form></div>';
    document.body.appendChild(bookDlg);
    bookDlg.querySelector('.book-x').addEventListener('click', function () { bookDlg.close(); });
    bookDlg.querySelector('#b-plan').addEventListener('change', refreshBook);
    bookDlg.addEventListener('click', function (e) { if (e.target === bookDlg) bookDlg.close(); });
    bookDlg.querySelector('#book-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var fm = e.target, f = fm.elements, er = bookDlg.querySelector('#book-err');
      if (!fm.checkValidity()) { er.classList.add('on'); (fm.querySelector(':invalid') || f.nombre).focus(); return; }
      er.classList.remove('on');
      sendReservation(bookSlot, { nombre: f.nombre.value.trim(), email: f.email.value.trim(), whatsapp: f.whatsapp.value.trim(), web: f.web.value, plan: f.plan.value }, 'form_horarios');
      bookDlg.close();
    });
  }
  function refreshBook() {
    var x = bookSlot, plan = planDe(x, bookDlg.querySelector('#b-plan').value), p = PRICES[plan];
    bookDlg.querySelector('#book-price').innerHTML = '<div class="main"><span><strong>Plan ' + plan + '</strong>' + leyendaPlan(plan) + '</span><b>' + money(p) + '</b></div>' +
      'Seña para reservar (50%): <strong>' + money(p / 2) + '</strong><br>El resto (' + money(p / 2) + ') se abona en la primera clase o antes del 06 del mes, lo que ocurra primero.';
  }
  function openBook(x) {
    if (!window.HTMLDialogElement) { window.location.href = '/#inscripcion'; return; }
    if (!bookDlg) buildBook();
    bookSlot = x;
    bookDlg.querySelector('#book-slot').innerHTML = '<strong>' + escHtml(x.d) + '</strong> · ' + escHtml(x.s + ' a ' + x.e) + ' · ' + escHtml(x.c);
    bookDlg.querySelector('#b-plan-wrap').hidden = /^Alfarería/.test(x.c);
    bookDlg.querySelector('#b-plan').value = 'Modelado';
    refreshBook();
    bookDlg.querySelector('#book-err').classList.remove('on');
    bookDlg.showModal();
    bookDlg.querySelector('#b-nombre').focus();
  }
  if (slotGrid) {
    slotGrid.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-book]') : null;
      if (btn && shown[+btn.getAttribute('data-book')]) openBook(shown[+btn.getAttribute('data-book')]);
    });
  }
  /* ---------- Barra dinámica de cupos: se arma con los horarios de la hoja en todas las páginas ---------- */
  function paintTicker() {
    var track = document.querySelector('.bh-ticker-track');
    if (!track || !SLOTS || !SLOTS.length) return;
    var grupos = [['Disponible', 'HAY CUPOS', 'bh-ok'], ['Pocos cupos', 'POCOS CUPOS', 'bh-low'], ['Último cupo', 'ÚLTIMO CUPO', 'bh-last']];
    var partes = [];
    grupos.forEach(function (g) {
      var items = SLOTS.filter(function (x) { return x.n === g[0]; });
      if (!items.length) return;
      var txt = items.map(function (x) { return escHtml(x.d.slice(0, 3) + ' ' + x.s + ' (' + x.c.split(' ')[0].toLowerCase() + ')'); }).join('&nbsp;&nbsp;/&nbsp;&nbsp;');
      partes.push('<span class="bh-tick-set"><span class="bh-dot ' + g[2] + '"></span><b>' + g[1] + ':</b>&nbsp;' + txt + '&nbsp;&nbsp;&nbsp;&nbsp;</span>');
    });
    if (!partes.length) return;
    var set = partes.join('');
    track.innerHTML = set + set + set + set;
  }
  paintTicker(); onData.push(paintTicker);
  if (slotGrid || priceNodes.length) {
    paintPrices(); paintSlots();
    onData.push(paintPrices, paintSlots);
  }
})();

/* ---------- Formularios de WhatsApp genéricos (regalos, horneado): data-wa-form + data-wa-title ---------- */
(function () {
  document.querySelectorAll('form[data-wa-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var lines = [form.getAttribute('data-wa-title') || 'Hola! Quiero hacer una consulta:', ''];
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.name === 'web' || el.type === 'submit') return;
        var v = (el.value || '').trim();
        if (!v) return;
        var lab = el.id ? form.querySelector('label[for="' + el.id + '"]') : null;
        lines.push((lab ? lab.textContent.trim() : el.name) + ': ' + v);
      });
      window.open('https://wa.me/5491156206435?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener,noreferrer');
    });
  });
})();
/* Móvil: descripciones de tarjetas con botón "Ver más" (en escritorio no se usa) */
(function () {
  function setup() {
    document.querySelectorAll('.feature-card .feature-desc, .bh-track .blog-card p').forEach(function (p) {
      if (p.getAttribute('data-vm')) return;
      p.setAttribute('data-vm', '1');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'bh-more-btn';
      b.textContent = 'Ver más';
      b.addEventListener('click', function () {
        var open = p.classList.toggle('is-open');
        b.textContent = open ? 'Ver menos' : 'Ver más';
      });
      p.insertAdjacentElement('afterend', b);
    });
  }
  setup();
  if (window.MutationObserver) new MutationObserver(setup).observe(document.body, { childList: true, subtree: true });
})();