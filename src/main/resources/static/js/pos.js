'use strict';
const q = ui.q;
let datos;
let documentosPos = { habilitado: false, puedeCrearCliente: false, series: [] };
let cotizacion;
let stockPorAlmacen;
let estadoStock = 'pendiente';
let revisionStock = 0;
const stock = (p) =>
  stockPorAlmacen == null ? p.stock : (stockPorAlmacen[p.id] ?? 0);
let firmaCotizacion;
let revision = 0;
let temporizador;
const carrito = new Map();
const clavePendiente = 'cobro-pos:' + document.body.dataset.usuario;
let cobroPendiente = leerPendiente();

function leerPendiente() {
  try {
    return JSON.parse(sessionStorage.getItem(clavePendiente));
  } catch {
    return null;
  }
}

function guardarPendiente(cobro) {
  cobroPendiente = cobro;
  if (cobro) sessionStorage.setItem(clavePendiente, JSON.stringify(cobro));
  else sessionStorage.removeItem(clavePendiente);
}

function formularioCotizacion() {
  return {
    sucursalId: ui.id(q('#sucursal').value),
    almacenId: ui.id(q('#almacen').value),
    items: [...carrito].map(([productoId, cantidad]) => ({
      productoId,
      cantidad,
    })),
    descuento: Number(q('#descuento').value || 0),
    clienteId: ui.id(q('#cliente').value),
    codigoCupon: q('#cupon').value.trim() || null,
  };
}

function cargarOpciones() {
  const sucursalAnterior = q('#sucursal').value,
    almacenAnterior = q('#almacen').value,
    medioAnterior = q('#medio').value;
  ui.opciones(q('#sucursal'), datos.sucursales, 'Seleccionar sucursal');
  ui.opciones(q('#medio'), datos.medios, 'Seleccionar medio');
  ui.opciones(
    q('#cliente'),
    datos.clientes.map((c) => ({
      id: c.id,
      nombre: c.nombre + (c.documento ? ' · ' + c.documento : ''),
    })),
    'Público general',
  );
  ui.opciones(
    q('#categoria'),
    [...new Set(datos.productos.map((p) => p.categoria).filter(Boolean))]
      .sort()
      .map((nombre) => ({ id: nombre, nombre })),
    'Todas las categorías',
  );
  if (datos.sucursales.length === 1)
    q('#sucursal').value = datos.sucursales[0].id;
  if (datos.sucursales.some((s) => String(s.id) === sucursalAnterior))
    q('#sucursal').value = sucursalAnterior;
  if (datos.medios.length === 1) q('#medio').value = datos.medios[0].id;
  if (datos.medios.some((m) => String(m.id) === medioAnterior))
    q('#medio').value = medioAnterior;
  q('#campo-descuento').hidden = !datos.permiteDescuento;
  q('#administrar-caja').hidden = !datos.controlaCaja;
  actualizarSucursal(almacenAnterior);
  actualizarPago();
  actualizarComprobante();
}

function actualizarSucursal(almacenAnterior) {
  const sucursalId = ui.id(q('#sucursal').value);
  const almacenes = datos.almacenes.filter((a) => a.sucursalId === sucursalId);
  ui.opciones(q('#almacen'), almacenes, 'Almacén de la sucursal');
  q('#campo-almacen').hidden = almacenes.length === 0;
  if (almacenes.length === 1) q('#almacen').value = almacenes[0].id;
  if (almacenes.some((a) => String(a.id) === almacenAnterior))
    q('#almacen').value = almacenAnterior;
  q('#almacen').required = almacenes.length > 0;
  const cajas = datos.cajas.filter((c) => c.sucursalId === sucursalId);
  ui.opciones(q('#caja'), cajas, 'Seleccionar caja');
  if (cajas.length === 1) q('#caja').value = cajas[0].id;
  actualizarPago();
  actualizarComprobante();
}

