/* Componente «Rejilla»: 2-4 imágenes en fila (una debajo de otra en el móvil). Solo CSS. */
(function () {
  CMP.registrar({
    id: 'rejilla',
    label: 'Imágenes en rejilla',
    icon: 'grid_view',
    fields: [
      {
        name: 'imagenes', label: 'Imágenes', widget: 'list', min: 2, summary: '{{alt}}',
        fields: [
          { name: 'imagen', label: 'Imagen', widget: 'image' },
          { name: 'alt', label: 'Qué se ve', widget: 'string', required: false },
        ],
      },
      {
        name: 'columnas', label: 'Columnas', widget: 'select', default: '2',
        options: [{ label: '2', value: '2' }, { label: '3', value: '3' }, { label: '4', value: '4' }],
      },
      { name: 'pie', label: 'Pie (opcional)', widget: 'string', required: false },
    ],
    leer: (a, pie, figura) => ({
      imagenes: CMP.imagenes(figura).map((i) => ({ imagen: i.src, alt: i.alt })),
      columnas: a.columnas || '2',
      pie,
    }),
    escribir: ({ imagenes = [], columnas = '2' } = {}) => {
      const lista = (imagenes || []).filter((v) => v && v.imagen);
      if (!lista.length) return { atributos: {}, interior: '' };
      return {
        atributos: { columnas: String(columnas || '2') },
        interior: '<div class="cmp-rejilla">' + lista.map((v) => CMP.img(v.imagen, v.alt || '')).join('') + '</div>',
      };
    },
    aviso: ({ imagenes = [] } = {}) =>
      (imagenes || []).filter((v) => v && v.imagen).length < 2 ? 'Rejilla: añade al menos dos imágenes' : '',
  });
})();
