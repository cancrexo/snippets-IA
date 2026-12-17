/*
 * sjb-masonry
 * Masonry ligero en orden por filas: rejilla CSS y un ResizeObserver.
 * Una sola función pública, sjbMasonry, para pegarla en el JS del proyecto.
 * Autor: Daniel "Cancrexo" Prol <cancrexo@gmail.com>
 * Fecha: 2026-12-17
 */

window.sjbMasonry = window.sjbMasonry || (() => {
    const vinculados = new WeakMap();
    const esperando = new WeakSet();

    const contenedoresDe = (selector) => {
        if (typeof selector === 'string') {
            if (selector.trim() === '') {
                return [];
            }
            try {
                return Array.prototype.slice.call(document.querySelectorAll(selector));
            } catch (errorSelector) {
                return [];
            }
        }
        if (selector instanceof Element) {
            return [selector];
        }
        if (selector && typeof selector.length === 'number') {
            return Array.prototype.filter.call(selector, (nodo) => nodo instanceof Element);
        }
        return [];
    };

    const hijosDe = (contenedor, selector) => {
        if (!selector) {
            return Array.prototype.filter.call(contenedor.children, (nodo) => nodo.nodeType === 1);
        }
        try {
            return Array.prototype.slice.call(contenedor.querySelectorAll(selector));
        } catch (errorSelector) {
            return [];
        }
    };

    const recalcular = (contenedor) => {
        const estado = vinculados.get(contenedor);
        if (!estado) {
            return;
        }
        const opciones = estado.opciones;
        const estilo = getComputedStyle(contenedor);
        const fila = parseFloat(estilo.getPropertyValue('grid-auto-rows'))
            || parseFloat(estilo.getPropertyValue('--sjb-masonry-fila'))
            || 4;
        const hueco = parseFloat(estilo.columnGap) || 0;
        if (!(fila > 0)) {
            return;
        }

        hijosDe(contenedor, opciones.selectorElementos).forEach((hijo) => {
            let img = null;
            try {
                img = hijo.querySelector(opciones.selectorImagen);
            } catch (errorSelector) {
                hijo.style.gridRowEnd = '';
                return;
            }
            if (!img) {
                hijo.style.gridRowEnd = '';
                return;
            }

            let relacion = 0;
            const anchoAttr = parseFloat(img.getAttribute('width'));
            const altoAttr = parseFloat(img.getAttribute('height'));
            if (anchoAttr > 0 && altoAttr > 0) {
                relacion = altoAttr / anchoAttr;
            } else if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                relacion = img.naturalHeight / img.naturalWidth;
            } else if (!esperando.has(img)) {
                esperando.add(img);
                img.addEventListener('load', () => {
                    esperando.delete(img);
                    recalcular(contenedor);
                }, { once: true });
            }

            const cajaImg = img.getBoundingClientRect();
            if (!(relacion > 0) || !(cajaImg.width > 0)) {
                return;
            }

            /* El hijo, con align-items: start, mide su contenido: la foto más el pie. */
            const extra = Math.max(0, hijo.getBoundingClientRect().height - cajaImg.height);
            const alto = (cajaImg.width * relacion) + extra;
            const span = Math.max(1, Math.round((alto + hueco) / fila));
            hijo.style.gridRowEnd = 'span ' + span;
        });
    };

    return function sjbMasonry(selector, opcionesUsuario) {
        const entrada = opcionesUsuario && typeof opcionesUsuario === 'object' ? opcionesUsuario : {};
        const elementos = typeof entrada.selectorElementos === 'string' ? entrada.selectorElementos.trim() : '';
        const imagen = typeof entrada.selectorImagen === 'string' && entrada.selectorImagen.trim() !== ''
            ? entrada.selectorImagen.trim()
            : 'img';
        const opciones = {
            selectorElementos: elementos,
            selectorImagen: imagen
        };

        contenedoresDe(selector).forEach((contenedor) => {
            const previo = vinculados.get(contenedor);
            if (previo) {
                previo.opciones = opciones;
                recalcular(contenedor);
                return;
            }
            vinculados.set(contenedor, { opciones: opciones });
            contenedor.classList.add('sjb-masonry', 'sjb-masonry--activo');
            recalcular(contenedor);
            const observer = new ResizeObserver(() => {
                recalcular(contenedor);
            });
            vinculados.get(contenedor).observer = observer;
            observer.observe(contenedor);
        });
    };
})();
