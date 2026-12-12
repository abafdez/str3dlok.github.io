/* Componente «Imagen con anotaciones»: puntos numerados con una nota. Interacción: assets/js/componentes.js */
(function () {
  const pct = (v) => {
    const n = Math.round(Number(v) * 10) / 10;
    return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 50;
  };

  CMP.registrar({
    id: 'anotaciones',
    label: 'Imagen con anotaciones',
    icon: 'pin_drop',
    fields: [
      { name: 'imagen', label: 'Imagen', widget: 'image' },
      { name: 'alt', label: 'Qué se ve', widget: 'string', required: false },
      {
        name: 'puntos', label: 'Puntos', widget: 'list', summary: '{{titulo}} ({{x}}, {{y}})',
        hint: 'Posición en % desde la esquina superior izquierda. En la vista previa, al pasar el ratón por la imagen se ven las coordenadas.',
        fields: [
          { name: 'x', label: 'X (%)', widget: 'number', value_type: 'float', min: 0, max: 100, default: 50 },
          { name: 'y', label: 'Y (%)', widget: 'number', value_type: 'float', min: 0, max: 100, default: 50 },
          { name: 'titulo', label: 'Título', widget: 'string' },
          { name: 'texto', label: 'Texto (opcional)', widget: 'text', required: false },
        ],
      },
      { name: 'pie', label: 'Pie (opcional)', widget: 'string', required: false },
    ],
    leer: (a, pie, figura) => {
      const [i = {}] = CMP.imagenes(figura, '.cmp-anotaciones > img');
      return {
        imagen: i.src || '',
        alt: i.alt || '',
        puntos: [...(figura?.querySelectorAll('.cmp-notas > li') ?? [])].map((li) => ({
          x: pct(li.dataset.x),
          y: pct(li.dataset.y),
          titulo: li.querySelector('b')?.textContent ?? '',
          texto: li.querySelector('span')?.textContent ?? '',
        })),
        pie,
      };
    },
    escribir: ({ imagen, alt = '', puntos = [] } = {}) => {
      if (!imagen) return { atributos: {}, interior: '' };
      const lista = (puntos || []).filter(Boolean);
      return {
        atributos: {},
        interior:
          '<div class="cmp-anotaciones">' +
          CMP.img(imagen, alt) +
          lista.map((p, n) => `<span class="cmp-punto" style="left:${pct(p.x)}%;top:${pct(p.y)}%">${n + 1}</span>`).join('') +
          '</div>' +
          (lista.length
            ? '<ol class="cmp-notas">' +
              lista
                .map((p) => `<li data-x="${pct(p.x)}" data-y="${pct(p.y)}"><b>${CMP.esc(p.titulo || '')}</b>${p.texto ? ` <span>${CMP.esc(p.texto)}</span>` : ''}</li>`)
                .join('') +
              '</ol>'
            : ''),
      };
    },
    aviso: ({ imagen } = {}) => (!imagen ? 'Anotaciones: falta la imagen' : ''),
  });
})();
