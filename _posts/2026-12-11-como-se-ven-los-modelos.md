---
title: "Cómo se ven los modelos 3D en esta bitácora"
date: 2026-12-11 18:00:00 +0100
author: "Alejandro Baeza"
image: /assets/img/posts/2026-12-11-anfora-textura.webp
image_alt: "Ánfora de terracota generada por ordenador, con bandas de meandro negras, sobre una rejilla oscura"
description: "Una guía rápida de las herramientas visuales de la bitácora: comparar imágenes, versiones, galerías y notas, con un ánfora de prueba."
resumen: "A partir de ahora las entradas van a tener más imágenes que se pueden tocar: comparar un antes y un después, pasar de la nube de puntos al modelo texturizado o señalar detalles. Para estrenarlo, un ánfora de prueba hecha por ordenador, que no es una pieza real ni tiene nada que ver con la investigación."
tags: [diario, fotogrametria, optimizacion, bitacora]
---

En una tesis sobre modelos 3D, contar las cosas solo con texto se queda corto. Así que la bitácora estrena unas cuantas formas de enseñar imágenes que se pueden tocar. Para probarlas he usado un ánfora de prueba hecha por ordenador: no es una pieza real ni sale de la investigación, solo sirve para enseñar cómo funciona cada cosa.

## Las fases de un modelo

Una digitalización no pasa de la foto al modelo final de golpe. Primero hay una nube de puntos, luego una malla, después la superficie, y al final la textura con el color. Con los botones de encima se puede saltar de una fase a otra sin perder el sitio:

<figure data-cmp="versiones"><div class="cmp-versiones"><img src="/assets/img/posts/2026-12-11-anfora-nube.webp" alt="Ánfora formada solo por puntos dorados" data-nombre="Nube de puntos" loading="lazy"><img src="/assets/img/posts/2026-12-11-anfora-alambre.webp" alt="Ánfora como malla de alambre gris" data-nombre="Malla" loading="lazy"><img src="/assets/img/posts/2026-12-11-anfora-gris.webp" alt="Ánfora gris lisa, sin color" data-nombre="Superficie" loading="lazy"><img src="/assets/img/posts/2026-12-11-anfora-normales.webp" alt="Ánfora en tonos azules, rosas y verdes según la orientación de la superficie" data-nombre="Normales" loading="lazy"><img src="/assets/img/posts/2026-12-11-anfora-textura.webp" alt="Ánfora de terracota con bandas de meandro negras" data-nombre="Textura" loading="lazy"></div><figcaption>Las fases de una digitalización, sobre el mismo objeto y desde el mismo punto de vista.</figcaption></figure>

Las «normales», por cierto, son ese arcoíris raro: cada color indica hacia dónde mira la superficie. Sirven para ver si la malla tiene bultos o agujeros que con el color no se notan.

## Comparar sin perderse

Cuando dos imágenes son casi iguales, ponerlas una al lado de otra obliga a ir y venir con la vista. Es más fácil ponerlas una encima de otra y mover la línea que las separa. Basta con pasar el ratón por encima (o el dedo en el móvil); si nadie la toca, la línea se mueve sola, despacio.

<figure data-cmp="comparar" data-modo="horizontal" data-posicion="50"><div class="cmp-comparar"><img src="/assets/img/posts/2026-12-11-anfora-danada.webp" alt="Escaneada" data-etiqueta="Escaneada" loading="lazy"><img src="/assets/img/posts/2026-12-11-anfora-textura.webp" alt="Reconstruida" data-etiqueta="Reconstruida" loading="lazy"></div><figcaption>La misma pieza con los desconchones y grietas del escaneo y con la decoración completada digitalmente.</figcaption></figure>

No siempre conviene cortar en vertical. Para ver cuánto se puede simplificar una malla sin que cambie la forma, un corte en diagonal se lee mejor:

<figure data-cmp="comparar" data-modo="angulo" data-angulo="30" data-posicion="50"><div class="cmp-comparar"><img src="/assets/img/posts/2026-12-11-anfora-alta.webp" alt="Alta resolución" data-etiqueta="Alta resolución" loading="lazy"><img src="/assets/img/posts/2026-12-11-anfora-baja.webp" alt="Optimizada" data-etiqueta="Optimizada" loading="lazy"></div><figcaption>Miles de polígonos frente a unos pocos cientos. El botón de la esquina cambia el tipo de corte.</figcaption></figure>

Y a veces lo que interesa es fundir una imagen con la otra, como un fundido de cine:

