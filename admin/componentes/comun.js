/*
  Componentes del texto: piezas comunes. Ver README → «Componentes del texto».

  Cada componente se guarda en el Markdown como UNA línea de HTML con data-cmp="nombre" en la raíz:

    <figure data-cmp="youtube" data-id="…"><div class="embed cut"><iframe …></iframe></div><figcaption>Pie</figcaption></figure>

  - Jekyll la deja pasar tal cual (sin plugins) y se ve bien sin JavaScript.
  - Los ajustes van en atributos data-* de la raíz; el pie, en <figcaption>; las imágenes, como <img>
    dentro (con sus propios data-*). Al volver a editar se lee todo eso del HTML guardado.
  - Lo interactivo (comparador, galería…) lo añade en la web assets/js/componentes.js,
    que también se carga en el gestor para que la vista previa funcione igual.
  - CMP.registrar() convierte una definición corta en un componente de Sveltia
    (pattern, fromBlock, toBlock y toPreview) con ese formato.
*/
(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const desesc = (s) => {
    const t = document.createElement('textarea');
    t.innerHTML = String(s ?? '');
    return t.value;
  };

  /** Lee los atributos data-* de un trozo como ` data-id="x" data-inicio="90"` */
  const leerAtributos = (texto) => {
    const a = {};
    for (const m of String(texto || '').matchAll(/\sdata-([\w-]+)="([^"]*)"/g)) a[m[1]] = desesc(m[2]);
    return a;
  };

  const CMP = {
    esc,

    /** <img> para guardar: ruta, texto alternativo y atributos data-* extra ({ nombre: 'Malla' } → data-nombre) */
    img(src, alt, datos = {}) {
      const extra = Object.entries(datos)
        .filter(([, v]) => v !== '' && v != null)
        .map(([k, v]) => ` data-${k}="${esc(v)}"`)
        .join('');
      return `<img src="${esc(src)}" alt="${esc(alt)}"${extra} loading="lazy">`;
    },

    /** Las <img> de un componente guardado, como { src, alt, ...data-* } */
    imagenes(figura, selector = 'img') {
      return [...(figura?.querySelectorAll(selector) ?? [])].map((i) => ({
        src: i.getAttribute('src') || '',
        alt: i.getAttribute('alt') || '',
        ...i.dataset,
      }));
    },

    /**
     * Registra un componente.
     * def = {
     *   id, label, icon, fields,                       // como en Sveltia
     *   leer(atributos, pie, figura) → valores,         // del HTML guardado al formulario (figura = el <figure> ya analizado)
     *   escribir(valores) → { atributos, interior },    // del formulario al HTML guardado
     *   aviso(valores) → texto o '',                    // opcional: qué falta, solo en el gestor
     *   interiorGestor(valores) → HTML o ''             // opcional: otro interior solo para la vista previa
     * }
     * El campo «pie» (si existe) se guarda en <figcaption>.
     * Para listas de imágenes, CMP.imagenes(figura) y CMP.img() ayudan a leer y escribir los <img>.
     */
    registrar(def) {
      // Una sola línea que empieza por <figure data-cmp="id" y acaba en </figure>
      const pattern = new RegExp(`^<figure data-cmp="${def.id}"[^>]*>.*</figure>$`, 'm');

      const analizar = (texto) => {
        const t = document.createElement('template');
        t.innerHTML = texto;
        return t.content.firstElementChild;
      };

      const toBlock = (valores = {}, enGestor = false) => {
        const escrito = def.escribir(valores) || {};
        const { atributos = {} } = escrito;
        const interior = (enGestor && def.interiorGestor && def.interiorGestor(valores)) || escrito.interior || '';
        const attrs = Object.entries(atributos)
          .filter(([, v]) => v !== '' && v != null)
          .map(([k, v]) => ` data-${k}="${esc(v)}"`)
          .join('');
        const pie = String(valores.pie ?? '').trim();
        return `<figure data-cmp="${def.id}"${attrs}>${interior}${pie ? `<figcaption>${esc(pie)}</figcaption>` : ''}</figure>`;
      };

      CMS.registerEditorComponent({
        id: def.id,
        label: def.label,
        icon: def.icon,
        fields: def.fields,
        pattern,
        fromBlock: (m) => {
          const figura = analizar(m[0]);
          const pie = figura?.querySelector(':scope > figcaption')?.textContent ?? '';
          return def.leer(leerAtributos(m[0].match(/^<figure[^>]*>/)[0]), pie, figura);
        },
        toBlock: (valores) => toBlock(valores),
        // Elemento DOM (no texto): así no pasa por el saneado de Sveltia, que quitaría los <iframe>.
        // Es seguro porque toBlock escapa todos los valores.
        toPreview: (valores = {}, getAsset) => {
          const el = analizar(toBlock(valores, true));
          // Las imágenes recién subidas aún no están en el repositorio: Sveltia da su dirección temporal
          if (getAsset) {
            for (const img of el.querySelectorAll('img[src^="/"]')) {
              const url = getAsset(img.getAttribute('src'))?.url;
              if (url) img.src = url;
            }
          }
          const aviso = def.aviso && def.aviso(valores);
          if (aviso) {
            const p = document.createElement('p');
            p.className = 'vp-aviso';
            p.textContent = aviso;
            el.prepend(p);
          }
          return el;
        },
      });
    },
  };

  window.CMP = CMP;
})();