function totalAplicable() {
  const efectivo =
    !q('#credito').checked &&
    datos?.medios.find((m) => m.id === ui.id(q('#medio').value))?.efectivo;
  return cotizacion
    ? efectivo
      ? cotizacion.totalEfectivo
      : cotizacion.total
    : null;
}
function actualizarPago() {
  const medio = datos?.medios.find((m) => m.id === ui.id(q('#medio').value));
  const credito = q('#credito').checked;
  const efectivo = Boolean(medio?.efectivo) && !credito;
  q('#campo-medio').hidden = credito;
  q('#medio').required = !credito;
  q('#campo-vencimiento').hidden = !credito;
  q('#vencimiento').required = credito;
  q('#cliente').required =
    credito || ['BOLETA_DNI', 'FACTURA'].includes(q('#tipo-comprobante').value);
  q('#confirmar-cobro').textContent = credito
    ? 'Registrar crédito y comprobante'
    : documentosPos.habilitado
      ? 'Cobrar y emitir'
      : 'Registrar cobro';
  q('#aviso-caja').hidden = !(
    efectivo &&
    datos.controlaCaja &&
    !Array.from(q('#caja').options).some((o) => o.value)
  );
  q('#campo-caja').hidden = !(efectivo && datos.controlaCaja);
  q('#caja').required = !q('#campo-caja').hidden;
  q('#campo-recibido').hidden = !efectivo;
  q('#recibido').required = efectivo;
  q('#campo-referencia').hidden =
    credito || (!medio?.requiereReferencia && (efectivo || !medio));
  q('#referencia').required = !credito && Boolean(medio?.requiereReferencia);
  const conDescuento = Number(q('#descuento').value) > 0;
  q('#campo-motivo').hidden = !conDescuento;
  q('#motivo').required = conDescuento;
  q('#etiqueta-vuelto').hidden = !efectivo;
  q('#vuelto').hidden = !efectivo;
  const recibido = Number(q('#recibido').value);
  const total = totalAplicable(),
    redondeo = efectivo ? Number(cotizacion?.redondeoEfectivo || 0) : 0;
  q('#etiqueta-redondeo').hidden = q('#redondeo-efectivo').hidden =
    redondeo === 0;
  q('#redondeo-efectivo').textContent = ui.moneda(-redondeo);
  q('#total').textContent = total === null ? '—' : ui.moneda(total);
  q('#total-carrito').textContent =
    total === null
      ? carrito.size
        ? 'Por confirmar'
        : 'S/ 0.00'
      : ui.moneda(total);
  q('#recibido').min = String(total || 0.1);
  q('#vuelto').textContent =
    efectivo && total !== null && recibido >= total
      ? ui.moneda((Math.round(recibido * 100) - Math.round(total * 100)) / 100)
      : '—';
}