<figure data-cmp="comparar" data-modo="fundido" data-posicion="20"><div class="cmp-comparar"><img src="/assets/img/posts/2026-12-11-anfora-nube.webp" alt="Nube de puntos" data-etiqueta="Nube de puntos" loading="lazy"><img src="/assets/img/posts/2026-12-11-anfora-gris.webp" alt="Superficie" data-etiqueta="Superficie" loading="lazy"></div><figcaption>De los puntos a la superficie: pasa el ratón de izquierda a derecha.</figcaption></figure>

El botón de la esquina de cada comparación permite cambiar el tipo de corte, por si alguien prefiere verlo de otra forma.

## Varias vistas

Para enseñar una pieza desde varios ángulos, una galería que se desliza:

<figure data-cmp="galeria" data-proporcion="16-9"><div class="cmp-galeria"><div class="cmp-diapo"><img src="/assets/img/posts/2026-12-11-anfora-vista-frente.webp" alt="Ánfora vista de frente" loading="lazy"><p class="cmp-diapo-pie">Frente</p></div><div class="cmp-diapo"><img src="/assets/img/posts/2026-12-11-anfora-vista-perfil.webp" alt="Ánfora vista de perfil, con un asa delante" loading="lazy"><p class="cmp-diapo-pie">Perfil</p></div><div class="cmp-diapo"><img src="/assets/img/posts/2026-12-11-anfora-vista-cenital.webp" alt="Ánfora vista desde arriba, se ve la boca" loading="lazy"><p class="cmp-diapo-pie">Desde arriba</p></div><div class="cmp-diapo"><img src="/assets/img/posts/2026-12-11-anfora-vista-detalle.webp" alt="Detalle del cuello y el arranque del asa" loading="lazy"><p class="cmp-diapo-pie">Detalle del cuello</p></div></div><figcaption>Cuatro vistas de la misma pieza. Desliza, usa las flechas o pulsa una imagen para verla en grande.</figcaption></figure>

O todas a la vez, en fila, cuando lo importante es la secuencia:

<figure data-cmp="rejilla" data-columnas="4"><div class="cmp-rejilla"><img src="/assets/img/posts/2026-12-11-anfora-nube.webp" alt="Nube de puntos" loading="lazy"><img src="/assets/img/posts/2026-12-11-anfora-alambre.webp" alt="Malla" loading="lazy"><img src="/assets/img/posts/2026-12-11-anfora-normales.webp" alt="Normales" loading="lazy"><img src="/assets/img/posts/2026-12-11-anfora-textura.webp" alt="Textura" loading="lazy"></div><figcaption>Del escaneo al modelo final, de un vistazo.</figcaption></figure>

## Señalar detalles

Y para explicar una zona concreta, puntos con notas encima de la imagen:

<figure data-cmp="anotaciones"><div class="cmp-anotaciones"><img src="/assets/img/posts/2026-12-11-anfora-textura.webp" alt="Ánfora de terracota con decoración en negro" loading="lazy"><span class="cmp-punto" style="left:41.5%;top:22%">1</span><span class="cmp-punto" style="left:50%;top:12%">2</span><span class="cmp-punto" style="left:51%;top:64%">3</span><span class="cmp-punto" style="left:47.8%;top:92%">4</span></div><ol class="cmp-notas"><li data-x="41.5" data-y="22"><b>Asa</b> <span>Las piezas finas y huecas son las que peor salen en fotogrametría: suelen necesitar más fotos o retoque.</span></li><li data-x="50" data-y="12"><b>Cuello</b> <span>Zona estrecha y con mucho detalle pintado: aquí la textura importa más que la geometría.</span></li><li data-x="51" data-y="64"><b>Banda de meandro</b> <span>La decoración vive en la textura. La malla puede ser mucho más sencilla sin que se note.</span></li><li data-x="47.8" data-y="92"><b>Pie</b> <span>La base casi nunca se ve: es de los primeros sitios donde se pueden ahorrar polígonos.</span></li></ol><figcaption>Pulsa los puntos para leer las notas.</figcaption></figure>

<figure data-cmp="sketchfab" data-id="79a3902f37f2482c97520f3f19e419ab"><div class="embed cut"><iframe title="Y cuando hace falta girarlo de verdad, un visor 3D." src="https://sketchfab.com/models/79a3902f37f2482c97520f3f19e419ab/embed?ui_theme=dark&amp;dnt=1" allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen loading="lazy"></iframe></div><figcaption>Y cuando hace falta girarlo de verdad, un visor 3D.</figcaption></figure>

## Lo que viene

Con esto ya puedo enseñar el proceso sin tener que escribir tres párrafos por cada imagen. Las próximas entradas lo usarán con material de verdad, siempre dentro de lo que se puede contar.
