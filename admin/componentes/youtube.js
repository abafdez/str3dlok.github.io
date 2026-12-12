/* Componente «Vídeo de YouTube». Estilos: assets/css/style.css → «Componentes del texto».
   Usa youtube-nocookie.com: YouTube no guarda cookies hasta que se pulsa el vídeo. */
(function () {
  /** "90", "90s", "1m30s", "1h2m3s" → segundos */
  const segundos = (t) => {
    if (!t) return 0;
    if (/^\d+$/.test(t)) return Number(t);
    const m = String(t).match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
    return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
  };

  /** Enlace de cualquier tipo (youtu.be, watch?v=, shorts, embed, live) o ID → { id, inicio } */
  const analizar = (valor) => {
    const v = String(valor || '').trim();
    if (/^[\w-]{11}$/.test(v)) return { id: v, inicio: 0 };
    try {
      const u = new URL(v);
      const id = u.hostname.endsWith('youtu.be')
        ? u.pathname.slice(1, 12)
        : u.searchParams.get('v') || (u.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{11})/) || [])[1] || '';
      return /^[\w-]{11}$/.test(id) ? { id, inicio: segundos(u.searchParams.get('t') || u.searchParams.get('start')) } : { id: '', inicio: 0 };
    } catch {
      return { id: '', inicio: 0 };
    }
  };

  CMP.registrar({
    id: 'youtube',
    label: 'Vídeo de YouTube',
    icon: 'smart_display',
    fields: [
      {
        name: 'video',
        label: 'Vídeo',
        widget: 'string',
        hint: 'Pega el enlace del vídeo (también vale con el minuto: «Compartir → Empezar en»).',
      },
      { name: 'pie', label: 'Pie (opcional)', widget: 'string', required: false },
    ],
    leer: (a, pie) => ({ video: a.id ? `https://youtu.be/${a.id}${+a.inicio ? `?t=${a.inicio}` : ''}` : '', pie }),
    escribir: ({ video, pie } = {}) => {
      const { id, inicio } = analizar(video);
      if (!id) return { atributos: {}, interior: '' };
      const titulo = CMP.esc(pie || 'Vídeo de YouTube');
      const src = `https://www.youtube-nocookie.com/embed/${id}${inicio ? `?start=${inicio}` : ''}`;
      return {
        atributos: { id, inicio: inicio || '' },
        interior:
          `<div class="embed cut"><iframe title="${titulo}" src="${src}" ` +
          `allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" ` +
          `referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe></div>`,
      };
    },
    // En el gestor, la miniatura: la vista previa no envía la página de origen y YouTube no reproduce
    // sin ella (error 153). En la web el vídeo sí se ve.
    interiorGestor: ({ video } = {}) => {
      const { id } = analizar(video);
      return id
        ? `<div class="embed cut"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" ` +
            `style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;margin:0;border:0">` +
            `<span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:8px 16px;` +
            `background:#000c;color:#fff;font:600 .8rem system-ui;letter-spacing:.08em">▶ YOUTUBE · SE REPRODUCE EN LA WEB</span></div>`
        : '';
    },
    aviso: ({ video } = {}) =>
      !video ? 'Vídeo de YouTube: pega el enlace del vídeo' : !analizar(video).id ? 'Vídeo de YouTube: no reconozco ese enlace' : '',
  });
})();