async function cargarStock() {
  const id = q('#sucursal').value;
  const almacenId = q('#almacen').value;
  const consulta = ++revisionStock;
  stockPorAlmacen = {};
  estadoStock = 'pendiente';
  dibujarCatalogo();
  if (!id || (q('#almacen').required && !almacenId)) {
    q('#estado-ubicacion').textContent =
      'Selecciona la sucursal y el almacén antes de agregar productos.';
    return;
  }
  estadoStock = 'cargando';
  q('#estado-ubicacion').textContent =
    'Consultando las existencias de esta ubicación…';
  try {
    const s = await ui.api(
      'pos/stock?sucursalId=' +
        id +
        (almacenId ? '&almacenId=' + almacenId : ''),
    );
    if (consulta !== revisionStock) return;
    stockPorAlmacen = s;
    estadoStock = 'listo';
    q('#estado-ubicacion').textContent = carrito.size
      ? 'Vacía la venta para cambiar de ubicación.'
      : 'Las existencias corresponden a la ubicación seleccionada.';
  } catch (e) {
    if (consulta !== revisionStock) return;
    stockPorAlmacen = {};
    estadoStock = 'error';
    q('#estado-ubicacion').textContent =
      'No se pudo consultar el inventario. Vuelve a seleccionar la ubicación.';
    ui.mensaje(e.message, true);
  }
  dibujarCatalogo();
  dibujarCarrito();
}
function dibujarCatalogo() {
  const texto = ui.textoBusqueda(q('#buscar-producto').value);
  const categoria = q('#categoria').value;
  const lista = datos.productos.filter(
    (p) =>
      (!categoria || p.categoria === categoria) &&
      ui.textoBusqueda(p.etiqueta + ' ' + p.codigo).includes(texto),
  );
  q('#continuar-pago').disabled =
    !carrito.size || Boolean(cobroPendiente) || !datos.puedeCobrar;
  q('#contador-productos').textContent = lista.length + ' productos';
  const rejilla = q('#catalogo-pos');
  rejilla.replaceChildren();
  for (const producto of lista) {
    const tarjeta = ui.node('article', null, 'producto-tarjeta');
    const agregar = ui.node('button', 'Agregar');
    agregar.type = 'button';
    agregar.disabled =
      estadoStock !== 'listo' ||
      !datos.puedeCobrar ||
      stock(producto) <= (carrito.get(producto.id) ?? 0) ||
      Boolean(cobroPendiente);
    agregar.setAttribute('aria-label', 'Agregar ' + producto.etiqueta);
    agregar.onclick = () => cambiarCantidad(producto, 1);
    tarjeta.append(
      ui.imagen(producto),
      ui.node('strong', producto.etiqueta),
      ui.node(
        'small',
        producto.codigo +
          (estadoStock === 'listo'
            ? ' · Disponible ' + stock(producto)
            : ' · Elige ubicación'),
      ),
      ui.node('strong', ui.moneda(producto.precio)),
      agregar,
    );
    rejilla.append(tarjeta);
  }
  if (!lista.length)
    rejilla.append(ui.node('p', 'No se encontraron productos.'));
}

function cambiarCantidad(producto, diferencia) {
  if (cobroPendiente) return;
  const cantidad = (carrito.get(producto.id) ?? 0) + diferencia;
  if (diferencia > 0 && cantidad > stock(producto)) return;
  if (cantidad <= 0) carrito.delete(producto.id);
  else carrito.set(producto.id, cantidad);
  dibujarCarrito();
  dibujarCatalogo();
  pedirCotizacion();
}

function dibujarCarrito() {
  for (const selector of ['#sucursal', '#almacen'])
    q(selector).disabled = carrito.size > 0 || Boolean(cobroPendiente);
  if (estadoStock === 'listo')
    q('#estado-ubicacion').textContent = carrito.size
      ? 'Vacía la venta para cambiar de ubicación.'
      : 'Las existencias corresponden a la ubicación seleccionada.';
  const lista = q('#carrito');
  lista.replaceChildren();
  q('#carrito-vacio').hidden = carrito.size > 0;
  q('#unidades-carrito').textContent =
    [...carrito.values()].reduce((a, b) => a + b, 0) + ' unid.';
  q('#vaciar').disabled = carrito.size === 0 || Boolean(cobroPendiente);
  for (const [id, cantidad] of carrito) {
    const p = datos.productos.find((producto) => producto.id === id);
    if (!p) continue;
    const fila = ui.node('li', null, 'carrito-item');
    const acciones = ui.node('div', null, 'cantidad-control');
    const restar = ui.node('button', '−', 'secundario pequeno');
    const sumar = ui.node('button', '+', 'secundario pequeno');
    restar.type = sumar.type = 'button';
    restar.setAttribute('aria-label', 'Quitar una unidad de ' + p.etiqueta);
    sumar.setAttribute('aria-label', 'Añadir una unidad de ' + p.etiqueta);
    restar.disabled = Boolean(cobroPendiente);
    sumar.disabled = cantidad >= stock(p) || Boolean(cobroPendiente);
    restar.onclick = () => cambiarCantidad(p, -1);
    sumar.onclick = () => cambiarCantidad(p, 1);
    acciones.append(restar, ui.node('strong', cantidad), sumar);
    fila.append(
      ui.node('strong', p.etiqueta),
      ui.node(
        'small',
        ui.moneda(p.precio) + ' / ' + (p.unidadVenta || 'unidad'),
      ),
      acciones,
    );
    lista.append(fila);
  }
}

