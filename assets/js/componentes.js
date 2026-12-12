// Str3Dlok · componentes del texto (los que se insertan desde el gestor, ver admin/componentes/)
// Les da interacción en la web. El gestor también carga este archivo para que su vista previa funcione igual.
// Sin JavaScript cada componente se sigue viendo (imágenes una tras otra, notas en lista…).
(function () {
  var reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tipos = {};

  function iniciar(raiz, opciones) {
    opciones = opciones || {};
    raiz = raiz || document;
    raiz.querySelectorAll('figure[data-cmp]').forEach(function (f) {
      if (!tipos[f.dataset.cmp] || f.hasAttribute('data-cmp-listo')) return;
      f.setAttribute('data-cmp-listo', '');
      tipos[f.dataset.cmp](f, opciones);
    });
    if (!opciones.gestor) ampliar(raiz);
  }

  function crear(doc, etiqueta, clase, texto) {
    var el = doc.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto != null) el.textContent = texto;
    return el;
  }
  function boton(doc, clase, texto, etiqueta) {
    var b = crear(doc, 'button', clase, texto);
    b.type = 'button';
    if (etiqueta) b.setAttribute('aria-label', etiqueta);
    return b;
  }
  var lim = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ===================== Comparar: línea (horizontal, vertical, en ángulo) o fundido =====================
     La imagen B va encima de la A y se recorta por una línea. La línea se mueve con la posición del ratón
     (o del dedo); si nadie la toca, a los 2 s empieza a ir y venir despacio (salvo "reducir movimiento"). */
  tipos.comparar = function (f, op) {
    var caja = f.querySelector('.cmp-comparar'), imgs = caja && caja.querySelectorAll('img');
    if (!imgs || imgs.length < 2) return;
    var doc = f.ownerDocument, A = imgs[0], B = imgs[1];
    var anguloEditor = f.dataset.modo === 'angulo' ? lim(+f.dataset.angulo || 0, -89, 89) : 45;
    var modo = f.dataset.modo || 'horizontal';
    var p = lim((f.dataset.posicion === undefined ? 50 : +f.dataset.posicion) / 100, 0, 1), objetivo = p;
    var auto = f.dataset.auto !== 'no' && !reducir;
    var encima = false, teclado = false, ultimoToque = performance.now(), fase = null, visible = true, pidiendo = false;
    var W = 1, H = 1, n = [1, 0], dmin = 0, dmax = 1;

    // Capas que añade el JavaScript: línea con tirador, etiquetas, barra del fundido
    var svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'cmp-linea');
    svg.setAttribute('aria-hidden', 'true');
    var linea = doc.createElementNS('http://www.w3.org/2000/svg', 'line');
    svg.appendChild(linea);
    var tirador = crear(doc, 'span', 'cmp-tirador');
    tirador.setAttribute('aria-hidden', 'true');
    var etA = crear(doc, 'span', 'cmp-etiqueta', A.dataset.etiqueta || ''), etB = crear(doc, 'span', 'cmp-etiqueta', B.dataset.etiqueta || '');
    var barra = crear(doc, 'span', 'cmp-barra');
    caja.append(svg, tirador, etA, etB, barra);
    if (!A.dataset.etiqueta) etA.hidden = true;
    if (!B.dataset.etiqueta) etB.hidden = true;

    caja.tabIndex = 0;
    caja.setAttribute('role', 'slider');
    caja.setAttribute('aria-label', 'Comparar ' + (A.alt || 'A') + ' y ' + (B.alt || 'B'));
    caja.setAttribute('aria-valuemin', '0');
    caja.setAttribute('aria-valuemax', '100');

    // Menú de cortes (cerrado por defecto): botón discreto en la esquina
    var ajustes = boton(doc, 'cmp-ajustes', '', 'Cambiar el tipo de comparación');
    ajustes.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>';
    ajustes.setAttribute('aria-expanded', 'false');
    var menu = crear(doc, 'div', 'cmp-menu');
    menu.hidden = true;
    menu.setAttribute('role', 'group');
    menu.setAttribute('aria-label', 'Tipo de comparación');
    var opciones = [['horizontal', 'Izquierda | derecha'], ['vertical', 'Arriba | abajo'], ['angulo', 'En ángulo ' + anguloEditor + '°'], ['fundido', 'Fundido']];
    var botonesModo = opciones.map(function (o) {
      var b = boton(doc, '', o[1]);
      b.dataset.modo = o[0];
      b.addEventListener('click', function () { ponerModo(o[0]); abrirMenu(false); });
      menu.appendChild(b);
      return b;
    });
    f.append(ajustes, menu);
    function abrirMenu(si) {
      menu.hidden = !si;
      ajustes.setAttribute('aria-expanded', String(si));
      if (si) (menu.querySelector('[aria-pressed="true"]') || menu.firstChild).focus();
    }
    ajustes.addEventListener('click', function () { abrirMenu(menu.hidden); });
    doc.addEventListener('pointerdown', function (e) { if (!menu.hidden && !f.contains(e.target)) abrirMenu(false); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { abrirMenu(false); ajustes.focus(); } });

    function ponerModo(m) {
      modo = m;
      f.dataset.modoActual = m;
      botonesModo.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.modo === m)); });
      var ang = m === 'vertical' ? 90 : m === 'angulo' ? anguloEditor : 0;
      var r = ang * Math.PI / 180;
      n = [Math.cos(r), Math.sin(r)];
      medir();
    }

    function medir() {
      W = caja.clientWidth || 1; H = caja.clientHeight || 1;
      var d = [0, n[0] * W, n[1] * H, n[0] * W + n[1] * H];
      dmin = Math.min.apply(null, d); dmax = Math.max.apply(null, d);
      // Etiquetas: la A en la esquina del lado A, la B en la del lado B (en empate, arriba)
      var esq = [[0, 0], [W, 0], [0, H], [W, H]].map(function (c) { return { c: c, d: n[0] * c[0] + n[1] * c[1] + c[1] * 1e-6 }; });
      esq.sort(function (a, b) { return a.d - b.d; });
      colocarEtiqueta(etA, modo === 'fundido' ? [0, 0] : esq[0].c);
      colocarEtiqueta(etB, modo === 'fundido' ? [W, H] : esq[3].c); // arriba a la derecha está el botón del menú
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      pintar();
    }
    function colocarEtiqueta(el, c) {
      el.style.left = c[0] ? 'auto' : '10px'; el.style.right = c[0] ? '10px' : 'auto';
      el.style.top = c[1] ? 'auto' : '10px'; el.style.bottom = c[1] ? '10px' : 'auto';
    }

    function pintar() {
      caja.setAttribute('aria-valuenow', String(Math.round(p * 100)));
      if (modo === 'fundido') {
        B.style.clipPath = 'none';
        B.style.opacity = p.toFixed(3);
        barra.style.width = (p * 100).toFixed(2) + '%';
        return;
      }
      B.style.opacity = '';
      // Recorte de B: el rectángulo por el lado positivo de la línea n·x = d (Sutherland–Hodgman con un solo plano)
      var d = dmin + p * (dmax - dmin), pts = [[0, 0], [W, 0], [W, H], [0, H]], poli = [], corte = [];
      for (var i = 0; i < 4; i++) {
        var a = pts[i], b = pts[(i + 1) % 4];
        var da = n[0] * a[0] + n[1] * a[1] - d, db = n[0] * b[0] + n[1] * b[1] - d;
        if (da >= 0) poli.push(a);
        if ((da >= 0) !== (db >= 0)) {
          var t = da / (da - db), q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
          poli.push(q); corte.push(q);
        }
      }
      B.style.clipPath = poli.length
        ? 'polygon(' + poli.map(function (q) { return q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px'; }).join(',') + ')'
        : 'polygon(0 0,0 0,0 0)';
      if (corte.length === 2) {
        linea.setAttribute('x1', corte[0][0]); linea.setAttribute('y1', corte[0][1]);
        linea.setAttribute('x2', corte[1][0]); linea.setAttribute('y2', corte[1][1]);
        var mx = (corte[0][0] + corte[1][0]) / 2, my = (corte[0][1] + corte[1][1]) / 2;
        tirador.style.transform = 'translate(' + mx.toFixed(1) + 'px,' + my.toFixed(1) + 'px) translate(-50%,-50%) rotate(' + Math.atan2(n[1], n[0]) + 'rad)';
        svg.style.opacity = tirador.style.opacity = '';
      } else {
        svg.style.opacity = tirador.style.opacity = '0';
      }
    }

    // Posición del puntero → p: proyección sobre la dirección de la línea (en el fundido, de izquierda a derecha)
    function desdePuntero(e) {
      var r = caja.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      objetivo = modo === 'fundido' ? lim(x / r.width, 0, 1) : lim((n[0] * x + n[1] * y - dmin) / (dmax - dmin), 0, 1);
      ultimoToque = performance.now(); fase = null; pedir();
    }
    caja.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') encima = true; });
    caja.addEventListener('pointerleave', function () { encima = false; ultimoToque = performance.now(); pedir(); });
    caja.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons) desdePuntero(e); });
    caja.addEventListener('pointerdown', desdePuntero);
    caja.addEventListener('keydown', function (e) {
      var pasos = { ArrowLeft: -.05, ArrowDown: -.05, ArrowRight: .05, ArrowUp: .05, Home: -1, End: 1 };
      if (!(e.key in pasos)) return;
      e.preventDefault();
      teclado = true; fase = null;
      objetivo = lim(objetivo + pasos[e.key], 0, 1); pedir();
    });
    caja.addEventListener('blur', function () { teclado = false; ultimoToque = performance.now(); pedir(); });

    // Bucle: suaviza el movimiento y, en reposo, hace el vaivén automático (periodo de 9 s)
    var antes = 0;
    function paso(t) {
      pidiendo = false;
      var dt = antes ? Math.min(t - antes, 50) : 16; antes = t;
      var enReposo = auto && !encima && !teclado && visible && t - ultimoToque > 2000;
      if (enReposo) {
        if (fase === null) fase = Math.asin(lim((objetivo - .5) / .38, -1, 1));
        fase += dt * 2 * Math.PI / 9000;
        objetivo = .5 + .38 * Math.sin(fase);
      }
      var antesP = p;
      p += (objetivo - p) * (enReposo ? 1 : 1 - Math.pow(.75, dt / 16));
      if (Math.abs(objetivo - p) < .0005) p = objetivo;
      if (p !== antesP) pintar();
      if (enReposo || p !== objetivo || (auto && visible && !encima && !teclado)) pedir();
      else antes = 0;
    }
    function pedir() { if (!pidiendo) { pidiendo = true; requestAnimationFrame(paso); } }

    if (!op.gestor && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) { ultimoToque = performance.now(); pedir(); } }).observe(caja);
    }
    if ('ResizeObserver' in window) new ResizeObserver(medir).observe(caja);
    [A, B].forEach(function (img) { if (!img.complete) img.addEventListener('load', medir); });
    ponerModo(modo);
    pedir();
  };

  /* ===================== Versiones: botones encima de la imagen para cambiar de versión ===================== */
  tipos.versiones = function (f) {
    var caja = f.querySelector('.cmp-versiones'), imgs = caja && [].slice.call(caja.querySelectorAll('img'));
    if (!imgs || imgs.length < 2) return;
    var doc = f.ownerDocument, actual = 0;
    var barra = crear(doc, 'div', 'cmp-pestanas mono');
    barra.setAttribute('role', 'group');
    barra.setAttribute('aria-label', 'Versiones');
    var botones = imgs.map(function (img, i) {
      var b = boton(doc, '', img.dataset.nombre || 'Versión ' + (i + 1));
      b.addEventListener('click', function () { mostrar(i); });
      barra.appendChild(b);
      return b;
    });
    barra.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      mostrar((actual + d + imgs.length) % imgs.length);
      botones[actual].focus();
    });
    f.insertBefore(barra, caja);
    function mostrar(i) {
      actual = i;
      imgs.forEach(function (img, k) { img.classList.toggle('on', k === i); img.setAttribute('aria-hidden', String(k !== i)); img.tabIndex = k === i ? 0 : -1; });
      botones.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
    }
    mostrar(0);
  };

  /* ===================== Galería: carrusel con flechas, puntos y contador =====================
     El desplazamiento es CSS (scroll-snap): sin JavaScript se sigue pudiendo deslizar. */
  tipos.galeria = function (f) {
    var pista = f.querySelector('.cmp-galeria'), diapos = pista && pista.children;
    if (!diapos || diapos.length < 2) return;
    var doc = f.ownerDocument, total = diapos.length, actual = 0;
    var marco = crear(doc, 'div', 'cmp-galeria-marco');
    pista.parentNode.insertBefore(marco, pista);
    marco.appendChild(pista);
    var ant = boton(doc, 'cmp-flecha cmp-ant cut', '‹', 'Imagen anterior');
    var sig = boton(doc, 'cmp-flecha cmp-sig cut', '›', 'Imagen siguiente');
    var pie = crear(doc, 'div', 'cmp-galeria-nav mono');
    var puntos = crear(doc, 'div', 'cmp-puntos');
    var contador = crear(doc, 'span', 'cmp-contador');
    var listaPuntos = [].map.call(diapos, function (d, i) {
      var b = boton(doc, '', '', 'Imagen ' + (i + 1) + ' de ' + total);
      b.addEventListener('click', function () { ir(i); });
      puntos.appendChild(b);
      return b;
    });
    pie.append(puntos, contador);
    marco.append(ant, sig);
    marco.parentNode.insertBefore(pie, marco.nextSibling);
    pista.tabIndex = 0;
    pista.setAttribute('aria-label', 'Galería de ' + total + ' imágenes');

    function ir(i) {
      i = lim(i, 0, total - 1);
      pista.scrollTo({ left: i * pista.clientWidth, behavior: reducir ? 'auto' : 'smooth' });
      marcar(i);
    }
    function marcar(i) {
      actual = i;
      contador.textContent = (i + 1) + ' / ' + total;
      listaPuntos.forEach(function (b, k) { b.setAttribute('aria-current', String(k === i)); });
      ant.disabled = i === 0; sig.disabled = i === total - 1;
    }
    ant.addEventListener('click', function () { ir(actual - 1); });
    sig.addEventListener('click', function () { ir(actual + 1); });
    pista.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); ir(actual + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ir(actual - 1); }
    });
    var espera;
    pista.addEventListener('scroll', function () {
      clearTimeout(espera);
      espera = setTimeout(function () { marcar(Math.round(pista.scrollLeft / (pista.clientWidth || 1))); }, 60);
    }, { passive: true });
    marcar(0);
  };

  /* ===================== Anotaciones: puntos que abren su nota =====================
     Sin JavaScript los puntos se ven y las notas van en lista debajo. En el gestor, al pasar el ratón
     por la imagen se muestran las coordenadas en % para colocar los puntos. */
  tipos.anotaciones = function (f, op) {
    var caja = f.querySelector('.cmp-anotaciones'), notas = f.querySelectorAll('.cmp-notas > li');
    if (!caja) return;
    var doc = f.ownerDocument, abierta = null;
    var burbuja = crear(doc, 'div', 'cmp-burbuja');
    burbuja.hidden = true;
    burbuja.setAttribute('role', 'status');
    caja.appendChild(burbuja);
    caja.querySelectorAll('.cmp-punto').forEach(function (s, i) {
      var li = notas[i];
      if (!li) return;
      var b = boton(doc, 'cmp-punto', s.textContent, 'Nota ' + s.textContent + ': ' + (li.querySelector('b') || li).textContent);
      b.setAttribute('style', s.getAttribute('style'));
      b.setAttribute('aria-expanded', 'false');
      s.replaceWith(b);
      b.addEventListener('click', function (e) { e.stopPropagation(); abrir(abierta === b ? null : b, li); });
    });
    function abrir(b, li) {
      if (abierta) abierta.setAttribute('aria-expanded', 'false');
      abierta = b;
      burbuja.hidden = !b;
      if (!b) return;
      b.setAttribute('aria-expanded', 'true');
      burbuja.innerHTML = li.innerHTML;
      var x = parseFloat(b.style.left), y = parseFloat(b.style.top);
      burbuja.style.left = x + '%'; burbuja.style.top = y + '%';
      burbuja.classList.toggle('izq', x > 60);
      burbuja.classList.toggle('arriba', y > 65);
    }
    doc.addEventListener('click', function (e) { if (abierta && !burbuja.contains(e.target)) abrir(null); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Escape' && abierta) { var b = abierta; abrir(null); b.focus(); } });

    if (op.gestor) {
      var coords = crear(doc, 'span', 'cmp-coords mono');
      coords.hidden = true;
      caja.appendChild(coords);
      caja.addEventListener('pointermove', function (e) {
        var r = caja.getBoundingClientRect();
        coords.hidden = false;
        coords.textContent = 'x ' + ((e.clientX - r.left) / r.width * 100).toFixed(1) + ' · y ' + ((e.clientY - r.top) / r.height * 100).toFixed(1);
      });
      caja.addEventListener('pointerleave', function () { coords.hidden = true; });
    }
  };

  /* ===================== Ampliar: cualquier imagen del texto se abre a pantalla completa =====================
     En galerías, rejillas y versiones se puede pasar de una imagen a otra. No se aplica al comparador
     ni a las anotaciones (ahí el clic ya hace otra cosa). */
  var visor;
  function ampliar(raiz) {
    var doc = raiz.ownerDocument || raiz;
    raiz.querySelectorAll('.post-body img').forEach(function (img) {
      if (img.hasAttribute('data-ampliable') || img.closest('[data-cmp="comparar"],[data-cmp="anotaciones"],a')) return;
      img.setAttribute('data-ampliable', '');
      if (!img.hasAttribute('tabindex')) img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'Ampliar' + (img.alt ? ': ' + img.alt : ' imagen'));
      var abrirla = function () {
        var grupo = img.closest('figure[data-cmp]');
        var lista = grupo ? [].slice.call(grupo.querySelectorAll('img[data-ampliable]')) : [img];
        abrirVisor(doc, lista, lista.indexOf(img));
      };
      img.addEventListener('click', abrirla);
      img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirla(); } });
    });
  }
  function abrirVisor(doc, lista, i) {
    if (!visor) {
      visor = crear(doc, 'dialog', 'cmp-visor');
      visor.setAttribute('aria-label', 'Imagen ampliada');
      visor.innerHTML = '<img alt=""><p class="cmp-visor-pie mono"></p>';
      var cerrar = boton(doc, 'cmp-visor-cerrar cut', '×', 'Cerrar');
      visor.ant = boton(doc, 'cmp-flecha cmp-ant cut', '‹', 'Imagen anterior');
      visor.sig = boton(doc, 'cmp-flecha cmp-sig cut', '›', 'Imagen siguiente');
      visor.append(cerrar, visor.ant, visor.sig);
      doc.body.appendChild(visor);
      cerrar.addEventListener('click', function () { visor.close(); });
      visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
      visor.ant.addEventListener('click', function () { visor.ir(visor.i - 1); });
      visor.sig.addEventListener('click', function () { visor.ir(visor.i + 1); });
      visor.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') visor.ir(visor.i - 1);
        if (e.key === 'ArrowRight') visor.ir(visor.i + 1);
      });
      visor.ir = function (k) {
        if (k < 0 || k >= visor.lista.length) return;
        visor.i = k;
        var src = visor.lista[k];
        var im = visor.querySelector('img');
        im.src = src.currentSrc || src.src; im.alt = src.alt;
        visor.querySelector('p').textContent = (src.alt || '') + (visor.lista.length > 1 ? '  ·  ' + (k + 1) + ' / ' + visor.lista.length : '');
        visor.ant.hidden = visor.sig.hidden = visor.lista.length < 2;
        visor.ant.disabled = k === 0; visor.sig.disabled = k === visor.lista.length - 1;
      };
    }
    visor.lista = lista;
    visor.ir(Math.max(0, i));
    visor.showModal();
  }

  window.Componentes = { iniciar: iniciar };
  // En la web: arrancar con la página. En el gestor no hay .post-body en el documento principal: no hace nada.
  if (document.querySelector('.post-body')) iniciar(document);
})();
