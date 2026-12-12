/*
  Componentes del texto: piezas comunes. Ver README → «Componentes del texto».

  Cada componente se guarda en el Markdown como UNA línea de HTML con data-cmp="nombre" en la raíz:

    <figure data-cmp="youtube" data-id="…"><div class="embed cut"><iframe …></iframe></div><figcaption>Pie</figcaption></figure>

  - Jekyll la deja pasar tal cual (sin plugins) y se ve bien sin JavaScript.
  - Los datos que el gestor necesita para volver a editarla van en atributos data-* de la raíz;
    el pie, en <figcaption>. Lo de dentro (iframe, etc.) se regenera siempre a partir de ellos.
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

    /**
     * Registra un componente.
     * def = {
     *   id, label, icon, fields,                       // como en Sveltia
     *   leer(atributos, pie) → valores de los campos,   // del HTML guardado al formulario
     *   escribir(valores) → { atributos, interior },    // del formulario al HTML guardado
     *   aviso(valores) → texto o '',                    // opcional: qué falta, solo en el gestor
     *   interiorGestor(valores) → HTML o ''             // opcional: otro interior solo para la vista previa
     * }
     * El campo «pie» (si existe) se guarda en <figcaption>.
     */
    registrar(def) {
      const pattern = new RegExp(
        `^<figure data-cmp="${def.id}"(?<atributos>[^>]*)>[\\s\\S]*?(?:<figcaption>(?<pie>[\\s\\S]*?)</figcaption>)?</figure>$`,
        'm',
      );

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
        fromBlock: (m) => def.leer(leerAtributos(m.groups?.atributos), desesc(m.groups?.pie ?? '')),
        toBlock: (valores) => toBlock(valores),
        // Elemento DOM (no texto): así no pasa por el saneado de Sveltia, que quitaría los <iframe>.
        // Es seguro porque toBlock escapa todos los valores.
        toPreview: (valores = {}) => {
          const t = document.createElement('template');
          t.innerHTML = toBlock(valores, true);
          const el = t.content.firstElementChild;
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
