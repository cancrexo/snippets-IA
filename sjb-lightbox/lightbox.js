/*
 * sjb-lightbox
 * Capa ligera para galerías de fotos, sobre el <dialog> nativo.
 * Una sola función pública, sjbLightbox, para pegarla en el JS del proyecto.
 * Autor: Daniel "Cancrexo" Prol <cancrexo@gmail.com>
 * Fecha: 2026-12-17
 */

window.sjbLightbox = window.sjbLightbox || (() => {
    const RE_IMAGEN = /\.(?:jpe?g|png|webp|avif|gif)(?:[?#]|$)/i;
    const UMBRAL_PX = 50;
    const UMBRAL_EJE = 10;
    const UMBRAL_FLICK_PX = 24;
    const UMBRAL_FLICK_V = 0.45;

    const vinculados = new WeakMap();

    let dialogo = null;
    let vista = null;
    let img = null;
    let carga = null;
    let error = null;
    let btnCerrar = null;
    let btnPrev = null;
    let btnNext = null;
    let contador = null;
    let leyenda = null;

    let abierto = false;
    let contenedorActivo = null;
    let enlaceActivo = null;
    let cargaId = 0;
    let scrollGuardado = null;
    let gesto = null;
    let pulsadoEnFondo = false;

    const cadena = (valor, defecto) => {
        if (typeof valor !== 'string') {
            return defecto;
        }
        const limpio = valor.trim();
        return limpio === '' ? defecto : limpio;
    };

    const normalizar = (entrada) => {
        const o = entrada && typeof entrada === 'object' ? entrada : {};
        return {
            cerrar: cadena(o.cerrar, 'Cerrar'),
            anterior: cadena(o.anterior, 'Anterior'),
            siguiente: cadena(o.siguiente, 'Siguiente'),
            region: cadena(o.region, 'Galería de fotos'),
            contador: cadena(o.contador, '{n} / {total}'),
            mostrarContador: o.mostrarContador !== false,
            bucle: o.bucle === true,
            selectorEnlaces: cadena(o.selectorEnlaces, 'a[href]'),
            error: cadena(o.error, 'No se ha podido cargar la foto.')
        };
    };

    const contenedoresDe = (selector) => {
        if (selector === window) {
            return [];
        }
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

    const esFoto = (enlace) => {
        if (!enlace || enlace.nodeType !== 1) {
            return false;
        }
        if ((enlace.getAttribute('data-srcset') || '').trim() !== '') {
            return true;
        }
        const href = enlace.getAttribute('href') || '';
        if (href === '') {
            return false;
        }
        try {
            return RE_IMAGEN.test(new URL(href, window.location.href).pathname);
        } catch (errorUrl) {
            return RE_IMAGEN.test(href);
        }
    };

    const fotosDe = (contenedor, selector) => {
        if (!contenedor || typeof contenedor.querySelectorAll !== 'function') {
            return [];
        }
        let nodos;
        try {
            nodos = contenedor.querySelectorAll(selector || 'a[href]');
        } catch (errorSelector) {
            return [];
        }
        return Array.prototype.filter.call(nodos, esFoto);
    };

    const altDe = (enlace) => {
        const miniatura = enlace.querySelector('img');
        if (!miniatura) {
            return '';
        }
        return miniatura.getAttribute('alt') || '';
    };

    const pieDe = (enlace) => {
        const figura = enlace.closest('figure');
        if (!figura) {
            return '';
        }
        const pie = figura.querySelector(':scope > figcaption');
        return pie ? pie.textContent.trim() : '';
    };

    const opcionesDe = (contenedor) => {
        return vinculados.get(contenedor) || normalizar(null);
    };

    const crearIcono = (tipo) => {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        const trazo = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        trazo.setAttribute('fill', 'none');
        trazo.setAttribute('stroke', 'currentColor');
        trazo.setAttribute('stroke-width', '2');
        trazo.setAttribute('stroke-linecap', 'round');
        trazo.setAttribute('stroke-linejoin', 'round');
        const caminos = {
            cerrar: 'M6 6 L18 18 M18 6 L6 18',
            prev: 'M14.5 5 L7.5 12 L14.5 19',
            next: 'M9.5 5 L16.5 12 L9.5 19'
        };
        trazo.setAttribute('d', caminos[tipo]);
        svg.appendChild(trazo);
        return svg;
    };

    const crearBoton = (clase, tipo) => {
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'sjb-lightbox__btn ' + clase;
        boton.appendChild(crearIcono(tipo));
        return boton;
    };

    const bloquearScroll = () => {
        if (scrollGuardado) {
            return;
        }
        const html = document.documentElement;
        const body = document.body;
        const barra = window.innerWidth - html.clientWidth;
        const padding = parseFloat(window.getComputedStyle(body).paddingRight) || 0;
        scrollGuardado = {
            x: window.scrollX,
            y: window.scrollY,
            htmlOverflow: html.style.overflow,
            htmlScrollBehavior: html.style.scrollBehavior,
            bodyOverflow: body.style.overflow,
            bodyPosition: body.style.position,
            bodyTop: body.style.top,
            bodyLeft: body.style.left,
            bodyRight: body.style.right,
            bodyPaddingRight: body.style.paddingRight
        };
        /* position:fixed conserva el sitio; el padding repone el ancho de la barra. */
        html.style.overflow = 'hidden';
        html.style.scrollBehavior = 'auto';
        body.style.overflow = 'hidden';
        body.style.position = 'fixed';
        body.style.top = '-' + scrollGuardado.y + 'px';
        body.style.left = '0';
        body.style.right = '0';
        if (barra > 0) {
            body.style.paddingRight = (padding + barra) + 'px';
        }
    };

    const desbloquearScroll = () => {
        if (!scrollGuardado) {
            return;
        }
        const guardado = scrollGuardado;
        scrollGuardado = null;
        const html = document.documentElement;
        const body = document.body;
        html.style.overflow = guardado.htmlOverflow;
        body.style.overflow = guardado.bodyOverflow;
        body.style.position = guardado.bodyPosition;
        body.style.top = guardado.bodyTop;
        body.style.left = guardado.bodyLeft;
        body.style.right = guardado.bodyRight;
        body.style.paddingRight = guardado.bodyPaddingRight;
        window.scrollTo(guardado.x, guardado.y);
        html.style.scrollBehavior = guardado.htmlScrollBehavior;
    };

    const colocar = (x, y, animar) => {
        if (!img) {
            return;
        }
        const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        img.style.transition = animar && !reducir
            ? 'transform var(--sjb-lightbox-duracion, 0.2s) ease'
            : 'none';
        if (x === 0 && y === 0) {
            img.style.transform = '';
            return;
        }
        img.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    };

    const tragarClic = () => {
        const comer = (evento) => {
            evento.preventDefault();
            evento.stopPropagation();
            document.removeEventListener('click', comer, true);
        };
        document.addEventListener('click', comer, true);
        window.setTimeout(() => {
            document.removeEventListener('click', comer, true);
        }, 500);
    };

    const aplicarTextos = (opciones) => {
        if (!dialogo) {
            return;
        }
        dialogo.setAttribute('aria-label', opciones.region);
        btnCerrar.setAttribute('aria-label', opciones.cerrar);
        btnPrev.setAttribute('aria-label', opciones.anterior);
        btnNext.setAttribute('aria-label', opciones.siguiente);
        error.textContent = opciones.error;
    };

    const pintar = (indice, total, pie, opciones) => {
        if (opciones.mostrarContador && total > 0) {
            contador.hidden = false;
            contador.textContent = opciones.contador
                .replace(/\{n\}/g, String(indice + 1))
                .replace(/\{total\}/g, String(total));
        } else {
            contador.hidden = true;
            contador.textContent = '';
        }
        if (pie) {
            leyenda.hidden = false;
            leyenda.textContent = pie;
        } else {
            leyenda.hidden = true;
            leyenda.textContent = '';
        }
        const enBucle = opciones.bucle === true && total > 1;
        btnPrev.disabled = !enBucle && indice <= 0;
        btnNext.disabled = !enBucle && indice >= total - 1;
    };

    const precargar = (enlace) => {
        if (!enlace) {
            return;
        }
        const previa = new Image();
        const srcset = (enlace.getAttribute('data-srcset') || '').trim();
        const sizes = (enlace.getAttribute('data-sizes') || '').trim();
        if (srcset !== '') {
            previa.srcset = srcset;
            if (sizes !== '') {
                previa.sizes = sizes;
            }
        }
        previa.src = enlace.href;
    };

    const precargarVecinas = (fotos, indice, opciones) => {
        const total = fotos.length;
        if (total < 2) {
            return;
        }
        const vecinos = [];
        if (opciones.bucle === true) {
            vecinos.push(fotos[(indice - 1 + total) % total]);
            vecinos.push(fotos[(indice + 1) % total]);
        } else {
            if (indice > 0) {
                vecinos.push(fotos[indice - 1]);
            }
            if (indice < total - 1) {
                vecinos.push(fotos[indice + 1]);
            }
        }
        const vistos = new Set();
        vecinos.forEach((enlace) => {
            if (!enlace || enlace === fotos[indice] || vistos.has(enlace)) {
                return;
            }
            vistos.add(enlace);
            precargar(enlace);
        });
    };

    const mostrar = (enlace) => {
        if (!dialogo || !contenedorActivo || !enlace) {
            return;
        }
        const opciones = opcionesDe(contenedorActivo);
        const fotos = fotosDe(contenedorActivo, opciones.selectorEnlaces);
        const indice = fotos.indexOf(enlace);
        if (indice < 0) {
            return;
        }
        enlaceActivo = enlace;
        const id = ++cargaId;
        const esperado = enlace.href;
        const srcset = (enlace.getAttribute('data-srcset') || '').trim();
        const sizes = (enlace.getAttribute('data-sizes') || '').trim();
        let resuelta = false;

        img.style.transition = 'none';
        img.style.transform = '';
        img.hidden = true;
        error.hidden = true;
        carga.hidden = false;
        img.alt = altDe(enlace);
        pintar(indice, fotos.length, pieDe(enlace), opciones);

        const terminar = (ok) => {
            if (resuelta || id !== cargaId || img.src !== esperado) {
                return;
            }
            resuelta = true;
            carga.hidden = true;
            if (ok) {
                error.hidden = true;
                img.hidden = false;
                /* En caché, hidden se quita en el mismo turno y la animación
                   no vuelve a arrancar. Este reflow la relanza. */
                img.style.animationName = 'none';
                void img.offsetWidth;
                img.style.removeProperty('animation-name');
                precargarVecinas(fotos, indice, opciones);
            } else {
                img.hidden = true;
                error.hidden = false;
            }
        };

        img.onload = () => terminar(true);
        img.onerror = () => terminar(false);
        if (srcset !== '') {
            img.setAttribute('srcset', srcset);
            if (sizes !== '') {
                img.setAttribute('sizes', sizes);
            } else {
                img.removeAttribute('sizes');
            }
        } else {
            img.removeAttribute('srcset');
            img.removeAttribute('sizes');
        }
        img.src = esperado;
        /* Solo el acierto en caché: complete con ancho 0 también es «aún no»,
           y marcarlo como error se comería el load que llega después. */
        if (img.complete && img.naturalWidth > 0) {
            terminar(true);
        }
    };

    const mover = (delta) => {
        if (!contenedorActivo) {
            return false;
        }
        const opciones = opcionesDe(contenedorActivo);
        const fotos = fotosDe(contenedorActivo, opciones.selectorEnlaces);
        const indice = fotos.indexOf(enlaceActivo);
        if (indice < 0) {
            if (dialogo && dialogo.open) {
                dialogo.close();
            }
            return false;
        }
        let destino = indice + delta;
        if (opciones.bucle === true && fotos.length > 1) {
            destino = (destino + fotos.length) % fotos.length;
        } else if (destino < 0 || destino >= fotos.length) {
            return false;
        }
        mostrar(fotos[destino]);
        return true;
    };

    const puedeMover = (delta) => {
        if (!contenedorActivo || !enlaceActivo) {
            return false;
        }
        const opciones = opcionesDe(contenedorActivo);
        const fotos = fotosDe(contenedorActivo, opciones.selectorEnlaces);
        const indice = fotos.indexOf(enlaceActivo);
        if (indice < 0 || fotos.length < 2) {
            return false;
        }
        if (opciones.bucle === true) {
            return true;
        }
        const destino = indice + delta;
        return destino >= 0 && destino < fotos.length;
    };

    const alCerrar = () => {
        const volver = enlaceActivo;
        const volverX = scrollGuardado ? scrollGuardado.x : window.scrollX;
        const volverY = scrollGuardado ? scrollGuardado.y : window.scrollY;
        abierto = false;
        gesto = null;
        pulsadoEnFondo = false;
        cargaId += 1;
        enlaceActivo = null;
        contenedorActivo = null;
        if (img) {
            img.onload = null;
            img.onerror = null;
            img.style.transition = 'none';
            img.style.transform = '';
        }
        desbloquearScroll();
        /* El dialog devuelve el foco al abrir después del evento close. */
        window.setTimeout(() => {
            const html = document.documentElement;
            const previo = html.style.scrollBehavior;
            html.style.scrollBehavior = 'auto';
            window.scrollTo(volverX, volverY);
            html.style.scrollBehavior = previo;
            if (volver && typeof volver.focus === 'function' && document.contains(volver)) {
                try {
                    volver.focus({ preventScroll: true });
                } catch (errorFoco) {
                    volver.focus();
                }
            }
        }, 0);
    };

    const esFondo = (objetivo) => {
        return objetivo === dialogo || objetivo === vista;
    };

    const alPointerDown = (evento) => {
        if (!abierto || evento.button > 0) {
            return;
        }
        if (evento.target.closest && evento.target.closest('button')) {
            return;
        }
        if (vista && evento.target !== vista && !vista.contains(evento.target)) {
            return;
        }
        if (gesto || evento.isPrimary === false) {
            gesto = null;
            colocar(0, 0, false);
            tragarClic();
            return;
        }
        gesto = {
            id: evento.pointerId,
            x: evento.clientX,
            y: evento.clientY,
            dx: 0,
            dy: 0,
            t: evento.timeStamp || performance.now(),
            eje: ''
        };
    };

    const alPointerMove = (evento) => {
        if (!gesto || evento.pointerId !== gesto.id) {
            return;
        }
        gesto.dx = evento.clientX - gesto.x;
        gesto.dy = evento.clientY - gesto.y;
        const ax = Math.abs(gesto.dx);
        const ay = Math.abs(gesto.dy);
        if (!gesto.eje) {
            if (ax < UMBRAL_EJE && ay < UMBRAL_EJE) {
                return;
            }
            gesto.eje = ax > ay ? 'x' : 'y';
            /* Capturar solo cuando ya es un arrastre. Si se hace al pulsar,
               el clic posterior cae en el dialog y cierra la capa. */
            try {
                dialogo.setPointerCapture(evento.pointerId);
            } catch (errorCaptura) {
                /* El gesto sigue mientras el puntero no salga del diálogo. */
            }
        }
        if (gesto.eje === 'x') {
            const delta = gesto.dx < 0 ? 1 : -1;
            const x = puedeMover(delta) ? gesto.dx : gesto.dx * 0.35;
            colocar(x, 0, false);
        } else if (gesto.dy > 0) {
            colocar(0, gesto.dy, false);
        } else {
            colocar(0, 0, false);
        }
    };

    const alPointerFin = (evento, cancelado) => {
        if (!gesto || evento.pointerId !== gesto.id) {
            return;
        }
        const g = gesto;
        gesto = null;
        if (!g.eje) {
            return;
        }
        tragarClic();
        const ax = Math.abs(g.dx);
        const dt = Math.max((evento.timeStamp || performance.now()) - g.t, 1);
        const flick = ax >= UMBRAL_FLICK_PX && (ax / dt) >= UMBRAL_FLICK_V;

        if (cancelado) {
            colocar(0, 0, true);
            return;
        }
        if (g.eje === 'y') {
            if (g.dy >= UMBRAL_PX) {
                colocar(0, 0, false);
                dialogo.close();
            } else {
                colocar(0, 0, true);
            }
            return;
        }
        if (ax >= UMBRAL_PX || flick) {
            const delta = g.dx < 0 ? 1 : -1;
            if (mover(delta)) {
                colocar(0, 0, false);
            } else {
                colocar(0, 0, true);
            }
            return;
        }
        colocar(0, 0, true);
    };

    const alTecla = (evento) => {
        if (!abierto || !contenedorActivo) {
            return;
        }
        const opciones = opcionesDe(contenedorActivo);
        const fotos = fotosDe(contenedorActivo, opciones.selectorEnlaces);
        if (fotos.length === 0) {
            return;
        }
        if (evento.key === 'ArrowLeft') {
            evento.preventDefault();
            mover(-1);
        } else if (evento.key === 'ArrowRight') {
            evento.preventDefault();
            mover(1);
        } else if (evento.key === 'Home') {
            evento.preventDefault();
            if (fotos[0] !== enlaceActivo) {
                mostrar(fotos[0]);
            }
        } else if (evento.key === 'End') {
            evento.preventDefault();
            const ultima = fotos[fotos.length - 1];
            if (ultima !== enlaceActivo) {
                mostrar(ultima);
            }
        }
    };

    const asegurarDialogo = () => {
        if (dialogo) {
            return;
        }
        dialogo = document.createElement('dialog');
        dialogo.className = 'sjb-lightbox';

        btnCerrar = crearBoton('sjb-lightbox__btn--cerrar', 'cerrar');
        btnPrev = crearBoton('sjb-lightbox__btn--prev', 'prev');
        btnNext = crearBoton('sjb-lightbox__btn--next', 'next');

        vista = document.createElement('div');
        vista.className = 'sjb-lightbox__vista';

        img = document.createElement('img');
        img.className = 'sjb-lightbox__img';
        img.alt = '';
        img.draggable = false;
        img.hidden = true;

        error = document.createElement('p');
        error.className = 'sjb-lightbox__error';
        error.setAttribute('role', 'alert');
        error.hidden = true;

        carga = document.createElement('div');
        carga.className = 'sjb-lightbox__carga';
        carga.setAttribute('aria-hidden', 'true');
        carga.hidden = true;

        vista.appendChild(img);
        vista.appendChild(error);
        vista.appendChild(carga);

        const pie = document.createElement('div');
        pie.className = 'sjb-lightbox__pie';

        const anuncio = document.createElement('div');
        anuncio.className = 'sjb-lightbox__anuncio';
        anuncio.setAttribute('aria-live', 'polite');
        anuncio.setAttribute('aria-atomic', 'true');

        contador = document.createElement('p');
        contador.className = 'sjb-lightbox__contador';
        contador.hidden = true;

        leyenda = document.createElement('p');
        leyenda.className = 'sjb-lightbox__leyenda';
        leyenda.hidden = true;

        anuncio.appendChild(contador);
        anuncio.appendChild(leyenda);
        pie.appendChild(anuncio);

        dialogo.appendChild(btnCerrar);
        dialogo.appendChild(btnPrev);
        dialogo.appendChild(btnNext);
        dialogo.appendChild(vista);
        dialogo.appendChild(pie);

        btnCerrar.addEventListener('click', (evento) => {
            evento.stopPropagation();
            dialogo.close();
        });
        btnPrev.addEventListener('click', (evento) => {
            evento.stopPropagation();
            mover(-1);
        });
        btnNext.addEventListener('click', (evento) => {
            evento.stopPropagation();
            mover(1);
        });

        dialogo.addEventListener('cancel', (evento) => {
            /* Escape lo cierra el dialog. Si ya estamos cerrando, no hace falta más. */
            if (!abierto) {
                evento.preventDefault();
            }
        });
        dialogo.addEventListener('close', alCerrar);
        dialogo.addEventListener('keydown', alTecla);
        dialogo.addEventListener('pointerdown', alPointerDown);
        dialogo.addEventListener('pointermove', alPointerMove);
        dialogo.addEventListener('pointerup', (evento) => alPointerFin(evento, false));
        dialogo.addEventListener('pointercancel', (evento) => alPointerFin(evento, true));

        img.addEventListener('dragstart', (evento) => {
            evento.preventDefault();
        });

        /* Clic en el fondo: solo si se pulsó y se soltó en el propio hueco. */
        dialogo.addEventListener('mousedown', (evento) => {
            pulsadoEnFondo = esFondo(evento.target);
        });
        dialogo.addEventListener('click', (evento) => {
            if (pulsadoEnFondo && esFondo(evento.target)) {
                dialogo.close();
            }
            pulsadoEnFondo = false;
        });

        window.addEventListener('resize', () => {
            if (!abierto || gesto) {
                return;
            }
            colocar(0, 0, false);
        });

        document.body.appendChild(dialogo);
    };

    /* Fondo y desenfoque del contenedor. El defecto está en el diálogo,
       no en :root: si aquí no hay valor, se quita la propiedad en línea. */
    const aplicarCapa = (contenedor) => {
        if (!dialogo || !contenedor) {
            return;
        }
        const estilos = window.getComputedStyle(contenedor);
        ['--sjb-lightbox-fondo', '--sjb-lightbox-desenfoque'].forEach((nombre) => {
            const valor = estilos.getPropertyValue(nombre).trim();
            if (valor === '') {
                dialogo.style.removeProperty(nombre);
            } else {
                dialogo.style.setProperty(nombre, valor);
            }
        });
    };

    const abrir = (contenedor, enlace) => {
        if (abierto) {
            return;
        }
        asegurarDialogo();
        contenedorActivo = contenedor;
        aplicarCapa(contenedor);
        aplicarTextos(opcionesDe(contenedor));
        img.hidden = true;
        error.hidden = true;
        carga.hidden = false;
        bloquearScroll();
        abierto = true;
        try {
            dialogo.showModal();
        } catch (errorAbrir) {
            abierto = false;
            contenedorActivo = null;
            desbloquearScroll();
            return;
        }
        mostrar(enlace);
    };

    const enlacePulsado = (evento, contenedor, selector) => {
        const origen = evento.target;
        if (!origen || typeof origen.closest !== 'function') {
            return null;
        }
        let enlace;
        try {
            enlace = origen.closest(selector);
        } catch (errorSelector) {
            return null;
        }
        if (!enlace || !contenedor.contains(enlace)) {
            return null;
        }
        return enlace;
    };

    const alClic = (evento, contenedor) => {
        if (evento.button !== 0) {
            return;
        }
        if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) {
            return;
        }
        const opciones = opcionesDe(contenedor);
        const enlace = enlacePulsado(evento, contenedor, opciones.selectorEnlaces);
        if (!enlace || !esFoto(enlace)) {
            return;
        }
        evento.preventDefault();
        evento.stopPropagation();
        abrir(contenedor, enlace);
    };

    return function sjbLightbox(selector, opcionesUsuario) {
        const opciones = normalizar(opcionesUsuario);
        contenedoresDe(selector).forEach((contenedor) => {
            if (vinculados.has(contenedor)) {
                vinculados.set(contenedor, opciones);
                if (abierto && contenedorActivo === contenedor) {
                    aplicarTextos(opciones);
                    if (enlaceActivo) {
                        const fotos = fotosDe(contenedor, opciones.selectorEnlaces);
                        const indice = fotos.indexOf(enlaceActivo);
                        if (indice >= 0) {
                            pintar(indice, fotos.length, pieDe(enlaceActivo), opciones);
                        }
                    }
                }
                return;
            }
            vinculados.set(contenedor, opciones);
            contenedor.addEventListener('click', (evento) => {
                alClic(evento, contenedor);
            });
        });
    };
})();
