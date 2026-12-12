# str3dlok.github.io

Web y bitácora de la investigación doctoral de Alejandro Baeza (Str3Dlok). Está hecha con Jekyll y la publica GitHub Pages.

## Estructura
- `index.html`: página de inicio. Sus textos están en `_data/inicio.yml`.
- `bitacora.html`: archivo de entradas con filtro por hashtag (se generan solos a partir de las entradas). Admite `?tag=nombre`.
- `contacto.html`: perfil y redes. Sus textos están en `_data/perfil.yml`.
- `_data/`: textos editables. `inicio.yml`, `perfil.yml` y `sitio.yml` (menú y pie).
- `_posts/`: una entrada por archivo, con el nombre `AAAA-MM-DD-titulo.md`.
- `_plantillas/entrada.md`: plantilla con todos los campos de una entrada para quien escriba a mano (no se publica).
- `_includes/`: piezas reutilizables. `md-linea.html` (Markdown en línea para títulos), `url.html` (enlaces escritos en el gestor), `icono-red.html` (iconos de redes).
- `admin/`: gestor de contenidos (Sveltia CMS). En `admin/vista-previa/`, las plantillas de su vista previa; en `admin/componentes/`, los componentes del texto; `admin/formulario.css`, la maquetación del formulario.
- `assets/`: estilos, scripts (`site.js` común, `bitacora.js` filtro, `componentes.js` componentes del texto) e imágenes. Las imágenes de las entradas van en `assets/img/posts/`.
- `mise.toml`: Ruby del proyecto y tareas de desarrollo con mise (ver «Modo desarrollo»). Opcional: GitHub Pages no lo usa.

## Despliegue
`.github/workflows/pages.yml` construye la web y, si toca, la publica. Funciona igual en este repositorio y en cualquier copia (fork) de pruebas:

- **En cada pull request** solo construye y comprueba los enlaces internos (`.github/comprobar-enlaces.rb`), sin publicar nada.
- **En cada push a `main`** publica únicamente si en *Settings → Pages → Build and deployment → Source* está elegido **GitHub Actions**. Con «Deploy from a branch» solo comprueba que compila, y GitHub sigue publicando como siempre.
- **La ruta base sale sola**: vacía en `str3dlok.github.io` y `/str3dlok.github.io` en `usuario.github.io/str3dlok.github.io/`. Por eso en las plantillas todas las rutas pasan por `relative_url`, y el HTML que viene de Markdown (entradas, biografía) pasa por `_includes/rutas-base.html`.
- **En una copia** la web lleva `noindex` (para no duplicarla en buscadores), y su `/admin/` apunta a la propia copia, no a este repositorio.

Para probar cambios en una copia propia:
1. En la copia, pestaña *Actions*: activar los workflows (en los forks vienen desactivados).
2. *Settings → Pages → Source*: **GitHub Actions**.
3. Subir los cambios a `main` de la copia. La web queda en `https://usuario.github.io/str3dlok.github.io/`.

Comprobar los enlaces en local como si la web estuviera en una subcarpeta:
```bash
bundle exec jekyll build --baseurl /str3dlok.github.io
ruby .github/comprobar-enlaces.rb _site /str3dlok.github.io
```

## Gestor de contenidos (Sveltia CMS)
En <https://str3dlok.github.io/admin/> se editan las entradas de la bitácora y los textos de las páginas sin tocar código. Cada vez que se guarda, el gestor hace un commit en GitHub y GitHub Pages publica el cambio en uno o dos minutos.

**Acceso**: «Sign In Using Access Token» con un token de GitHub. El propio diálogo trae un enlace que abre GitHub con los permisos ya marcados. Si se crea a mano (*Settings → Developer settings → Fine-grained tokens*): en *Repository access* solo este repositorio y, en *Permissions → Contents*, «Read and write». El token se guarda en el navegador; no compartirlo.

