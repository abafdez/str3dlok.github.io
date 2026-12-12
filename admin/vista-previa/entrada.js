/* Vista previa de una entrada de la bitácora. Copia de _layouts/post.html: mantener las mismas clases. */
(function () {
  const { campo, fecha, imagen, datos, Pagina } = window.VP;

  const { useRef, useEffect } = CMS.React;

  const Entrada = ({ entry, widgetFor, getAsset }) => {
    const d = datos(entry);
    // Da vida a los componentes del texto (comparador, galería…) con el mismo código que la web
    const cuerpo = useRef(null);
    // (también cuando Sveltia cambia un trozo, p. ej. al terminar de cargar una imagen recién subida)
    useEffect(() => {
      const el = cuerpo.current;
      if (!el || !window.Componentes) return;
      const iniciar = () => window.Componentes.iniciar(el, { gestor: true });
      iniciar();
      const vigia = new MutationObserver(iniciar);
      vigia.observe(el, { childList: true, subtree: true });
      return () => vigia.disconnect();
    }, []);
    const tags = Array.isArray(d.tags) ? d.tags : [];
    const resumenCampo = d.resumen ? 'resumen' : 'description';

    return html`<${Pagina}>
      <section class="post-page">
        <div class="wrap">
          ${d.published === false && html`<p class="vp-aviso" ...${campo('published')}>Borrador: no aparecerá en la web hasta marcar «Publicada»</p>`}
          <nav class="crumbs mono" aria-label="Ruta">
            <a>Inicio</a><span>/</span><a>Bitácora</a><span>/</span><em>${d.title}</em>
          </nav>

          ${d.image && html`<figure class="post-hero cut gc" ...${campo('image')}>
            <img src=${imagen(getAsset, d.image)} alt=${d.image_alt || d.title || ''} width="1600" height="900" />
          </figure>`}

          <article class="article">
            <div class="post-head center">
              <h1 class="post-title" ...${campo('title')}>${d.title || html`<span class="vp-vacio">Sin título</span>`}</h1>
              <div class="post-meta mono">
                <time ...${campo('date')}>${fecha(d.date)}</time><span>·</span><span>${d.author}</span>
              </div>
              <span class="sep wide"></span>
              <p class="resumen" ...${campo(resumenCampo)}>${d.resumen || d.description}</p>
            </div>

            <div class="post-body" ref=${cuerpo}>${widgetFor('body')}</div>

            <div class="post-tags center" ...${campo('tags')}>
              <span class="mono">Hashtags</span>
              <div class="tags">${tags.map((t, i) => html`<a class="tag" key=${i}>#${t}</a>`)}</div>
            </div>
          </article>

          <p class="vp-aviso">Los enlaces «Anterior / Siguiente» se añaden al publicar</p>
        </div>
      </section>
    <//>`;
  };

  CMS.registerPreviewTemplate('bitacora', Entrada);
})();
