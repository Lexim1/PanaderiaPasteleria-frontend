'use strict';
(() => {
  const q = (s) => document.querySelector(s),
    n = (t, text, c) => {
      const e = document.createElement(t);
      if (text !== undefined) e.textContent = text;
      if (c) e.className = c;
      return e;
    };
  const moneda = (x) =>
    new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(x || 0);
  const fecha = (d) =>
    new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short' }).format(
      new Date(d + 'T12:00:00'),
    );
  const hoy = () => {
    const d = new Date();
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0'),
    ].join('-');
  };
  let primera = true,
    secuencia = 0;
  function periodo(dias) {
    const fin = hoy(),
      inicio = new Date(fin + 'T12:00:00');
    inicio.setDate(inicio.getDate() - dias + 1);
    q('#hasta-resumen').value = fin;
    q('#desde-resumen').value = [
      inicio.getFullYear(),
      String(inicio.getMonth() + 1).padStart(2, '0'),
      String(inicio.getDate()).padStart(2, '0'),
    ].join('-');
  }
  async function cargar() {
    const orden = ++secuencia,
      boton = q('#filtros-resumen [type=submit]');
    boton.disabled = true;
    q('#contenido-principal').setAttribute('aria-busy', 'true');
    const params = new URLSearchParams({
      desde: q('#desde-resumen').value,
      hasta: q('#hasta-resumen').value,
    });
    if (q('#sucursal-resumen').value)
      params.set('sucursalId', q('#sucursal-resumen').value);
    try {
      const r = await fetch('/gestion/api/dashboard?' + params, {
        headers: { Accept: 'application/json' },
      });
      if (r.redirected || r.status === 401)
        throw Error('Inicia sesión de nuevo para consultar el resumen.');
      const d = await r.json();
      if (!r.ok) throw Error(d.message || 'No se pudo cargar el resumen.');
      if (orden !== secuencia) return;
      if (primera) {
        for (const s of d.sucursales)
          q('#sucursal-resumen').add(
            new Option(s.nombre + (s.activo ? '' : ' · inactiva'), s.id),
          );
        primera = false;
      }
      q('#aviso-dashboard').textContent = '';
      q('#periodo-resumen').textContent =
        fecha(d.desde) +
        ' — ' +
        fecha(d.hasta) +
        ' · ' +
        (q('#sucursal-resumen').selectedOptions[0]?.text ||
          'Todas las sucursales');
      q('#importe-resumen').textContent = moneda(d.totales.ventas);
      q('#operaciones-resumen').textContent =
        d.totales.operaciones + ' ventas confirmadas';
      tarjetas(d);
      grafico(d.serie);
      distribucion(d);
      productos(d);
      recientes(d);
      pendientes(d);
      minimos(d);
      for (const [id, modulo] of [
        ['#bloque-mas-vendidos', 'VENTAS'],
        ['#bloque-sucursales', 'VENTAS'],
        ['#bloque-ultimas-ventas', 'VENTAS'],
        ['#venta-dashboard', 'VENTAS'],
      ])
        q(id).hidden = !d.habilitados.includes(modulo);
      q('#actualizado-resumen').textContent =
        'Actualizado a las ' + d.actualizado.slice(11, 16);
      q('#sin-actividad').hidden =
        d.totales.ventas > 0 || d.totales.compras > 0;
    } catch (e) {
      if (orden !== secuencia) return;
      const a = q('#aviso-dashboard');
      a.textContent = e.message;
      a.classList.add('error');
    } finally {
      if (orden === secuencia) {
        boton.disabled = false;
        q('#contenido-principal').removeAttribute('aria-busy');
      }
    }
  }
  function tarjetas(d) {
    const caja = q('#tarjetas-resumen');
    caja.replaceChildren();
    for (const [clave, titulo, detalle, icono, modulo] of [
      [
        'ventas',
        'Ventas confirmadas',
        'Incluye crédito; antes de devoluciones',
        '↗',
        'VENTAS',
      ],
      [
        'compras',
        'Compras recibidas',
        'Solo mercancía aceptada',
        '↙',
        'COMPRAS',
      ],
      [
        'devoluciones',
        'Devoluciones',
        'Registradas durante el período',
        '↩',
        'VENTAS',
      ],
      [
        'porCobrar',
        'Por cobrar',
        'Saldo actual, de todos los períodos',
        '◷',
        'VENTAS',
      ],
    ]) {
      if (!d.habilitados.includes(modulo)) continue;
      const tarjeta = n('article', undefined, 'tarjeta-cifra ' + clave),
        i = n('span', icono, 'icono-cifra');
      i.setAttribute('aria-hidden', 'true');
      tarjeta.append(
        i,
        n('span', titulo),
        n('strong', moneda(d.totales[clave])),
        n('small', detalle),
      );
      caja.append(tarjeta);
    }
  }
  function grafico(serie) {
    const cont = q('#grafico-operacion');
    cont.replaceChildren();
    const grupos = [];
    const tam = serie.length > 93 ? 30 : serie.length > 14 ? 7 : 1;
    for (let i = 0; i < serie.length; i += tam) {
      const dias = serie.slice(i, i + tam);
      grupos.push({
        fecha: dias[0].fecha,
        fin: dias.at(-1).fecha,
        ventas: dias.reduce((s, x) => s + x.ventas, 0),
        compras: dias.reduce((s, x) => s + x.compras, 0),
      });
    }
    const max = Math.max(1, ...grupos.flatMap((x) => [x.ventas, x.compras]));
    const escala = n('div', undefined, 'escala-importes');
    for (const f of [1, 0.75, 0.5, 0.25, 0])
      escala.append(
        n(
          'span',
          new Intl.NumberFormat('es-PE', {
            notation: 'compact',
            maximumFractionDigits: 1,
          }).format(max * f),
        ),
      );
    const columnas = n('div', undefined, 'columnas-operacion');
    columnas.style.setProperty('--columnas', Math.max(1, grupos.length));
    for (const g of grupos) {
      const col = n('div', undefined, 'columna-operacion');
      const b = n('div', undefined, 'par-barras');
      for (const tipo of ['ventas', 'compras']) {
        const barra = n('span', undefined, 'barra-operacion ' + tipo);
        barra.style.height = (g[tipo] / max) * 100 + '%';
        barra.title =
          (tipo === 'ventas' ? 'Ventas' : 'Compras') +
          ' ' +
          fecha(g.fecha) +
          ': ' +
          moneda(g[tipo]);
        barra.setAttribute('aria-label', barra.title);
        b.append(barra);
      }
      const etiqueta = n('span', fecha(g.fecha));
      etiqueta.title =
        fecha(g.fecha) + (g.fin !== g.fecha ? ' a ' + fecha(g.fin) : '');
      col.append(b, etiqueta);
      columnas.append(col);
    }
    cont.append(escala, columnas);
  }
  function productos(d) {
    const tabla = q('#mas-vendidos');
    tabla.replaceChildren();
    for (const p of d.productos) {
      const tr = n('tr'),
        producto = n('td'),
        icono = n('span', p.nombre.slice(0, 1).toUpperCase(), 'mini-producto'),
        texto = n('div');
      texto.append(n('strong', p.nombre), n('small', p.codigo));
      producto.className = 'producto-resumen';
      producto.append(icono, texto);
      tr.append(
        producto,
        n('td', String(p.unidades), 'numero'),
        n('td', moneda(p.importe), 'numero'),
      );
      tabla.append(tr);
    }
    vacio(
      tabla,
      d.productos.length,
      3,
      'No hay productos vendidos en este período.',
    );
  }
  function distribucion(d) {
    const lista = q('#leyenda-sucursales');
    lista.replaceChildren();
    const filas = d.sucursalesImportes.filter((x) => x.ventas > 0),
      total = filas.reduce((s, x) => s + x.ventas, 0),
      colores = [
        '#b85a33',
        '#d59b63',
        '#8b6750',
        '#bda285',
        '#637c67',
        '#9e7c78',
      ];
    let inicio = 0;
    const arcos = [];
    for (const [i, s] of filas.entries()) {
      const porcentaje = (s.ventas / total) * 100,
        color = colores[i % colores.length];
      arcos.push(color + ' ' + inicio + '% ' + (inicio + porcentaje) + '%');
      inicio += porcentaje;
      const li = n('li'),
        muestra = n('i');
      muestra.style.background = color;
      const texto = n('div');
      texto.append(
        n('span', s.sucursal),
        n('small', porcentaje.toFixed(1) + '%'),
      );
      li.append(muestra, texto, n('strong', moneda(s.ventas)));
      lista.append(li);
    }
    q('#anillo-sucursales').style.background = arcos.length
      ? 'conic-gradient(' + arcos.join(',') + ')'
      : '#eee8e1';
    q('#total-sucursales').textContent = moneda(total);
    q('#anillo-sucursales').setAttribute(
      'aria-label',
      'Ventas por sucursal. ' +
        filas.map((s) => s.sucursal + ': ' + moneda(s.ventas)).join('. '),
    );
    if (!filas.length) lista.append(n('li', 'Sin ventas registradas.'));
  }
  function recientes(d) {
    const tabla = q('#ultimas-ventas');
    tabla.replaceChildren();
    for (const v of d.ultimasVentas) {
      const tr = n('tr'),
        estado = n('td');
      estado.append(
        n(
          'span',
          v.estado === 'CONFIRMADA' ? 'Confirmada' : 'Anulada',
          'insignia ' + v.estado,
        ),
      );
      tr.append(
        n('td', '#' + v.id),
        n('td', v.fecha.replace('T', ' ').slice(0, 16)),
        n('td', v.cliente),
        n('td', v.usuario),
        estado,
        n('td', moneda(v.total), 'numero'),
      );
      const td = n('td'),
        a = n('a', 'Ver venta');
      a.href = '/pos/ticket/' + v.id;
      a.target = '_blank';
      a.rel = 'noopener';
      td.append(a);
      tr.append(td);
      tabla.append(tr);
    }
    vacio(
      tabla,
      d.ultimasVentas.length,
      7,
      'No hay ventas en el período seleccionado.',
    );
  }
  function pendientes(d) {
    const cont = q('#pendientes-resumen');
    cont.replaceChildren();
    for (const p of d.pendientes) {
      const a = n('a', undefined, 'pendiente-operacion');
      a.href = p.enlace;
      a.append(
        n('span', p.titulo),
        n('strong', String(p.cantidad)),
        n('span', '→'),
      );
      cont.append(a);
    }
  }
  function minimos(d) {
    const tabla = q('#minimos-resumen');
    tabla.replaceChildren();
    q('#bloque-minimos').hidden = !d.alertas.length;
    for (const a of d.alertas) {
      const tr = n('tr');
      tr.append(n('td', a.articulo), n('td', a.disponible), n('td', a.minimo));
      tabla.append(tr);
    }
  }
  function vacio(tabla, cantidad, columnas, texto) {
    if (cantidad) return;
    const tr = n('tr'),
      td = n('td', texto, 'vacio-bonito');
    td.colSpan = columnas;
    tr.append(td);
    tabla.append(tr);
  }
  for (const b of document.querySelectorAll('[data-dias]'))
    b.onclick = () => {
      periodo(Number(b.dataset.dias));
      document
        .querySelectorAll('[data-dias]')
        .forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      cargar();
    };
  q('#filtros-resumen').onsubmit = (e) => {
    e.preventDefault();
    document
      .querySelectorAll('[data-dias]')
      .forEach((x) => x.setAttribute('aria-pressed', 'false'));
    cargar();
  };
  periodo(7);
  cargar();
})();
