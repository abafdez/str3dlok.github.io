/* Componente «Modelo 3D de Sketchfab». Estilos: assets/css/style.css → «Componentes del texto». */
(function () {
  /** Vale el enlace del modelo, «nombre-ID» o solo el ID: el ID son los 32 caracteres hexadecimales del final */
  const analizar = (valor) => {
    const m = String(valor || '').trim().split(/[?#]/)[0].replace(/\/embed\/?$/, '').match(/([0-9a-f]{32})\/?$/i);
    return m ? m[1].toLowerCase() : '';
  };

  CMP.registrar({
    id: 'sketchfab',
    label: 'Modelo 3D (Sketchfab)',
    icon: 'view_in_ar',
    fields: [
      {
        name: 'modelo',
        label: 'Modelo',
        widget: 'string',
        hint: 'Pega el enlace del modelo (https://sketchfab.com/3d-models/…) o solo su ID.',
      },
      { name: 'pie', label: 'Pie (opcional)', widget: 'string', required: false },
    ],
    leer: (a, pie) => ({ modelo: a.id ? `https://sketchfab.com/3d-models/${a.id}` : '', pie }),
    escribir: ({ modelo, pie } = {}) => {
      const id = analizar(modelo);
      if (!id) return { atributos: {}, interior: '' };
      const titulo = CMP.esc(pie || 'Modelo 3D');
      return {
        atributos: { id },
        interior:
          `<div class="embed cut"><iframe title="${titulo}" src="https://sketchfab.com/models/${id}/embed?ui_theme=dark&amp;dnt=1" ` +
          `allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen loading="lazy"></iframe></div>`,
      };
    },
    aviso: ({ modelo } = {}) =>
      !modelo ? 'Modelo 3D: pega el enlace del modelo' : !analizar(modelo) ? 'Modelo 3D: no reconozco ese enlace' : '',
  });
})();
