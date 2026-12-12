/* Vista previa de Páginas → Perfil y contacto (_data/perfil.yml). Copia de contacto.html: mantener las mismas clases.
   Los iconos de redes se muestran como siglas para no duplicar los SVG de _includes/icono-red.html. */
(function () {
  const { campo, dosCifras, imagen, datos, Pagina } = window.VP;
  const SIGLAS = { email: '@', linkedin: 'in', youtube: 'YT', artstation: 'AS', instagram: 'IG', x: 'X' };

  const Perfil = ({ entry, widgetFor, getAsset }) => {
    const d = datos(entry);
    const red = (nombre, ruta) => html`<a key=${ruta} class="soc cut mono" title=${nombre} ...${campo(ruta)}>${SIGLAS[nombre] || nombre}</a>`;

    return html`<${Pagina}>
      <section>
        <div class="wrap contact center">
          <div class="avatar" ...${campo('avatar')}>${d.avatar && html`<img src=${imagen(getAsset, d.avatar)} alt=${d.avatar_alt || ''} width="404" height="560" />`}</div>

          <div class="label mono" ...${campo('etiqueta')}>${d.etiqueta}</div>
          <h1 class="page-title"><span ...${campo('nombre')}>${d.nombre}</span> <span class="gold" ...${campo('alias')}>· ${d.alias}</span></h1>
          <p class="lead" ...${campo('entradilla')}>${d.entradilla}</p>

          <div class="social">
            ${d.email && red('email', 'email')}
            ${(d.redes || []).map((r, i) => red(r.red, `redes.${i}`))}
          </div>

          <div class="bio">${widgetFor('bio')}</div>

          <div class="grid3 facts cut">
            ${(d.facetas || []).map((f, i) => html`<div key=${i} ...${campo(`facetas.${i}`)}>
              <span class="mono gold">${dosCifras(i + 1)}</span><h3>${f.titulo}</h3><p>${f.texto}</p>
            </div>`)}
          </div>

          <div class="chips" ...${campo('herramientas')}>
            ${(d.herramientas || []).map((h, i) => html`<span class="tag" key=${i}>${h}</span>`)}
          </div>

          ${d.cargo && html`<p class="vp-aviso" ...${campo('cargo')}>Solo para buscadores · Cargo: ${d.cargo}${(d.temas || []).length ? ` · Temas: ${d.temas.join(', ')}` : ''}</p>`}
        </div>
      </section>
    <//>`;
  };

  CMS.registerPreviewTemplate('perfil', Perfil);
})();
