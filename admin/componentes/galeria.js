/* Componente «Galería»: carrusel de imágenes. Interacción: assets/js/componentes.js */
(function () {
  const PROPORCIONES = [
    { label: '16:9 (apaisada)', value: '16-9' },
    { label: '4:3', value: '4-3' },
    { label: '1:1 (cuadrada)', value: '1-1' },
    { label: '3:4 (vertical)', value: '3-4' },
  ];

  CMP.registrar({
    id: 'galeria',
    label: 'Galería (carrusel)',
    icon: 'view_carousel',
    fields: [
      {
        name: 'imagenes', label: 'Imágenes', widget: 'list', min: 2, summary: '{{alt}}',
        fields: [
          { name: 'imagen', label: 'Imagen', widget: 'image' },
          { name: 'alt', label: 'Qué se ve', widget: 'string', required: false },
          { name: 'pie', label: 'Pie de esta imagen (opcional)', widget: 'string', required: false },
        ],
      },
      { name: 'proporcion', label: 'Formato del marco', widget: 'select', options: PROPORCIONES, default: '16-9', hint: 'Las imágenes se ven enteras dentro del marco.' },
      { name: 'pie', label: 'Pie de la galería (opcional)', widget: 'string', required: false },
    ],
    leer: (a, pie, figura) => ({
      imagenes: [...(figura?.querySelectorAll('.cmp-diapo') ?? [])].map((d) => {
        const [i = {}] = CMP.imagenes(d);
        return { imagen: i.src || '', alt: i.alt || '', pie: d.querySelector('.cmp-diapo-pie')?.textContent ?? '' };
      }),
      proporcion: a.proporcion || '16-9',
      pie,
    }),
    escribir: ({ imagenes = [], proporcion = '16-9' } = {}) => {
      const lista = (imagenes || []).filter((v) => v && v.imagen);
      if (!lista.length) return { atributos: {}, interior: '' };
      return {
        atributos: { proporcion },
        interior:
          '<div class="cmp-galeria">' +
          lista
            .map((v) => `<div class="cmp-diapo">${CMP.img(v.imagen, v.alt || '')}${v.pie ? `<p class="cmp-diapo-pie">${CMP.esc(v.pie)}</p>` : ''}</div>`)
            .join('') +
          '</div>',
      };
    },
    aviso: ({ imagenes = [] } = {}) =>
      (imagenes || []).filter((v) => v && v.imagen).length < 2 ? 'Galería: añade al menos dos imágenes' : '',
  });
})();