**En local**: con `bundle exec jekyll serve` en marcha, abrir <http://localhost:4000/admin/> en Chrome o Edge y pulsar «Work with Local Repository» eligiendo la carpeta del repositorio. Los cambios se escriben en los archivos y se suben con git como cualquier otro.

Qué se puede editar:
- **Bitácora**: crear, editar y borrar entradas. Las imágenes que se suben se convierten a WebP (máx. 1600 px) y van a `assets/img/posts/`. «Publicada» desactivado = borrador. Vídeos y modelos 3D se insertan en el texto (ver «Componentes del texto»).
- **Páginas**: inicio, perfil y contacto, y menú y pie. En los títulos, `**palabra**` sale en dorado y `[texto](#ancla)` es un enlace.

La configuración está en `admin/config.yml`. Las redes también están en `_config.yml` (`social.links`, para el SEO): si cambian, actualizar ambos sitios.

### Vista previa del gestor
El panel derecho del gestor (*Preview*) enseña cada entrada y cada página con el diseño real de la web mientras se escribe. Al pulsar un elemento de la vista previa se abre su campo en el editor (y al revés: el panel se desplaza con el campo que se edita).

Está en `admin/vista-previa/`, se carga desde `admin/index.html` y no necesita compilación:

| Archivo | Qué hace | Copia de |
|---|---|---|
| `comun.js` | Carga los estilos en la vista previa y define las piezas comunes (`VP.campo`, `VP.mdLinea`, `VP.fecha`, `VP.imagen`…) | — |
| `vista-previa.css` | Ajustes solo para el gestor (márgenes, tinte dorado al pasar el ratón, avisos) | — |
| `entrada.js` | Entradas de la bitácora | `_layouts/post.html` |
| `inicio.js` | Páginas → Inicio (incluye las últimas entradas reales) | `index.html` y `_includes/post-row.html` |
| `perfil.js` | Páginas → Perfil y contacto | `contacto.html` |
| `sitio.js` | Páginas → Menú y pie | cabecera y pie de `_layouts/default.html` |

**La regla**: cada plantilla repite el HTML de su layout **con las mismas clases**, y el aspecto lo pone siempre `assets/css/style.css`, la misma hoja que usa la web. Por eso:
- Si se cambia **el diseño** (colores, tamaños, CSS), la vista previa se actualiza sola.
- Si se cambia **la estructura** de un layout o página (un bloque nuevo, otra clase, un campo nuevo), hay que hacer el mismo cambio en su plantilla. Cada plantilla indica en su primera línea de qué archivo es copia.

