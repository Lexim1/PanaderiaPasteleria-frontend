'use strict';
const ui = {
  q: (selector) => document.querySelector(selector),
  node(tag, texto, clase) {
    const elemento = document.createElement(tag);
    if (texto != null) elemento.textContent = texto;
    if (clase) elemento.className = clase;
    return elemento;
  },
  async api(ruta, metodo = 'GET', cuerpo) {
    const headers = { Accept: 'application/json' };
    if (metodo !== 'GET')
      headers[ui.q('meta[name=csrf-header]').content] =
        ui.q('meta[name=csrf]').content;
    const esFormulario = cuerpo instanceof FormData;
    if (cuerpo != null && !esFormulario)
      headers['Content-Type'] = 'application/json';
    const respuesta = await fetch('/gestion/api/' + ruta, {
      method: metodo,
      headers,
      body: esFormulario
        ? cuerpo
        : cuerpo == null
          ? undefined
          : JSON.stringify(cuerpo),
    });
    if (respuesta.redirected || respuesta.status === 401) {
      throw Object.assign(new Error('Inicie sesión de nuevo para continuar.'), {
        status: 401,
      });
    }
    if (respuesta.status === 204) return null;
    const datos = await respuesta.json().catch(() => null);
    if (!respuesta.ok) {
      const detalle = datos?.errors
        ?.map((e) => e.campo + ': ' + e.mensaje)
        .join(', ');
      throw Object.assign(
        new Error(
          detalle || datos?.message || 'No se pudo realizar la operación.',
        ),
        { status: respuesta.status },
      );
    }
    if (datos == null)
      throw new Error('El servidor devolvió una respuesta incompleta.');
    return datos;
  },
  mensaje(texto = '', error = false, destino = '#aviso') {
    const nodo = ui.q(destino);
    nodo.textContent = texto;
    nodo.classList.toggle('error', error);
  },
  async ejecutar(accion, boton, destino = '#aviso') {
    if (boton) boton.disabled = true;
    ui.mensaje('', false, destino);
    try {
      return await accion();
    } catch (e) {
      ui.mensaje(e.message, true, destino);
    } finally {
      if (boton) boton.disabled = false;
    }
  },
  opciones(select, opciones, vacio) {
    const anterior = select.value;
    select.replaceChildren();
    if (vacio != null) select.add(new Option(vacio, ''));
    for (const o of opciones) select.add(new Option(o.nombre, o.id));
    if (Array.from(select.options).some((o) => o.value === anterior))
      select.value = anterior;
  },
  moneda: (importe) =>
    new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(Number(importe)),
  id: (valor) => (valor ? Number(valor) : null),
  fecha: (valor) => (valor ? valor.replace('T', ' ').slice(0, 16) : '—'),
  textoBusqueda: (valor) =>
    String(valor ?? '')
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase(),
  imagen(producto) {
    if (!producto.imagenId) {
      const categoria = ui.textoBusqueda(producto.categoria || producto.nombre);
      const tipo =
        categoria.includes('past') || categoria.includes('torta')
          ? 'pasteleria'
          : categoria.includes('bebida') || categoria.includes('cafe')
            ? 'bebida'
            : 'pan';
      const box = ui.node('div', null, 'producto-foto ' + tipo);
      box.setAttribute('aria-hidden', 'true');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 120 95');
      const path = document.createElementNS(svg.namespaceURI, 'path');
      const d =
        tipo === 'pasteleria'
          ? 'M22 48h76v36H22z M22 60c10 10 15-10 25 0s15-10 25 0 16-10 26 0 M27 48c0-23 18-30 33-27 15-3 33 4 33 27 M60 14v8 M58 12h4'
          : tipo === 'bebida'
            ? 'M30 21h54v49c0 13-54 13-54 0V21 M84 27h10c22 0 16 29-10 29 M22 86h72 M42 7v8 M57 4v10 M72 7v8'
            : 'M17 59C3 53 8 38 19 33l54-22c19-8 32 3 28 17 19 5 14 22-1 29L48 84c-18 9-34-9-31-25Z M34 27l15 17 M55 18l15 17 M18 39l15 17';
      path.setAttribute('d', d);
      path.setAttribute('fill', 'currentColor');
      path.setAttribute('fill-opacity', '.12');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '2');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      svg.append(path);
      box.append(svg);
      return box;
    }
    const img = ui.node('img');
    img.src =
      '/gestion/api/catalogo-productos/' + producto.imagenId + '/imagen';
    img.alt = '';
    img.loading = 'lazy';
    return img;
  },
};