function mostrarTotal() {
  q('#beneficios-pos').textContent =
    cotizacion?.beneficios
      ?.map((b) => b.nombre + ' · ' + ui.moneda(b.importe))
      .join(' / ') || '';
  q('#subtotal').textContent = cotizacion
    ? ui.moneda(cotizacion.subtotal)
    : '—';
  q('#impuesto').textContent = cotizacion
    ? ui.moneda(cotizacion.impuesto)
    : '—';
  q('#descuento-total').textContent = cotizacion
    ? ui.moneda(cotizacion.descuento)
    : '—';
  q('#total').textContent = cotizacion ? ui.moneda(cotizacion.total) : '—';
  q('#total-carrito').textContent = cotizacion
    ? ui.moneda(cotizacion.total)
    : carrito.size
      ? 'Por confirmar'
      : 'S/ 0.00';
  q('#confirmar-cobro').disabled =
    !datos?.puedeCobrar ||
    !cotizacion ||
    Boolean(cobroPendiente) ||
    (documentosPos.habilitado && !q('#serie').value);
  actualizarPago();
}

function pedirCotizacion() {
  clearTimeout(temporizador);
  ui.mensaje('');
  const miRevision = ++revision;
  cotizacion = null;
  mostrarTotal();
  const carritoActual = formularioCotizacion();
  if (
    !carritoActual.items.length ||
    !carritoActual.sucursalId ||
    cobroPendiente
  )
    return;
  temporizador = setTimeout(async () => {
    try {
      const resultado = await ui.api('pos/cotizar', 'POST', carritoActual);
      if (miRevision !== revision) return;
      cotizacion = resultado;
      firmaCotizacion = JSON.stringify(carritoActual);
      mostrarTotal();
    } catch (e) {
      if (miRevision === revision) ui.mensaje(e.message, true);
    }
  }, 180);
}

function uuid() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(
    '',
  );
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-');
}

function bloquearEdicion() {
  for (const campo of q('#cobro').querySelectorAll('input, select'))
    campo.disabled = Boolean(cobroPendiente);
  q('#reintentar-cobro').hidden = !cobroPendiente;
  dibujarCarrito();
  dibujarCatalogo();
  mostrarTotal();
}

async function enviarCobro() {
  const reintentar = q('#reintentar-cobro');
  reintentar.disabled = true;
  let ticket;
  try {
    const resultado = await ui.api(
      cobroPendiente.cobro ? 'pos/confirmar' : 'pos/cobrar',
      'POST',
      cobroPendiente,
    );
    ticket = resultado.venta || resultado;
    mostrarDocumento(resultado.documento);
  } catch (e) {
    if (e.status >= 400 && e.status < 500 && e.status !== 401) {
      guardarPendiente(null);
      pedirCotizacion();
      ui.mensaje(e.message, true);
    } else {
      ui.mensaje(
        e.message + ' Reintenta este cobro para recuperar el resultado.',
        true,
      );
    }
    return;
  } finally {
    reintentar.disabled = false;
    if (!ticket) bloquearEdicion();
  }
  guardarPendiente(null);
  carrito.clear();
  q('#descuento').value = '0';
  q('#cupon').value = '';
  q('#credito').checked = false;
  q('#vencimiento').value = '';
  q('#motivo').value = q('#referencia').value = q('#recibido').value = '';
  q('#ticket-confirmado').textContent =
    'Venta #' + ticket.id + ' registrada · ' + ui.moneda(ticket.total) + '. ';
  q('#ticket-enlace').href = '/pos/ticket/' + ticket.id;
  q('#ticket-listo').hidden = false;
  q('#ticket-listo').scrollIntoView({ behavior: 'smooth', block: 'start' });
  mostrarPaso(false);
  pedirCotizacion();
  bloquearEdicion();
  try {
    datos = await ui.api('pos/datos');
    cargarOpciones();
    await cargarStock();
    dibujarCatalogo();
  } catch (e) {
    ui.mensaje(
      'El cobro se registró. No se pudo actualizar el catálogo: ' + e.message,
      true,
    );
  }
}

