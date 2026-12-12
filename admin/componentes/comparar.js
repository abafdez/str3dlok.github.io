/* Componente «Comparar imágenes»: antes/después con línea o fundido. Interacción: assets/js/componentes.js */
(function () {
  const MODOS = [
    { label: 'Izquierda | derecha', value: 'horizontal' },
    { label: 'Arriba | abajo', value: 'vertical' },
    { label: 'En ángulo', value: 'angulo' },
    { label: 'Fundido (transparencia)', value: 'fundido' },
  ];
  const entero = (v, def, min, max) => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) && String(v ?? '') !== '' ? Math.min(max, Math.max(min, n)) : def;
  };

  CMP.registrar({
    id: 'comparar',
    label: 'Comparar imágenes',
    icon: 'compare',
    fields: [
      { name: 'imagen_a', label: 'Imagen A (antes)', widget: 'image' },
      { name: 'etiqueta_a', label: 'Etiqueta A', widget: 'string', default: 'Antes', hint: 'Sale en la esquina y sirve de texto alternativo.' },
      { name: 'imagen_b', label: 'Imagen B (después)', widget: 'image', hint: 'Mejor con el mismo tamaño que la A.' },
      { name: 'etiqueta_b', label: 'Etiqueta B', widget: 'string', default: 'Después' },
      { name: 'modo', label: 'Corte', widget: 'select', options: MODOS, default: 'horizontal', hint: 'El lector puede cambiarlo con el botón de la esquina.' },
      {
        name: 'angulo', label: 'Ángulo (solo «En ángulo»)', widget: 'number', value_type: 'int', min: -89, max: 89, default: 45, required: false,
        hint: 'Inclinación de la línea en grados: 0 = vertical, 45 = diagonal ╱, -45 = diagonal ╲.',
      },
      { name: 'posicion', label: 'Posición inicial (%)', widget: 'number', value_type: 'int', min: 0, max: 100, default: 50, required: false },
      { name: 'auto', label: 'Moverse sola', widget: 'boolean', default: true, required: false, hint: 'Si nadie la toca, la línea va y viene despacio.' },
      { name: 'pie', label: 'Pie (opcional)', widget: 'string', required: false },
    ],
    leer: (a, pie, figura) => {
      const [ia = {}, ib = {}] = CMP.imagenes(figura);
      return {
        imagen_a: ia.src || '', etiqueta_a: ia.etiqueta ?? '',
        imagen_b: ib.src || '', etiqueta_b: ib.etiqueta ?? '',
        modo: a.modo || 'horizontal',
        angulo: entero(a.angulo, 45, -89, 89),
        posicion: entero(a.posicion, 50, 0, 100),
        auto: a.auto !== 'no',
        pie,
      };
    },
    escribir: ({ imagen_a, etiqueta_a = '', imagen_b, etiqueta_b = '', modo = 'horizontal', angulo, posicion, auto = true } = {}) => {
      if (!imagen_a || !imagen_b) return { atributos: {}, interior: '' };
      return {
        atributos: {
          modo,
          angulo: modo === 'angulo' ? entero(angulo, 45, -89, 89) : '',
          posicion: entero(posicion, 50, 0, 100),
          auto: auto === false ? 'no' : '',
        },
        interior:
          '<div class="cmp-comparar">' +
          CMP.img(imagen_a, etiqueta_a || 'Antes', { etiqueta: etiqueta_a }) +
          CMP.img(imagen_b, etiqueta_b || 'Después', { etiqueta: etiqueta_b }) +
          '</div>',
      };
    },
    aviso: ({ imagen_a, imagen_b } = {}) => (!imagen_a || !imagen_b ? 'Comparar: faltan las dos imágenes' : ''),
  });
})();
