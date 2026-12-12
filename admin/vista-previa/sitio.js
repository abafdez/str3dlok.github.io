/* Vista previa de Páginas → Menú y pie (_data/sitio.yml). Copia de la cabecera y el pie de _layouts/default.html. */
(function () {
  const { campo, imagen, datos, Pagina } = window.VP;

  const Sitio = ({ entry }) => {
    const d = datos(entry);
    const pie = d.pie || {};

    return html`<${Pagina}>
      <header>
        <div class="wrap">
          <a class="logo"><img src=${imagen(null, '/assets/img/logo-header.webp')} alt="" width="34" height="34" /><span>STR<b>3</b>DLOK</span></a>
          <div class="head-right">
            <nav>
              ${(d.menu || []).map((m, i) => html`<a key=${i} class=${i === 0 ? 'active' : ''} title=${m.enlace} ...${campo(`menu.${i}`)}>${m.texto}</a>`)}
            </nav>
          </div>
        </div>
      </header>

      <p class="vp-aviso">Aquí va el contenido de cada página</p>

      ${pie.nota_ia && html`<div class="ai-note" ...${campo('pie.nota_ia')}><p>${pie.nota_ia}</p></div>`}
      <footer>
        <div class="wrap">
          <span class="mono" ...${campo('pie.derechos')}>© ${new Date().getFullYear()} ${pie.derechos}</span>
          <span class="mono" ...${campo('pie.lema')}>${pie.lema}</span>
        </div>
      </footer>
    <//>`;
  };

  CMS.registerPreviewTemplate('sitio', Sitio);
})();
