'use strict';
(() => {
  const menu = document.querySelector('.panel-menu');
  if (!menu) return;
  for (const tabla of document.querySelectorAll('main table')) {
    if (tabla.closest('.scroll')) continue;
    const contenedor = document.createElement('div');
    contenedor.className = 'scroll';
    tabla.before(contenedor);
    contenedor.append(tabla);
  }
  const boton = document.querySelector('.menu-movil');
  const cerrar = () => {
    document.body.classList.remove('menu-abierto');
    boton?.setAttribute('aria-expanded', 'false');
  };
  boton?.addEventListener('click', () => {
    const abierto = document.body.classList.toggle('menu-abierto');
    boton.setAttribute('aria-expanded', String(abierto));
  });
  document.querySelector('.fondo-menu')?.addEventListener('click', cerrar);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrar();
  });
  const iconos = {
    '/dashboard': 'panel',
    '/pos': 'venta',
    '/catalogo': 'pan',
    '/inventario': 'caja',
    '/insumos': 'caja',
    '/pedidos': 'pedido',
    '/taller': 'horno',
    '/cuentas-cobrar': 'moneda',
    '/devoluciones': 'volver',
    '/delivery': 'camion',
    '/gastos': 'moneda',
    '/reportes/exportacion': 'grafico',
    '/libro-mayor': 'grafico',
    '/sobrantes': 'pan',
    '/jornadas': 'horno',
    '/promociones': 'etiqueta',
    clientes: 'personas',
    usuarios: 'personas',
    proveedores: 'camion',
    cajas: 'moneda',
    ventas: 'venta',
    recetas: 'receta',
    compras: 'caja',
    comprobantes: 'documento',
    series: 'documento',
    categorias: 'etiqueta',
    unidades: 'regla',
    configuracion: 'ajustes',
    empresa: 'tienda',
    tributacion: 'moneda',
  };
  const trazos = {
    panel: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    venta: 'M3 4h2l3 12h10l3-9H6 M9 20h.01 M18 20h.01',
    pan: 'M5 17c-3 0-4-4-2-6l8-7c3-3 8-1 8 3 3 0 4 4 1 6l-9 7c-3 2-6 0-6-3 M8 9l3 3 M12 6l3 3 M6 12l3 3',
    caja: 'M3 7l9-4 9 4-9 5-9-5v12l9 3 9-3V7 M12 12v10 M8 5l9 5',
    personas:
      'M16 21v-3a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v3 M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 3a4 4 0 0 1 0 8 M22 21v-3a4 4 0 0 0-3-4',
    documento: 'M14 2H5v20h14V7l-5-5v5h5 M8 12h8 M8 16h8',
    moneda: 'M12 2v20 M17 6H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H6',
    pedido: 'M5 3h14v19l-3-2-4 2-4-2-3 2V3 M8 7h8 M8 11h8 M8 15h5',
    horno: 'M3 8h18v14H3z M7 12h10v6H7z M6 4h.01 M12 4h.01 M18 4h.01',
    receta: 'M5 3h14v19H5z M8 6h8 M8 10h8 M8 14h4',
    camion:
      'M2 5h12v13H2z M14 10h5l3 4v4h-8 M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M18 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
    grafico: 'M3 3v18h18 M7 16v-5 M12 16V7 M17 16V4',
    etiqueta: 'M3 3h8l10 10-8 8L3 11V3 M7 7h.01',
    regla: 'M3 17L17 3l4 4L7 21z M7 13l3 3 M11 9l3 3 M15 5l3 3',
    ajustes: 'M4 6h16 M4 12h16 M4 18h16 M8 3v6 M16 9v6 M10 15v6',
    tienda: 'M3 10v11h18V10 M2 10l3-8h14l3 8 M8 21v-7h8v7 M2 10h20',
    volver: 'M9 5l-6 6 6 6 M3 11h12a6 6 0 0 1 0 12',
  };
  function icono(nombre) {
    const span = document.createElement('span');
    span.className = 'nav-icon';
    span.setAttribute('aria-hidden', 'true');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [k, v] of Object.entries({
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }))
      svg.setAttribute(k, v);
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', trazos[nombre] || trazos.ajustes);
    svg.append(path);
    span.append(svg);
    return span;
  }
  const principales = [...menu.querySelectorAll('nav a')];
  const enlaces = [...menu.querySelectorAll('#secciones-disponibles a')];
  const mismaRuta = (a, b) =>
    a.pathname === b.pathname &&
    a.searchParams.get('modulo') === b.searchParams.get('modulo');
  const actualUrl = new URL(location.href);
  const directaActiva = (u) =>
    !u.pathname.startsWith('/area/') &&
    (mismaRuta(u, actualUrl) ||
      (u.pathname !== '/dashboard' &&
        actualUrl.pathname.startsWith(u.pathname + '/')));
  const seccion = enlaces.find((a) => {
    const u = new URL(a.href);
    return (
      mismaRuta(u, actualUrl) ||
      (u.pathname != '/gestion' &&
        actualUrl.pathname.startsWith(u.pathname + '/'))
    );
  });
  const area = seccion?.closest('[data-area]')?.dataset.area;
  Object.assign(iconos, {
    '/area/ventas': 'venta',
    '/area/productos': 'pan',
    '/area/produccion': 'horno',
    '/area/control': 'grafico',
    '/area/empresa': 'tienda',
  });
  for (const a of principales) {
    const u = new URL(a.href);
    const directa = principales.some((a) => directaActiva(new URL(a.href)));
    const activa =
      directaActiva(u) ||
      mismaRuta(u, actualUrl) ||
      (!directa && area && u.pathname === '/area/' + area);
    if (activa) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
    a.prepend(icono(iconos[u.pathname] || 'ajustes'));
    a.addEventListener('click', cerrar);
  }
  for (const a of enlaces) {
    const u = new URL(a.href);
    a.prepend(
      icono(iconos[u.searchParams.get('modulo') || u.pathname] || 'ajustes'),
    );
    const actual =
      u.pathname + u.search === location.pathname + location.search;
    if (actual) {
      a.setAttribute('aria-current', 'page');
      if (a.closest('details')) a.closest('details').open = true;
    } else a.removeAttribute('aria-current');
    a.addEventListener('click', cerrar);
  }
  if (area && !location.pathname.startsWith('/area/')) {
    const contenedor = document.querySelector('#contenido-principal');
    const origen = principales.find(
      (a) => new URL(a.href).pathname === '/area/' + area,
    );
    if (contenedor && origen) {
      const volver = document.createElement('a');
      volver.className = 'volver-area';
      volver.href = origen.href;
      volver.textContent = '← ' + origen.textContent.trim();
      contenedor.prepend(volver);
    }
  }
  const fecha = document.querySelector('.barra-fecha');
  if (fecha)
    fecha.textContent = new Intl.DateTimeFormat('es-PE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date());
  const avatar = document.querySelector('.panel-avatar');
  if (avatar)
    avatar.textContent = (menu.dataset.usuario || 'U')
      .slice(0, 2)
      .toUpperCase();
  const atajos = document.querySelector('#atajos-dashboard');
  if (atajos)
    for (const [ruta, titulo] of [
      ['/pos', 'Nueva venta'],
      ['/catalogo', 'Ver productos'],
      ['/inventario', 'Ver inventario'],
      ['/taller', 'Ver producción'],
      ['/gestion?modulo=clientes', 'Registrar cliente'],
      ['/gestion?modulo=cajas', 'Administrar caja'],
      ['/gestion?modulo=asistente', 'Del almacén al mostrador'],
    ]) {
      const original = enlaces.find(
        (a) => new URL(a.href).pathname + new URL(a.href).search === ruta,
      );
      if (!original) continue;
      const a = original.cloneNode(true);
      a.textContent = '';
      a.className = 'atajo';
      a.append(
        original.querySelector('.nav-icon').cloneNode(true),
        document.createTextNode(titulo),
      );
      a.removeAttribute('aria-current');
      atajos.append(a);
    }
  const dialog = document.querySelector('#buscar-modulos'),
    entrada = document.querySelector('#buscar-modulo-texto'),
    resultados = document.querySelector('#buscar-modulo-resultados');
  if (!dialog || !entrada) return;
  const normalizar = (t) =>
    t
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();
  const buscar = () => {
    resultados.replaceChildren();
    for (const a of enlaces.filter((a) =>
      normalizar(a.textContent).includes(normalizar(entrada.value)),
    )) {
      const copia = a.cloneNode(true);
      copia.removeAttribute('aria-current');
      resultados.append(copia);
    }
    if (!resultados.children.length) {
      const p = document.createElement('p');
      p.className = 'vacio-bonito';
      p.textContent = 'No se encontraron secciones con ese nombre.';
      resultados.append(p);
    }
  };
  document.querySelector('#abrir-buscador')?.addEventListener('click', () => {
    buscar();
    dialog.showModal();
    entrada.focus();
  });
  entrada.addEventListener('input', buscar);
  document
    .querySelector('#cerrar-buscador')
    ?.addEventListener('click', () => dialog.close());
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      buscar();
      dialog.showModal();
      entrada.focus();
    }
  });
})();
