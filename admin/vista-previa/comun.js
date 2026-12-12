/*
  Vista previa del gestor: piezas comunes a todas las plantillas.

  Cómo funciona (ver README → «Vista previa del gestor»):
  - La vista previa es un iframe aparte, sin los estilos de la web. Aquí se le cargan
    assets/css/style.css (la misma hoja de la web) y vista-previa.css (ajustes solo para el gestor).
  - Cada archivo de esta carpeta registra una plantilla que copia el HTML de un layout o página
    de Jekyll con LAS MISMAS CLASES. El aspecto lo pone siempre style.css: si cambia el diseño,
    la vista previa cambia sola; si cambia la estructura de un layout, hay que tocar su plantilla.
  - Las plantillas usan HTM (`html` es global, lo trae Sveltia): sin compilación, JS tal cual.
  - data-key-path="campo" une el elemento con su campo: al pulsarlo se abre en el editor.

  Las rutas se resuelven desde /admin/, así que "../assets/…" vale tanto en la raíz como en una
  copia que vive en una subcarpeta (usuario.github.io/str3dlok.github.io/admin/).
*/
(function () {
  const BASE = new URL('../', location.href); // raíz de la web, con subcarpeta si la hay

  CMS.registerPreviewStyle(new URL('assets/css/style.css', BASE).href);
  CMS.registerPreviewStyle(new URL('vista-previa/vista-previa.css', location.href).href);

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const VP = {
    /** Atributos que enlazan un elemento con su campo del editor: <h1 ...${VP.campo('title')}> */
    campo: (ruta) => ({ 'data-key-path': ruta, tabIndex: 0 }),

    /** Lo mismo que _includes/md-linea.html: **negrita**, *cursiva*, [enlace](#x) y saltos de línea. */
    mdLinea(texto) {
      const h = esc(texto)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/\[(.+?)\]\((.+?)\)/g, '<a class="inline">$1</a>') // sin href: en la vista previa no se navega
        .replace(/\n/g, '<br>');
      return { dangerouslySetInnerHTML: { __html: h } };
    },

    /** "2026-11-21 12:00:00 +0100" (o un Date) → "21/11/2026", como el filtro date de Liquid */
    fecha(v) {
      if (!v) return '';
      const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (m) return `${m[3]}/${m[2]}/${m[1]}`;
      const d = new Date(v);
      return isNaN(d) ? '' : d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
    },

    /** 1 → "01", como `prepend: '0' | slice: -2, 2` en Liquid */
    dosCifras: (n) => String(n).padStart(2, '0').slice(-2),

    /** Imagen: la recién subida (blob:) si la hay; si no, la ruta pública dentro de la web */
    imagen(getAsset, ruta) {
      if (!ruta) return '';
      const a = getAsset && getAsset(ruta);
      if (a && a.url) return a.url;
      return /^(https?:|blob:|data:)/.test(ruta) ? ruta : new URL(ruta.replace(/^\//, ''), BASE).href;
    },

    /** Misma regla que _layouts/post.html: vale el ID, «nombre-ID» o el enlace entero */
    sketchfabId(v) {
      return String(v || '').trim().split('?')[0].split('#')[0].replace('/embed', '').split('/').pop().split('-').pop();
    },

    /** Immutable → objeto normal (las plantillas trabajan con datos planos) */
    datos: (entry) => (entry.get('data') ? entry.get('data').toJS() : {}),

    /** Lista de entradas publicadas de la bitácora, de la más nueva a la más antigua (para Inicio) */
    useEntradas(getCollection) {
      const { useState, useEffect } = CMS.React;
      const [lista, setLista] = useState(null);
      useEffect(() => {
        let vivo = true;
        getCollection('bitacora')
          .then((es) => {
            if (!vivo) return;
            const planas = es.map((e) => ({ slug: e.get('slug'), ...e.get('data').toJS() }));
            setLista(planas.filter((p) => p.published !== false).sort((a, b) => String(b.date).localeCompare(String(a.date))));
          })
          .catch(() => vivo && setLista([]));
        return () => { vivo = false; };
      }, []);
      return lista;
    },

    /** Envoltorio común: fondo y tema de la web. Recibe el contenido del <main>. */
    Pagina: ({ children }) => html`<div class="vp-pagina"><main id="contenido">${children}</main></div>`,
  };

  window.VP = VP;
})();
