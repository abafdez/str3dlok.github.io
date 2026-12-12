/* Vista previa de Páginas → Inicio (_data/inicio.yml). Copia de index.html: mantener las mismas clases. */
(function () {
  const { campo, mdLinea, fecha, dosCifras, imagen, datos, useEntradas, Pagina } = window.VP;

  // Fila de la bitácora: copia de _includes/post-row.html
  const Fila = ({ p, getAsset }) => html`<a class="post">
    <div class="thumb cut">${p.image && html`<img src=${imagen(getAsset, p.image)} alt="" width="168" height="126" />`}</div>
    <div class="post-info">
      <h3>${p.title}</h3>
      <span class="sep"></span>
      <p>${p.description}</p>
      <div class="tags">${(p.tags || []).slice(0, 2).map((t, i) => html`<span class="tag" key=${i}>#${t}</span>`)}</div>
    </div>
    <time class="date mono">${fecha(p.date)}</time>
  </a>`;

  const Inicio = ({ entry, getAsset, getCollection }) => {
    const d = datos(entry);
    const po = d.portada || {}, li = d.lineas || {}, fl = d.flujo || {}, bi = d.bitacora || {};
    const entradas = useEntradas(getCollection);

    return html`<${Pagina}>
      <div class="wrap">
        <div class="hero center">
          <div class="hero-ring" aria-hidden="true"><svg viewBox="0 0 344 344"><circle class="s-line" cx="172" cy="172" r="170"/><circle class="s-gold" cx="172" cy="172" r="170" stroke-dasharray="4 18"/></svg></div>
          <svg class="hero-bg" viewBox="0 0 400 400" aria-hidden="true">
            <g class="s-dim"><path d="M200 70 310 133.5v127L200 324 90 260.5v-127z"/><path d="M200 70v254M90 133.5l110 63.5 110-63.5"/>
              <path class="s-faint" d="M145 101.75l110 63.5M255 101.75l-110 63.5M90 197l110 63.5 110-63.5M145 292.25V165.25M255 292.25V165.25"/></g>
            <g class="f-gold"><circle cx="200" cy="197" r="3"/><circle cx="310" cy="133.5" r="2.5"/><circle cx="90" cy="260.5" r="2.5"/><circle cx="200" cy="70" r="2.5"/></g>
          </svg>
          <div class="label mono" ...${campo('portada.etiqueta')}>${po.etiqueta}</div>
          <h1 ...${campo('portada.titulo')} ...${mdLinea(po.titulo)}></h1>
          <p class="lead" ...${campo('portada.entradilla')}>${po.entradilla}</p>
          <div class="actions">
            ${(po.botones || []).map((b, i) => html`<a key=${i} class=${`btn ${b.principal ? '' : 'ghost '}cut`} ...${campo(`portada.botones.${i}`)}>${b.texto}</a>`)}
          </div>
          <div class="stats">
            ${(po.cifras || []).map((c, i) => html`<div key=${i} ...${campo(`portada.cifras.${i}`)}><b>${c.valor}</b><span class="mono">${c.texto}</span></div>`)}
            ${po.contar_entradas && html`<div ...${campo('portada.contar_entradas')}><b>${entradas ? dosCifras(entradas.length) : '··'}</b><span class="mono">Entradas</span></div>`}
          </div>
        </div>
      </div>

      <section class="tight" id="lineas">
        <div class="wrap">
          <div class="head center">
            <div class="label mono" ...${campo('lineas.etiqueta')}>${li.etiqueta}</div>
            <h2 ...${campo('lineas.titulo')} ...${mdLinea(li.titulo)}></h2>
          </div>
          <div class="grid3 lines">
            ${(li.tarjetas || []).map((t, i) => html`<div key=${i} class="card cut gc" ...${campo(`lineas.tarjetas.${i}`)}>
              <div class="num">${t.letra}</div><span class=${t.etiqueta_destacada ? 'tag a' : 'tag'}>${t.etiqueta}</span><h3>${t.titulo}</h3><p>${t.texto}</p>
            </div>`)}
          </div>
        </div>
      </section>

      <section class="tight" id="flujo">
        <div class="wrap">
          <div class="head center">
            <div class="label mono" ...${campo('flujo.etiqueta')}>${fl.etiqueta}</div>
            <h2 ...${campo('flujo.titulo')} ...${mdLinea(fl.titulo)}></h2>
          </div>
          <div class="pipe cut">
            ${(fl.pasos || []).map((p, i) => html`<div key=${i} ...${campo(`flujo.pasos.${i}`)}>
              <span class="mono gold">${dosCifras(i + 1)}</span><h3>${p.titulo}</h3><p>${p.texto}</p>
            </div>`)}
          </div>
        </div>
      </section>

      <section class="tight">
        <div class="wrap narrow">
          <div class="head center">
            <div class="label mono" ...${campo('bitacora.etiqueta')}>${bi.etiqueta}</div>
            <h2 ...${campo('bitacora.titulo')} ...${mdLinea(bi.titulo)}></h2>
          </div>
          <div class="list" ...${campo('bitacora.cantidad')}>
            ${entradas === null && html`<p class="vp-aviso">Cargando entradas…</p>`}
            ${entradas && entradas.slice(0, bi.cantidad || 3).map((p) => html`<${Fila} key=${p.slug} p=${p} getAsset=${getAsset} />`)}
            ${entradas && entradas.length === 0 && html`<p class="empty mono" ...${campo('bitacora.vacio')}>${bi.vacio}</p>`}
          </div>
          <div class="center" style="margin-top:32px"><a class="btn ghost cut" ...${campo('bitacora.boton')}>${bi.boton}</a></div>
        </div>
      </section>
    <//>`;
  };

  CMS.registerPreviewTemplate('inicio', Inicio);
})();
