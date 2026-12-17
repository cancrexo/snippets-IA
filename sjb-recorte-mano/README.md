# sjb-recorte-mano

Borde irregular, como recortado a mano, en los cuatro lados de una foto o un vídeo. Solo CSS, sin dependencias. La onda es la misma en los cuatro lados; las esquinas salen de cruzar dos lados.

Para probarlo, abre `demo.html` en el navegador.

## Cómo se incluye

Copia el CSS dentro de la hoja que el proyecto ya carga. No hace falta un fichero nuevo ni otra etiqueta. Marca el origen:

```css
/* sjb-recorte-mano, 2026-12-17 */
```

No tiene dependencias ni preprocesador.

La demo, para abrirse sola, sí enlaza `recorte-mano.css` con una ruta relativa.

## Uso

La clase `sjb-recorte` vale de dos formas.

En el propio medio (`img`, `video` o `picture`):

```html
<img class="sjb-recorte" src="foto.jpg" alt="Patio">
```

```html
<video class="sjb-recorte" src="patio.mp4" autoplay muted loop playsinline></video>
```

```html
<picture class="sjb-recorte">
    <source srcset="foto.webp" type="image/webp">
    <img src="foto.jpg" alt="Patio">
</picture>
```

En un contenedor (`figure`, `div`, `span` u otro). El borde llega a los `img` y `video` de dentro, no al contenedor ni al pie:

```html
<figure class="sjb-recorte">
    <img src="foto.jpg" alt="Patio">
    <figcaption>Patio interior</figcaption>
</figure>
```

```html
<div class="sjb-recorte">
    <video src="patio.mp4" autoplay muted loop playsinline></video>
</div>
```

En un `picture`, la máscara va en el `img` de dentro: el `picture` no pinta los píxeles. Es la misma regla que para cualquier contenedor. Hay un solo bloque: no se duplica la máscara.

## Grosor

El defecto es 8 px, en `.sjb-recorte`. Para cambiarlo, redefine `--sjb-recorte-grosor` en ese elemento, en el CSS del proyecto y después del snippet. La profundidad de la máscara se recalcula en la foto o el vídeo: no hace falta tocar otra variable.

```css
.foto-suelta {
    --sjb-recorte-grosor: 12px;
}
```

```html
<img class="sjb-recorte foto-suelta" src="foto.jpg" alt="Patio">
```

Si la clase está en el contenedor, el grosor puesto ahí vale para los medios de dentro. Un medio puede llevar otro grosor: la variable se hereda y, si ese medio la redefine, su borde usa el suyo.

El grosor escala la onda entera. No es un borde CSS que se pueda pintar de otro color: es un recorte del propio contenido.

## Limitaciones

- La máscara recorta el contenido. No la combines con `box-shadow` ni con `border` en el mismo elemento: el borde sigue siendo recto y la sombra no acompaña el corte, o la máscara se los come. La sombra va en el contenedor, con `filter: drop-shadow`, que sigue el alfa ya recortado:

```html
<figure style="filter: drop-shadow(0 8px 12px rgb(36 24 22 / 25%))">
    <img class="sjb-recorte" src="foto.jpg" alt="Patio">
</figure>
```

- Los controles nativos del `video` también se recortan si la máscara está en ese mismo elemento, porque forman parte de su pintura.
- El recorte es el mismo en los cuatro lados y de ancho fijo. No hay un grosor por lado ni una onda distinta por lado. El periodo de la onda es 480 px: en un medio más estrecho se ve un trozo; en uno más ancho, la onda se repite.
- Si hay una animación de zoom, ponla en el contenido interior, no en el elemento con la máscara. Aquí la máscara está en el `img` o en el `video`: si animas ese elemento, el borde se mueve con él.
- El borde no se ve sobre fondos que no contrasten: lo que se aprecia es el fondo asomando por el corte. Hace falta un fondo distinto del borde de la foto o del vídeo.

## Navegadores

Chrome, Edge, Safari y Firefox actuales. Van las propiedades estándar y, delante, el prefijo `-webkit-` (`-webkit-mask-image`, posición, repetición, tamaño y `-webkit-mask-composite: source-in`). Sin `crispEdges`: el antialiasing del navegador suaviza la onda.