q('#cobro').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = formularioCotizacion();
  if (!cotizacion || firmaCotizacion !== JSON.stringify(d) || cobroPendiente)
    return;
  const medio = datos.medios.find((m) => m.id === ui.id(q('#medio').value));
  const credito = q('#credito').checked;
  if (!medio && !credito) return;
  guardarPendiente({
    tipo: q('#tipo-comprobante').value,
    serieId: ui.id(q('#serie').value),
    cobro: {
      carrito: d,
      solicitudId: uuid(),
      clienteId: ui.id(q('#cliente').value),
      medioId: credito ? null : medio.id,
      cajaId: !credito && medio.efectivo ? ui.id(q('#caja').value) : null,
      referencia: credito ? null : q('#referencia').value.trim() || null,
      motivoDescuento: q('#motivo').value.trim() || null,
      totalEsperado: cotizacion.total,
      efectivoRecibido:
        !credito && medio.efectivo ? Number(q('#recibido').value) : null,
      credito,
      vencimiento: credito ? q('#vencimiento').value : null,
    },
  });
  bloquearEdicion();
  enviarCobro();
});
q('#reintentar-cobro').onclick = enviarCobro;
q('#buscar-producto').oninput = () => datos && dibujarCatalogo();
q('#categoria').onchange = () => datos && dibujarCatalogo();
q('#sucursal').onchange = () => {
  actualizarSucursal();
  cargarStock();
  pedirCotizacion();
};
q('#almacen').onchange = () => {
  cargarStock();
  pedirCotizacion();
};
q('#medio').onchange = actualizarPago;
q('#recibido').oninput = actualizarPago;
q('#descuento').oninput = pedirCotizacion;
q('#cliente').onchange = pedirCotizacion;
q('#cupon').oninput = pedirCotizacion;
q('#credito').onchange = () => {
  if (q('#credito').checked && q('#tipo-comprobante').value === 'BOLETA_SIMPLE')
    q('#tipo-comprobante').value = 'BOLETA_DNI';
  actualizarComprobante();
  actualizarPago();
  pedirCotizacion();
};
q('#vaciar').onclick = () => {
  carrito.clear();
  dibujarCarrito();
  dibujarCatalogo();
  pedirCotizacion();
};
q('#volver-pos').onclick = () => {
  q('#historial').hidden = true;
  q('#pos-operacion').hidden = false;
  q('#ubicacion-pos').hidden = false;
};
q('#ver-historial').onclick = (e) =>
  ui.ejecutar(async () => {
    const historial = await ui.api('pos/ventas');
    const cuerpo = q('#ventas-recientes');
    cuerpo.replaceChildren();
    for (const v of historial) {
      const fila = ui.node('tr');
      for (const valor of [
        '#' + v.id,
        ui.fecha(v.fecha),
        v.cliente,
        v.sucursal,
        v.estado,
        ui.moneda(v.total),
      ])
        fila.append(ui.node('td', valor));
      const celda = ui.node('td');
      const enlace = ui.node('a', 'Abrir ticket');
      enlace.href = '/pos/ticket/' + v.id;
      enlace.target = '_blank';
      enlace.rel = 'noopener';
      celda.append(enlace);
      fila.append(celda);
      cuerpo.append(fila);
    }
    if (!historial.length) {
      const celda = ui.node('td', 'Aún no hay ventas.');
      celda.colSpan = 7;
      const fila = ui.node('tr');
      fila.append(celda);
      cuerpo.append(fila);
    }
    q('#historial').hidden = false;
    q('#pos-operacion').hidden = true;
    q('#ubicacion-pos').hidden = true;
  }, e.currentTarget);

