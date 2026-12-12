/* Componente «Versiones de una imagen»: botones para cambiar entre versiones. Interacción: assets/js/componentes.js */
(function () {
  CMP.registrar({
    id: 'versiones',
    label: 'Versiones de una imagen',
    icon: 'layers',
    fields: [
      {
        name: 'versiones', label: 'Versiones', widget: 'list', min: 2, summary: '{{nombre}}',
        hint: 'Una por estado: malla, texturas, render… Mejor todas del mismo tamaño.',
        fields: [
          { name: 'nombre', label: 'Nombre del botón', widget: 'string' },
          { name: 'imagen', label: 'Imagen', widget: 'image' },
          { name: 'alt', label: 'Qué se ve (opcional)', widget: 'string', required: false },
        ],
      },
      { name: 'pie', label: 'Pie (opcional)', widget: 'string', required: false },
    ],
    leer: (a, pie, figura) => ({
      versiones: CMP.imagenes(figura).map((i) => ({ nombre: i.nombre || '', imagen: i.src, alt: i.alt === i.nombre ? '' : i.alt })),
      pie,
    }),
    escribir: ({ versiones = [] } = {}) => {
      const lista = (versiones || []).filter((v) => v && v.imagen);
      if (!lista.length) return { atributos: {}, interior: '' };
      return {
        atributos: {},
        interior:
          '<div class="cmp-versiones">' +
          lista.map((v, i) => CMP.img(v.imagen, v.alt || v.nombre || `Versión ${i + 1}`, { nombre: v.nombre || `Versión ${i + 1}` })).join('') +
          '</div>',
      };
    },
    aviso: ({ versiones = [] } = {}) =>
      (versiones || []).filter((v) => v && v.imagen).length < 2 ? 'Versiones: añade al menos dos imágenes' : '',
  });
})();