**Añadir una vista previa** para una colección o página nueva:
1. Crear `admin/vista-previa/nombre.js` copiando una existente. Las plantillas se escriben con [HTM](https://sveltiacms.app/docs/api#using-htm): HTML dentro de `` html`…` ``, con `${valor}` para los datos y `class` como en HTML.
2. Registrarla con `CMS.registerPreviewTemplate('nombre', Componente)`. `nombre` es el `name` de la colección o, en «Páginas», el del archivo.
3. Añadir `...${campo('ruta.del.campo')}` a cada elemento que muestre un campo, para poder pulsarlo. Las listas llevan índice: `lineas.tarjetas.0`.
4. Añadir su `<script>` en `admin/index.html`, después de `comun.js`.

Lo que no se puede ver igual que en la web se indica con un aviso discontinuo (enlaces «Anterior / Siguiente», que se calculan al publicar), y los iconos de redes se muestran como siglas para no duplicar los SVG. Los enlaces no navegan dentro de la vista previa: un clic abre su campo.

Documentación de Sveltia: [plantillas](https://sveltiacms.app/docs/api/preview-templates) y [estilos](https://sveltiacms.app/docs/api/preview-styles) de la vista previa.

### Formulario compacto
Sveltia pone cada campo debajo del anterior y no tiene opciones de maquetación en `config.yml`. `admin/formulario.css` (cargado en `admin/index.html`, solo afecta al gestor) reorganiza el formulario sin cambiar lo que se guarda:
- Dos columnas para las parejas: **Fecha | Publicada** e **Imagen | Descripción de la imagen** (también en el perfil). Si el panel de edición mide menos de 520 px, vuelve a una columna.
- Las descripciones cortas empiezan con 2 líneas en vez de 5 y crecen al escribir.
- Hashtags, herramientas y temas se muestran como etiquetas en fila, no una fila por palabra.

Selecciona los campos por su nombre (`[data-key-path="date"]`), así que para otro formulario basta con añadir sus campos a las listas del archivo. Si una versión nueva de Sveltia cambia su HTML, lo peor que pasa es que el formulario vuelve a verse en una columna.

## Componentes del texto
Dentro de una entrada se pueden poner piezas especiales en cualquier punto del texto, y moverlas o borrarlas como un párrafo más. En el gestor están en el menú **Insertar** del editor:

| Componente | Qué pide | Qué sale en la web |
|---|---|---|
| **Vídeo de YouTube** | El enlace del vídeo (cualquier formato; si lleva minuto, `?t=…`, empieza ahí) y un pie opcional | Reproductor 16:9 de `youtube-nocookie.com` (sin cookies hasta que se pulsa) |
| **Modelo 3D (Sketchfab)** | El enlace del modelo o solo su ID, y un pie opcional | Visor 3D de Sketchfab |
| **Galería (carrusel)** | 2 o más imágenes (cada una con su texto y pie opcional), el formato del marco (16:9, 4:3, 1:1, 3:4) y un pie | Carrusel que se desliza con el dedo, con flechas, puntos y contador |
| **Comparar imágenes** | Imagen A y B con sus etiquetas, el corte (izquierda/derecha, arriba/abajo, en ángulo o fundido), el ángulo, la posición inicial y si se mueve sola | La B encima de la A: la línea sigue al ratón (o al dedo) y, si nadie la toca, a los 2 s va y viene despacio. El lector puede cambiar el corte con el botón de la esquina |
| **Versiones de una imagen** | 2 o más versiones (nombre del botón, imagen y texto) y un pie | Botones encima de la imagen para pasar de una versión a otra (malla, texturas, render…) |
| **Imágenes en rejilla** | 2 o más imágenes y el número de columnas (2-4) | Imágenes cuadradas en fila; en el móvil, 2 columnas como mucho |
| **Imagen con anotaciones** | Una imagen y sus puntos (posición X/Y en %, título y texto) | Puntos numerados que abren su nota al pulsarlos |

En la vista previa del gestor, los vídeos de YouTube se ven como miniatura: YouTube no los reproduce dentro del gestor (error 153), pero en la web sí. Los demás funcionan igual que en la web; en las anotaciones, además, al pasar el ratón por la imagen se ven las coordenadas para colocar los puntos.

**Ampliar imágenes**: cualquier imagen del texto se abre a pantalla completa al pulsarla (en galerías, rejillas y versiones se puede pasar a las demás con las flechas). No hace falta hacer nada: lo hace la web sola, salvo en el comparador y las anotaciones, donde el clic ya sirve para otra cosa.

Sin JavaScript todo se sigue viendo: las imágenes una tras otra (el comparador, lado a lado) y las notas de las anotaciones en lista. Se respeta la opción del sistema «reducir movimiento» (el comparador no se mueve solo).

### Cómo están hechos
Todos siguen la misma convención, para que funcionen igual en el gestor, en Jekyll (sin plugins) y si algún día se cambia de generador:

- **En el Markdown** cada componente es **una línea de HTML** con `data-cmp="nombre"` en la raíz. Los ajustes van en atributos `data-*`; el pie, en `<figcaption>`; las imágenes, como `<img>` dentro (con sus propios `data-*` si hace falta, p. ej. `data-nombre` en las versiones). Al volver a editar, el gestor lo lee todo de ese HTML. Se tiene que ver bien sin JavaScript. Kramdown no procesa el Markdown dentro de esos bloques, así que el pie es texto.
  ```html
  <figure data-cmp="youtube" data-id="M7lc1UVf-VE" data-inicio="90"><div class="embed cut"><iframe title="…" src="https://www.youtube-nocookie.com/embed/M7lc1UVf-VE?start=90" …></iframe></div><figcaption>Pie</figcaption></figure>
  ```
- **En el gestor**, un archivo por componente en `admin/componentes/`. `comun.js` tiene `CMP.registrar()`, que convierte una definición corta en un componente de Sveltia (busca la línea en el Markdown, la convierte en formulario y al revés, y genera su vista previa):
  ```js
  CMP.registrar({
    id: 'nombre', label: 'Nombre visible', icon: 'icono_material', fields: [ /* campos de Sveltia; «pie» va al <figcaption> */ ],
    leer: (atributos, pie, figura) => ({ /* valores del formulario a partir de los data-* y del <figure> ya analizado */ }),
    escribir: (valores) => ({ atributos: { /* data-* */ }, interior: '<div>…</div>' }),
    aviso: (valores) => '',          // opcional: qué falta, solo se ve en el gestor
    interiorGestor: (valores) => '', // opcional: otro interior solo para la vista previa
  });
  ```
  Para imágenes: `CMP.img(ruta, alt, { nombre: 'Malla' })` escribe un `<img>` y `CMP.imagenes(figura)` los lee como `{ src, alt, nombre… }`. En la vista previa, las imágenes recién subidas (aún sin guardar) se muestran solas.
- **En la web**: estilos en `assets/css/style.css` (sección «Componentes del texto») y la interacción en `assets/js/componentes.js` (una función por componente en `tipos.nombre`, más el visor de imágenes). Lo carga `_layouts/post.html`, y también `admin/index.html` para que la vista previa (`vista-previa/entrada.js`) funcione igual que la web.

**Añadir un componente**: crear `admin/componentes/nombre.js` copiando el más parecido (`youtube.js` para un enlace, `rejilla.js` para una lista de imágenes, `comparar.js` para varios ajustes), añadir su `<script>` en `admin/index.html` (después de `comun.js`), su id en `editor_components` del campo `body` en `admin/config.yml`, sus estilos y, si es interactivo, su `tipos.nombre` en `assets/js/componentes.js`.

Las imágenes con pie que inserta el propio gestor (botón de imagen) se guardan como `<figure><img><figcaption>` y también tienen estilo.

## Modo desarrollo (ver la web en local)
GitHub Pages construye la web sola en cada `push`, así que esto solo hace falta para probar cambios antes de subirlos. Se necesita Ruby (con Bundler) y las herramientas para compilar algunas gemas.

### Con mise (lo más rápido)
[mise](https://mise.jdx.dev) instala la versión de Ruby del proyecto (3.3, la misma que usa la publicación) sin tocar la del sistema, y trae las órdenes habituales como tareas. Todo está en `mise.toml`.
```bash
mise trust && mise install   # la primera vez: acepta mise.toml e instala Ruby 3.3
mise run setup               # instala las gemas en vendor/bundle (una vez, o tras cambiar el Gemfile)
mise run serve               # http://localhost:4000 con recarga automática
```
Otras tareas (`mise tasks` las lista):

| Tarea | Qué hace |
|---|---|
| `mise run drafts` | Como `serve`, mostrando también los borradores de `_drafts/` |
| `mise run build` | Genera la web en `_site/` sin servidor |
| `mise run check-links` | Genera la web y comprueba que no haya enlaces internos rotos |
| `mise run update` | Actualiza Jekyll y los plugins a la versión que use GitHub Pages ahora |

mise compila Ruby al instalarlo, así que en Linux/WSL hacen falta antes las herramientas de compilación: `sudo apt install build-essential libssl-dev libyaml-dev zlib1g-dev libffi-dev`. Los avisos y notas del paso 3 también valen aquí.

Sin mise, los pasos a mano:

### 1. Instalar Ruby
**Linux / WSL (Debian, Ubuntu)**
```bash
sudo apt update
sudo apt install ruby-full ruby-bundler build-essential zlib1g-dev libssl-dev pkg-config
```
- `ruby-bundler`: en Debian el comando `bundle` va en un paquete aparte; sin él aparece `command not found: bundle`.
- `libssl-dev` y `pkg-config`: la gema `openssl` (dependencia de `github-pages`) se compila al instalarla; sin ellos falla con `OpenSSL library could not be found`.

**macOS** (con [Homebrew](https://brew.sh); el Ruby que trae el sistema es antiguo)
```bash
brew install ruby
echo 'export PATH="$(brew --prefix ruby)/bin:$PATH"' >> ~/.zshrc && source ~/.zshrc
```

**Windows**: instalar [RubyInstaller](https://rubyinstaller.org/downloads/) en su versión *Ruby+Devkit* (3.3) y, al terminar, aceptar el paso `ridk install` (opción 3, MSYS2 y MINGW). También funciona usar WSL y seguir los pasos de Linux.

Comprobar: `ruby -v` (3.x) y `bundle -v`.

### 2. Instalar las dependencias (una vez)
Desde la carpeta del repositorio:
```bash
bundle config set --local path vendor/bundle   # las gemas se quedan en el proyecto, sin sudo
bundle install
```
Si se lanza `bundle install` sin la primera línea, intenta escribir en la carpeta del sistema y falla con `Bundler::PermissionError ... /var/lib/gems`. Basta con ejecutar la línea `bundle config` y repetir.

El `Gemfile` usa la gema `github-pages`, que instala exactamente la misma versión de Jekyll y de los plugins que usa GitHub Pages. Las carpetas `vendor/` y `.bundle/` y el `Gemfile.lock` no se suben al repositorio.

### 3. Arrancar la web
```bash
bundle exec jekyll serve --livereload
```
Abrir <http://localhost:4000>. La página se recarga sola al guardar cualquier archivo. Detener con `Ctrl+C`.

- Jekyll está instalado dentro del proyecto, no en el sistema: siempre `bundle exec jekyll ...`. Escribir solo `jekyll` da `command not found: jekyll`.
- Los cambios en `_config.yml` **no** se recargan: hay que parar y volver a arrancar.
- `--drafts` muestra también los borradores de `_drafts/`.
- `bundle exec jekyll build` solo genera la web en `_site/`, sin servidor.
- Avisos normales que se pueden ignorar: `To use retry middleware with Faraday v2.0+, install faraday-retry gem`, `GitHub Metadata: No GitHub API authentication could be found` y, en WSL, el de que la regeneración automática puede no funcionar en Windows (sí funciona si el repositorio está dentro de Linux, p. ej. en `~/code`, y no en `/mnt/c`).
- Para actualizar a la versión que use GitHub Pages en cada momento: `bundle update github-pages`.

## Campos de cada entrada
`title`, `date`, `published`, `author`, `image`, `image_alt`, `description` (corta, se ve en la bitácora), `resumen` (amplia, dentro de la entrada) y `tags` (hashtags). Opcionales: `youtube` y `sketchfab` (el enlace del modelo tal cual, `https://sketchfab.com/3d-models/nombre-ID`, o solo el ID; el visor se adapta al ancho y en móvil es más alto para poder girar el modelo). `published: false` deja la entrada como borrador. La declaración de uso de IA va en el pie de todas las páginas.

## Interfaz
Tres temas (Oscuro, Claro y Neón) que se guardan en el navegador. Incluye una rejilla que se ilumina bajo el cursor, un botón flotante para ir arriba o abajo, desplazamiento suave en los enlaces internos, migas de pan y navegación anterior/siguiente (también con las flechas del teclado).

## Normas de contenido
La bitácora es pública. No incluye resultados concretos, tablas, parámetros, herramientas propias ni nombres de personas, entidades, obras o colaboradores.