ui.ejecutar(async () => {
  [datos, documentosPos] = await Promise.all([
    ui.api('pos/datos'),
    ui.api('pos/comprobantes'),
  ]);
  if (!documentosPos.habilitado) {
    q('#tipo-comprobante').replaceChildren(
      new Option('Ticket de venta', 'SOLO_TICKET'),
    );
  }
  cargarOpciones();
  await cargarStock();
  bloquearEdicion();
  if (cobroPendiente)
    ui.mensaje(
      'Hay un cobro por confirmar. Reintenta para recuperar su resultado.',
    );
  else if (!datos.puedeCobrar)
    ui.mensaje('Tu permiso para el POS es de consulta.');
  else if (!datos.sucursales.length || !datos.medios.length)
    ui.mensaje('Configura una sucursal y un medio de pago antes de cobrar.');
});

function mostrarPaso(pago) {
  q('#paso-cobro').hidden = !pago;
  q('#carrito-pie').hidden = pago;
  q('#paso-carrito-etiqueta').toggleAttribute('aria-current', !pago);
  q('#paso-pago-etiqueta').toggleAttribute('aria-current', pago);
  q('#paso-carrito-etiqueta').setAttribute(
    'aria-current',
    pago ? 'false' : 'step',
  );
  q('#paso-pago-etiqueta').setAttribute(
    'aria-current',
    pago ? 'step' : 'false',
  );
}
function filtrarClientes() {
  const tipo = q('#tipo-comprobante').value;
  const texto = ui.textoBusqueda(q('#buscar-cliente').value);
  const validos = datos.clientes.filter(
    (c) =>
      (tipo === 'FACTURA'
        ? /^\d{11}$/.test(c.documento || '')
        : tipo === 'BOLETA_DNI'
          ? /^\d{8}$/.test(c.documento || '')
          : true) &&
      ui.textoBusqueda(c.nombre + ' ' + (c.documento || '')).includes(texto),
  );
  ui.opciones(
    q('#cliente'),
    validos.map((c) => ({
      id: c.id,
      nombre: c.nombre + (c.documento ? ' · ' + c.documento : ''),
    })),
    tipo === 'SOLO_TICKET' ? 'Público general' : 'Seleccionar cliente',
  );
}
function actualizarComprobante() {
  if (!datos) return;
  const tipo = q('#tipo-comprobante').value;
  const simple = tipo === 'BOLETA_SIMPLE';
  q('#campo-cliente').hidden = simple;
  if (simple) q('#cliente').value = '';
  else filtrarClientes();
  q('#nuevo-cliente').hidden = !documentosPos.puedeCrearCliente;
  q('#campo-serie').hidden = !documentosPos.habilitado;
  q('#serie').required = documentosPos.habilitado;
  const series = documentosPos.series.filter(
    (x) =>
      x.sucursalId === ui.id(q('#sucursal').value) &&
      x.tipo === (tipo === 'FACTURA' ? 'FACTURA' : 'BOLETA'),
  );
  ui.opciones(q('#serie'), series, 'Seleccionar serie');
  if (series.length === 1) q('#serie').value = series[0].id;
  q('#aviso-comprobante').textContent = !documentosPos.habilitado
    ? 'La facturación no está habilitada para tu perfil. Se generará un ticket de venta.'
    : !q('#sucursal').value
      ? 'Selecciona una sucursal para cargar sus series.'
      : !series.length
        ? 'No hay una serie activa para este comprobante en la sucursal. El administrador puede registrarla en Series.'
        : simple
          ? 'Consumidor final, sin DNI. Para importes mayores a S/ 700 selecciona un cliente identificado.'
          : tipo === 'FACTURA'
            ? 'Factura para un cliente con RUC de 11 dígitos y razón social.'
            : 'Boleta identificada con nombre completo y DNI de 8 dígitos.';
  actualizarPago();
  mostrarTotal();
}
function mostrarDocumento(d) {
  q('#documento-enlace').hidden = q('#documento-pdf').hidden = !d;
  q('#documento-estado').textContent = d
    ? d.numero
    : 'Ticket de venta registrado.';
  if (d) {
    q('#documento-enlace').href = '/comprobantes/' + d.id + '/imprimir';
    q('#documento-pdf').href = '/gestion/api/comprobantes/' + d.id + '/pdf';
  }
}
q('#tipo-comprobante').onchange = () => {
  q('#buscar-cliente').value = '';
  q('#cliente').value = '';
  if (q('#tipo-comprobante').value === 'BOLETA_SIMPLE')
    q('#credito').checked = false;
  actualizarComprobante();
  pedirCotizacion();
};
q('#serie').onchange = mostrarTotal;
q('#buscar-cliente').oninput = filtrarClientes;
q('#continuar-pago').onclick = () => {
  mostrarPaso(true);
  actualizarComprobante();
};
q('#volver-carrito').onclick = () => mostrarPaso(false);
for (const [nombre, valor] of [
  ['Exacto', null],
  ['S/ 10', 10],
  ['S/ 20', 20],
  ['S/ 50', 50],
  ['S/ 100', 100],
]) {
  const b = ui.node('button', nombre);
  b.type = 'button';
  b.onclick = () => {
    q('#recibido').value = valor ?? totalAplicable() ?? '';
    actualizarPago();
  };
  q('#efectivo-rapido').append(b);
}
q('#nuevo-cliente').onclick = () => {
  q('#form-cliente').reset();
  ui.mensaje('', false, '#aviso-cliente');
  const factura = q('#tipo-comprobante').value === 'FACTURA',
    input = q('#cliente-documento');
  input.pattern = factura ? '[0-9]{11}' : '[0-9]{8}';
  input.minLength = input.maxLength = factura ? 11 : 8;
  input.placeholder = factura ? 'RUC de 11 dígitos' : 'DNI de 8 dígitos';
  q('#dialogo-cliente').showModal();
  input.focus();
};
q('#cerrar-cliente').onclick = () => q('#dialogo-cliente').close();
q('#consultar-documento').onclick = (e) =>
  ui.ejecutar(
    async () => {
      const f = q('#form-cliente'),
        doc = q('#cliente-documento');
      if (!doc.reportValidity()) return;
      const d = await ui.api(
        'consulta-documento/' + encodeURIComponent(doc.value.trim()),
      );
      f.elements.nombre.value = d.nombre || '';
      f.elements.direccion.value = d.direccion || '';
      ui.mensaje(
        'Datos encontrados. Revísalos antes de guardar.',
        false,
        '#aviso-cliente',
      );
    },
    e.currentTarget,
    '#aviso-cliente',
  );
q('#form-cliente').onsubmit = (e) => {
  e.preventDefault();
  ui.ejecutar(
    async () => {
      const f = e.target;
      const c = await ui.api('clientes', 'POST', {
        nombre: f.elements.nombre.value.trim(),
        documento: f.elements.documento.value.trim(),
        direccion: f.elements.direccion.value.trim(),
        contacto: f.elements.contacto.value.trim(),
        activo: true,
      });
      datos.clientes.push(c);
      q('#buscar-cliente').value = '';
      filtrarClientes();
      q('#cliente').value = c.id;
      q('#dialogo-cliente').close();
      pedirCotizacion();
    },
    e.target.querySelector('[type=submit]'),
    '#aviso-cliente',
  );
};
