# sjb-confirm

Confirmación con promesa sobre el `<dialog>` nativo. `sjbConfirm` abre un diálogo con dos botones y devuelve `true` o `false`. El diálogo se crea al abrir y se quita del DOM al cerrar.

Para probarlo, abre `demo.html` en el navegador.

## Cómo se incluye

Copia el CSS dentro de la hoja que el proyecto ya carga, y el JS dentro del script que ya carga. No hace falta un fichero nuevo ni otra etiqueta. Marca el origen:

```css
/* sjb-confirm, 2026-12-11 */
```

```js
/* sjb-confirm, 2026-12-11 */
```

`sjbConfirm` queda en `window`. El trozo puede ir en cualquier punto del script, también dentro de un envoltorio, y si ya existe una copia se usa la primera. Sin `export` y sin `type="module"`. No tiene dependencias. La fuente la pone el proyecto.

La demo, para abrirse sola, sí enlaza `confirm.css` y `confirm.js` con rutas relativas.

## Uso

Forma simple. La cadena es el texto y no hay título:

```js
sjbConfirm('¿Borrar esta entrada?').then((aceptado) => {
    if (aceptado) {
        borrar();
    }
});
```

Forma completa:

```js
const aceptado = await sjbConfirm({
    titulo: 'Borrar la entrada',
    texto: 'Se quita de la lista. No se puede deshacer.',
    aceptar: 'Borrar',
    cancelar: 'Conservar',
    peligro: true
});
```

Aceptar resuelve `true`. El botón cancelar, Escape o un clic en el fondo resuelven `false`.

Si se llama otra vez mientras el diálogo sigue abierto, la segunda espera a que cierre el primero. No hay dos diálogos a la vez.

## Opciones

| Opción | Por defecto | Qué hace |
| --- | --- | --- |
| `titulo` | (ninguno) | Encabezado. Si no se pasa, no se pinta |
| `texto` | la cadena, si el argumento es una cadena | Cuerpo. Un `\n` hace un salto de línea |
| `aceptar` | `Aceptar` | Rótulo del botón que resuelve `true` |
| `cancelar` | `Cancelar` | Rótulo del botón que resuelve `false` |
| `peligro` | `false` | El botón de aceptar se pinta como acción destructiva y el foco inicial va a cancelar |

`peligro` solo cambia el diálogo cuando vale exactamente `true`.

## Variables

Están en `.sjb-confirm`. Para cambiarlas, redefínelas sobre esa misma clase, en el CSS del proyecto, después del snippet. Una variable puesta en un padre no llega: la clase ya trae el valor.

| Variable | Por defecto | Qué pinta |
| --- | --- | --- |
| `--sjb-confirm-fondo` | `#fff` | Fondo de la caja y del botón cancelar |
| `--sjb-confirm-texto` | `#1d2327` | Texto y rótulo del botón cancelar |
| `--sjb-confirm-acento` | `#2271b1` | Botón de aceptar y anillo de foco |
| `--sjb-confirm-peligro` | `#d63638` | Botón de aceptar cuando `peligro` es `true`, y su anillo de foco |
| `--sjb-confirm-radio` | `0.25rem` | Radio de la caja y de los botones |
| `--sjb-confirm-ancho` | `28rem` | Ancho del diálogo |

El texto de los botones de aceptar y de peligro es blanco, fijo. Con el acento y el rojo por defecto se lee bien encima.

## Teclado y accesibilidad

Tab se queda dentro del diálogo: lo hace el navegador al abrirlo con `showModal()`. Enter activa el botón que tiene el foco. No hay un listener de teclado para Enter.

Sin `peligro`, el foco inicial está en aceptar, así que Enter acepta. Con `peligro`, el foco inicial está en cancelar, así que Enter cancela. Escape cierra y devuelve `false`: es el `cancel` nativo, con `returnValue` vacío, y el snippet no lo intercepta.

Al abrir se guarda el elemento que tenía el foco y al cerrar se le devuelve, si sigue en el documento.

Si hay título, `aria-labelledby` apunta al título y `aria-describedby` al texto. Si no hay título y sí hay texto, `aria-labelledby` apunta al párrafo del texto y no hay `aria-describedby`. Los ids salen de un contador interno (`sjb-confirm-1-titulo`, `sjb-confirm-1-texto`, …). Título, texto y rótulos se escriben con `textContent`.

## Dentro del escritorio de WordPress

En `wp-admin`, `buttons.css` pinta los elementos con clase `button`: fondo, borde, sombra, altura mínima, `line-height`, margen y un anillo de foco en `:focus`. `forms.css` además ajusta los `button`. El snippet repone esas propiedades en los botones del diálogo.

El selector es `button.sjb-confirm__boton` dentro de `.sjb-confirm`. Gana a `.wp-core-ui .button` y, en `:focus`, a `.wp-core-ui .button:focus`, sin `!important`.

## Limitaciones

- No hay tercer botón. La promesa devuelve siempre un booleano, nunca una cadena.
- El texto es texto plano. Las etiquetas HTML se ven tal cual: no se interpretan.
- Hace falta un navegador con `<dialog>` y `showModal()` (los actuales, desde 2022). No hay polyfill.
- Si el texto no cabe en la ventana, el diálogo modal hace scroll. El tope de alto lo pone el navegador.
- Dos versiones distintas en la misma página: gana la que se carga primero.
- El anillo de foco usa `:focus-visible`. Quien navegue con ratón no lo ve; con teclado, sí.
