'use strict';
const q = ui.q,
  modulo = document.body.dataset.modulo,
  admin = document.body.dataset.rol === 'ADMIN';
const hoy = () => {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
};
const inicioMes = () => hoy().slice(0, 8) + '01';
let filas = [],
  opciones = {},
  contexto = {},
  destino,
  metodo,
  preparador;
const campo = (nombre, titulo, tipo = 'text', extra = {}) => ({
  nombre,
  titulo,
  tipo,
  ...extra,
});
const ref = (nombre, titulo, fuente, requerido = true) =>
  campo(nombre, titulo, 'select', { fuente, requerido });
const monto = (nombre) =>
  campo(nombre, 'Monto aplicado (sin vuelto)', 'number', {
    min: '0.01',
    step: '.01',
    requerido: true,
  });
const pago = () => [
  ref('pago.medioId', 'Medio de pago', 'medios'),
  monto('pago.monto'),
  ref('pago.cajaId', 'Caja abierta · solo efectivo', 'cajas', false),
  campo('pago.referencia', 'Referencia del pago'),
];
const motivo = () => [
  campo('motivo', 'Motivo', 'textarea', { requerido: true, max: 255 }),
];
const columnas = {
  'cuentas-cobrar': [
    ['ventaId', 'Venta'],
    ['cliente', 'Cliente'],
    ['documento', 'Documento'],
    ['vencimiento', 'Vencimiento'],
    ['total', 'Total', 'moneda'],
    ['pagado', 'Abonos netos', 'moneda'],
    ['devuelto', 'Devuelto', 'moneda'],
    ['saldo', 'Saldo', 'moneda'],
  ],
  gastos: [
    ['id', 'N.º'],
    ['fecha', 'Fecha'],
    ['descripcion', 'Descripción'],
    ['categoria', 'Categoría'],
    ['medio.nombre', 'Medio'],
    ['monto', 'Monto', 'moneda'],
    ['activo', 'Vigente', 'boolean'],
  ],
  promociones: [
    ['id', 'N.º'],
    ['nombre', 'Nombre'],
    ['codigoCupon', 'Cupón'],
    ['tipo', 'Tipo'],
    ['valor', 'Beneficio'],
    ['desde', 'Desde'],
    ['hasta', 'Hasta'],
    ['usos', 'Usos'],
    ['activo', 'Activa', 'boolean'],
  ],
  devoluciones: [
    ['id', 'N.º'],
    ['venta.id', 'Venta'],
    ['creado', 'Fecha', 'fecha'],
    ['destino', 'Destino'],
    ['importe', 'Importe', 'moneda'],
    ['reembolsado', 'Reembolsado', 'moneda'],
    ['motivo', 'Motivo'],
  ],
  delivery: [
    ['id', 'Entrega'],
    ['pedidoId', 'Pedido'],
    ['cliente', 'Cliente'],
    ['direccion', 'Dirección'],
    ['programada', 'Programada', 'fecha'],
    ['repartidor', 'Repartidor'],
    ['ruta', 'Ruta'],
    ['estado', 'Estado'],
  ],
  sobrantes: [
    ['id', 'N.º'],
    ['producto.nombre', 'Producto'],
    ['almacen.nombre', 'Almacén'],
    ['fecha', 'Fecha'],
    ['cantidad', 'Cantidad'],
    ['utilizada', 'Utilizada'],
    ['limiteUso', 'Límite de uso'],
    ['destino', 'Destino'],
  ],
  jornadas: [
    ['id', 'Cierre'],
    ['fecha', 'Fecha'],
    ['sucursal.nombre', 'Sucursal'],
    ['ordenes', 'Órdenes'],
    ['producidas', 'Conformes'],
    ['defectuosas', 'Defectuosas'],
    ['sobrantes', 'Sobrantes'],
    ['usuario', 'Responsable'],
  ],
  conciliacion: [
    ['id', 'Pago'],
    ['fecha', 'Fecha', 'fecha'],
    ['medio', 'Medio'],
    ['monto', 'Monto', 'moneda'],
    ['referencia', 'Referencia'],
    ['ventaId', 'Venta'],
    ['compraId', 'Compra'],
    ['estado', 'Estado'],
  ],
  'libro-mayor': [
    ['fecha', 'Fecha'],
    ['concepto', 'Concepto'],
    ['debe', 'Gastos y devoluciones', 'moneda'],
    ['haber', 'Ventas', 'moneda'],
  ],
  'notificaciones-pedidos': [
    ['id', 'N.º'],
    ['pedidoId', 'Pedido'],
    ['creado', 'Fecha', 'fecha'],
    ['contacto', 'Contacto registrado'],
    ['mensaje', 'Mensaje'],
    ['canal', 'Canal'],
    ['correoEstado', 'Estado del correo'],
    ['correoIntentos', 'Intentos'],
    ['leida', 'Leída', 'boolean'],
  ],
  politicas: [
    ['fefo', 'Rotación FEFO', 'boolean'],
    ['notificarPedidos', 'Avisos de pedidos', 'boolean'],
    ['acumularDescuentos', 'Acumular descuentos', 'boolean'],
    ['decimales', 'Decimales'],
    ['redondeo', 'Redondeo'],
    ['prioridadDescuentos', 'Prioridad'],
  ],
};
const definiciones = {
  'cuentas-cobrar': [
    'Cuenta corriente',
    'Ventas al crédito, vencimientos y abonos. El saldo se calcula considerando pagos y devoluciones.',
  ],
  gastos: [
    'Gastos del negocio',
    'Registra gastos operativos y su salida de efectivo cuando corresponda.',
  ],
  promociones: [
    'Promociones y cupones',
    'Configura vigencias, condiciones y límites. El POS valida los beneficios antes de cobrar.',
  ],
  devoluciones: [
    'Devoluciones y notas de crédito',
    'Devuelve unidades de una venta y registra su destino. El reintegro conserva la trazabilidad del lote original.',
  ],
  delivery: [
    'Despacho y entregas',
    'Asigna pedidos listos, organiza rutas y registra la salida y el resultado de cada entrega.',
  ],
  sobrantes: [
    'Sobrantes y reaprovechamiento',
    'Separa existencias para reaprovechar, donar o descartar, y registra el producto obtenido.',
  ],
  jornadas: [
    'Cierre de producción',
    'Consolida órdenes, producción conforme, mermas y sobrantes. El cierre conserva el resultado de la jornada.',
  ],
  conciliacion: [
    'Conciliación digital',
    'Verifica la referencia o voucher del pago antes de confirmarlo.',
  ],
  'libro-mayor': [
    'Libro gerencial',
    'Consulta ventas, devoluciones y gastos operativos del período. No sustituye los libros tributarios.',
  ],
  'notificaciones-pedidos': [
    'Avisos de pedidos',
    'Historial de los pedidos con avisos habilitados. El correo usa el servicio configurado; WhatsApp y llamada requieren que realices el contacto. Leer un aviso no confirma su entrega al cliente.',
  ],
  politicas: [
    'Políticas del negocio',
    'Configura rotación de lotes, avisos, precisión monetaria y orden de descuentos.',
  ],
};
function valor(obj, ruta) {
  return ruta.split('.').reduce((o, k) => o?.[k], obj);
}
function formatear(v, tipo) {
  if (v == null || v === '') return '—';
  if (tipo === 'moneda') return ui.moneda(v);
  if (tipo === 'boolean') return v ? 'Sí' : 'No';
  if (tipo === 'fecha') return ui.fecha(v);
  return String(v);
}
function boton(texto, accion, clase = 'secundario pequeno') {
  const b = ui.node('button', texto, clase);
  b.type = 'button';
  b.onclick = () => ui.ejecutar(accion, b);
  return b;
}
function indicador(nombre, v) {
  const c = ui.node('article', null, 'indicador');
  c.append(ui.node('span', nombre), ui.node('strong', v));
  q('#indicadores').append(c);
}
function pintar() {
  const cs = columnas[modulo],
    tr = ui.node('tr');
  for (const c of cs) tr.append(ui.node('th', c[1]));
  tr.append(ui.node('th', 'Acciones'));
  q('#cabecera').replaceChildren(tr);
  q('#registros').replaceChildren();
  const busqueda = ui.textoBusqueda(q('#buscar').value),
    lista = filas.filter((f) =>
      ui
        .textoBusqueda(cs.map((c) => valor(f, c[0])).join(' '))
        .includes(busqueda),
    );
  for (const f of lista) {
    const r = ui.node('tr');
    for (const c of cs) {
      const td = ui.node('td', formatear(valor(f, c[0]), c[2]));
      if (c[2] === 'moneda') td.className = 'numero';
      r.append(td);
    }
    const acciones = ui.node('td');
    acciones.className = 'acciones-tabla';
    accionesFila(f, acciones);
    r.append(acciones);
    q('#registros').append(r);
  }
  q('#vacio').hidden = lista.length > 0;
}
function accionesFila(f, nodo) {
  if (modulo === 'cuentas-cobrar' && f.saldo > 0)
    nodo.append(
      boton('Registrar abono', () =>
        editar(
          'Abono a venta #' + f.ventaId,
          pago(),
          'ventas/' + f.ventaId + '/abonos',
        ),
      ),
    );
  if (modulo === 'gastos' && f.activo) {
    nodo.append(
      boton('Corregir detalle', () =>
        editar(
          'Corregir descripción del gasto',
          [
            campo('descripcion', 'Descripción', 'text', { requerido: true }),
            campo('categoria', 'Categoría', 'text', { requerido: true }),
          ],
          'gastos/' + f.id,
          'PUT',
          f,
        ),
      ),
      boton('Anular', () =>
        editar('Anular gasto #' + f.id, motivo(), 'gastos/' + f.id, 'DELETE'),
      ),
    );
  }
  if (modulo === 'promociones') {
    nodo.append(boton('Editar', () => editarPromocion(f)));
    if (f.activo)
      nodo.append(
        boton('Desactivar', () =>
          editar(
            'Desactivar promoción',
            [],
            'promociones/' + f.id,
            'DELETE',
            {},
            null,
            'El historial y los usos registrados se conservan.',
          ),
        ),
      );
  }
  if (modulo === 'devoluciones')
    nodo.append(
      boton('Ver unidades', () =>
        detalle('Devolución #' + f.id, [
          ...f.detalles.map(
            (d) => d.producto.nombre + ' · ' + d.cantidad + ' unidades',
          ),
          'Motivo: ' + f.motivo,
        ]),
      ),
    );
  if (modulo === 'delivery') {
    if (
      contexto.puedeAsignar &&
      ['ASIGNADA', 'FALLIDA', 'CANCELADA'].includes(f.estado)
    )
      nodo.append(boton('Reasignar', () => editarEntrega(f)));
    if (['ASIGNADA', 'EN_RUTA'].includes(f.estado))
      nodo.append(
        boton(
          f.estado === 'ASIGNADA' ? 'Registrar salida' : 'Confirmar resultado',
          () =>
            editar(
              'Entrega #' + f.id,
              [
                campo('estado', 'Resultado', 'select', {
                  opciones:
                    f.estado === 'ASIGNADA'
                      ? ['EN_RUTA']
                      : ['ENTREGADA', 'FALLIDA'],
                  requerido: true,
                }),
                campo('receptor', 'Persona que recibe'),
                campo('resultado', 'Observación o constancia', 'textarea', {
                  requerido: true,
                  max: 500,
                }),
              ],
              'delivery/' + f.id + '/resultado',
              'POST',
              { estado: f.estado === 'ASIGNADA' ? 'EN_RUTA' : 'ENTREGADA' },
            ),
        ),
      );
    if (contexto.puedeAsignar && ['ASIGNADA', 'FALLIDA'].includes(f.estado))
      nodo.append(
        boton('Cancelar', () =>
          editar('Cancelar entrega', motivo(), 'delivery/' + f.id, 'DELETE'),
        ),
      );
  }
  if (
    modulo === 'sobrantes' &&
    f.destino === 'REAPROVECHAMIENTO' &&
    f.utilizada < f.cantidad
  ) {
    nodo.append(
      boton('Reaprovechar', () =>
        editar(
          'Transformar sobrante #' + f.id,
          [
            ref('productoId', 'Producto resultado', 'productos'),
            ref('almacenId', 'Almacén destino', 'almacenes', false),
            campo(
              'cantidadOrigen',
              'Unidades del sobrante a utilizar',
              'number',
              { min: 1, max: f.cantidad - f.utilizada, requerido: true },
            ),
            campo('cantidadResultado', 'Unidades obtenidas', 'number', {
              min: 1,
              requerido: true,
            }),
            campo('lote', 'Lote resultado · si controla lotes'),
            campo('vencimiento', 'Vencimiento del lote', 'date'),
            ...motivo(),
          ],
          'sobrantes/' + f.id + '/reaprovechar',
        ),
      ),
    );
    if (admin && f.utilizada === 0)
      nodo.append(
        boton('Autorizar venta', () =>
          editar(
            'Autorizar venta del sobrante',
            motivo(),
            'sobrantes/' + f.id + '/autorizar-venta',
          ),
        ),
      );
  }
  if (modulo === 'jornadas')
    nodo.append(
      boton('Ver cierre', () =>
        detalle('Jornada ' + f.fecha, [
          'Sucursal: ' + f.sucursal.nombre,
          'Producción conforme: ' + f.producidas,
          'Defectuosas: ' + f.defectuosas,
          'Sobrantes: ' + f.sobrantes,
          f.observaciones,
        ]),
      ),
    );
  if (modulo === 'conciliacion')
    nodo.append(
      boton('Verificar', () =>
        editar(
          'Conciliar pago #' + f.id,
          [
            campo('estado', 'Resultado', 'select', {
              opciones: ['CONFIRMADO', 'OBSERVADO'],
              requerido: true,
            }),
            campo(
              'observacion',
              'Referencia verificada / observación',
              'textarea',
              { requerido: true, max: 500 },
            ),
          ],
          'conciliacion/' + f.id,
          'PUT',
        ),
      ),
    );
  if (
    modulo === 'notificaciones-pedidos' &&
    f.accionContacto &&
    /^(https:\/\/wa\.me\/[1-9][0-9]{7,14}\?|tel:\+[1-9][0-9]{7,14}$)/.test(
      f.accionContacto,
    )
  ) {
    const a = document.createElement('a');
    a.href = f.accionContacto;
    a.textContent = f.canal === 'WHATSAPP' ? 'Preparar WhatsApp' : 'Llamar';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    nodo.append(a);
  }
  if (modulo === 'notificaciones-pedidos' && !f.leida)
    nodo.append(
      boton('Marcar leída', async () => {
        await ui.api('notificaciones-pedidos/' + f.id + '/leida', 'PUT');
        await cargar();
      }),
    );
  if (modulo === 'politicas')
    nodo.append(boton('Configurar', () => editarPoliticas(f)));
}
async function cargar() {
  q('#indicadores').replaceChildren();
  if (modulo === 'libro-mayor') {
    const d = await ui.api(
      'libro-mayor?desde=' + q('#desde').value + '&hasta=' + q('#hasta').value,
    );
    filas = d.movimientos;
    indicador('Ventas brutas', ui.moneda(d.ventasBrutas));
    indicador('Gastos y devoluciones', ui.moneda(d.gastosYDevoluciones));
    indicador('Resultado', ui.moneda(d.resultado));
  } else {
    const d = await ui.api(modulo);
    filas = Array.isArray(d) ? d : [d];
  }
  if (modulo === 'cuentas-cobrar') {
    indicador(
      'Saldo por cobrar',
      ui.moneda(filas.reduce((s, f) => s + f.saldo, 0)),
    );
    indicador(
      'Cuentas vencidas',
      String(filas.filter((f) => f.vencida).length),
    );
  }
  if (modulo === 'gastos')
    indicador(
      'Gastos vigentes',
      ui.moneda(filas.filter((f) => f.activo).reduce((s, f) => s + f.monto, 0)),
    );
  if (modulo === 'delivery')
    indicador(
      'Entregas pendientes',
      String(
        filas.filter((f) => ['ASIGNADA', 'EN_RUTA'].includes(f.estado)).length,
      ),
    );
  if (modulo === 'sobrantes')
    indicador(
      'Para reaprovechar',
      String(
        filas
          .filter(
            (f) => f.destino === 'REAPROVECHAMIENTO' && f.limiteUso >= hoy(),
          )
          .reduce((s, f) => s + f.cantidad - f.utilizada, 0),
      ),
    );
  if (modulo === 'conciliacion')
    indicador(
      'Por verificar',
      String(filas.filter((f) => f.estado === 'PENDIENTE').length),
    );
  if (modulo === 'devoluciones') await notasCredito();
  if (modulo === 'jornadas') {
    const resumen = await ui.api(
      'jornadas/produccion?desde=' + inicioMes() + '&hasta=' + hoy(),
    );
    indicador('Planificadas del mes', String(resumen.planificadas));
    indicador('Producidas del mes', String(resumen.producidas));
    indicador('Órdenes retrasadas', String(resumen.retrasadas));
    const bloque = q('#complemento');
    bloque.hidden = false;
    bloque.replaceChildren(
      ui.node('h2', 'Producción del mes'),
      ui.node(
        'p',
        'Canceladas: ' +
          resumen.canceladas +
          ' · Defectuosas: ' +
          resumen.defectuosas,
      ),
    );
    for (const o of resumen.ordenes)
      bloque.append(
        ui.node(
          'p',
          '#' +
            o.id +
            ' · ' +
            o.fecha +
            ' · ' +
            o.receta.nombre +
            ' · ' +
            o.estado +
            ' · ' +
            o.conforme +
            '/' +
            o.cantidad +
            ' conformes',
        ),
      );
  }
  pintar();
}
async function notasCredito() {
  const ns = await ui.api('notas-credito');
  const bloque = q('#complemento');
  bloque.hidden = false;
  bloque.replaceChildren(
    ui.node('h2', 'Notas de crédito'),
    ui.node(
      'p',
      'Documentos vinculados a una devolución de venta y su comprobante.',
      'nota',
    ),
  );
  for (const n of ns) {
    bloque.append(
      ui.node(
        'p',
        'NC-' +
          n.id +
          ' · comprobante ' +
          n.comprobante.serie.serie +
          '-' +
          n.comprobante.numero +
          ' · ' +
          ui.moneda(n.importe) +
          ' · ' +
          n.estado,
      ),
    );
  }
  if (!ns.length) bloque.append(ui.node('p', 'Aún no hay notas de crédito.'));
}
function opcionesCampo(f) {
  return (
    f.opciones?.map((v) => ({ id: v, nombre: v })) || opciones[f.fuente] || []
  );
}
function construir(f, datos = {}, contenedor = q('#campos-editor')) {
  const label = ui.node('label', f.titulo);
  label.dataset.campo = f.nombre;
  let input;
  if (f.tipo === 'items') {
    const bloque = ui.node('fieldset');
    bloque.dataset.lista = f.nombre;
    bloque.className = 'ancho-completo';
    bloque.append(ui.node('legend', f.titulo));
    const lista = ui.node('div');
    bloque.append(lista);
    const agregar = (item = {}) => {
      const fila = ui.node('div', null, 'linea-entrada');
      for (const c of f.campos) construir(c, item, fila);
      fila.append(boton('Quitar', () => fila.remove()));
      lista.append(fila);
    };
    bloque.append(boton('Agregar línea', () => agregar()));
    for (const item of valor(datos, f.nombre) || [{}]) agregar(item);
    contenedor.append(bloque);
    return;
  }
  if (f.tipo === 'select') {
    input = ui.node('select');
    ui.opciones(
      input,
      opcionesCampo(f),
      f.requerido ? 'Seleccionar' : 'Sin especificar',
    );
  } else if (f.tipo === 'textarea') input = ui.node('textarea');
  else {
    input = ui.node('input');
    input.type = f.tipo;
  }
  input.name = f.nombre;
  input.required = Boolean(f.requerido);
  if (f.min != null) input.min = f.min;
  if (f.max != null) {
    if (f.tipo === 'number') input.max = f.max;
    else input.maxLength = f.max;
  }
  if (f.tipo === 'number') input.step = f.step || '1';
  const v = valor(datos, f.nombre);
  if (f.tipo === 'checkbox') input.checked = Boolean(v);
  else if (v != null) input.value = v;
  label.append(input);
  contenedor.append(label);
}
function asignar(obj, nombre, v) {
  const partes = nombre.split('.');
  let actual = obj;
  for (const p of partes.slice(0, -1)) actual = actual[p] ??= {};
  actual[partes.at(-1)] = v;
}
function leer(contenedor) {
  const resultado = {};
  for (const n of contenedor.querySelectorAll('input,select,textarea')) {
    if (
      n.closest('[data-lista]') &&
      contenedor.contains(n.closest('[data-lista]')) &&
      n.closest('[data-lista]') !== contenedor
    )
      continue;
    const v =
      n.type === 'checkbox'
        ? n.checked
        : n.type === 'number' || n.name.endsWith('Id')
          ? n.value === ''
            ? null
            : Number(n.value)
          : n.value.trim() || null;
    asignar(resultado, n.name, v);
  }
  for (const lista of contenedor.querySelectorAll(':scope > [data-lista]'))
    resultado[lista.dataset.lista] = [
      ...lista.querySelectorAll('.linea-entrada'),
    ].map(leer);
  return resultado;
}
function ajustarPago() {
  for (const prefijo of ['pago.', '']) {
    const medio = q('#campos-editor [name="' + prefijo + 'medioId"]');
    if (!medio) continue;
    const efectivo = opciones.medios?.find(
      (m) => m.id === Number(medio.value),
    )?.efectivo;
    const caja = q('#campos-editor [name="' + prefijo + 'cajaId"]');
    if (caja) {
      caja.disabled = !efectivo;
      caja.required = Boolean(efectivo);
      if (!efectivo) caja.value = '';
    }
    const referencia = q('#campos-editor [name="' + prefijo + 'referencia"]');
    if (referencia)
      referencia.required = Boolean(
        opciones.medios?.find((m) => m.id === Number(medio.value))
          ?.requiereReferencia,
      );
  }
}
async function editar(
  titulo,
  campos,
  ruta,
  verbo = 'POST',
  datos = {},
  transformar = null,
  ayuda = 'Completa los datos y guarda para registrar la operación.',
) {
  destino = ruta;
  metodo = verbo;
  preparador = transformar;
  q('#titulo-editor').textContent = titulo;
  q('#ayuda-editor').textContent = ayuda;
  q('#campos-editor').replaceChildren();
  q('#aviso-editor').textContent = '';
  q('#guardar').hidden = false;
  for (const c of campos) construir(c, datos);
  q('#editor').showModal();
  ajustarPago();
}
function detalle(titulo, lineas) {
  destino = null;
  q('#titulo-editor').textContent = titulo;
  q('#ayuda-editor').textContent = '';
  q('#campos-editor').replaceChildren(...lineas.map((t) => ui.node('p', t)));
  q('#aviso-editor').textContent = '';
  q('#guardar').hidden = true;
  q('#editor').showModal();
}
function camposPromocion() {
  return [
    campo('nombre', 'Nombre', 'text', { requerido: true, max: 150 }),
    campo('codigoCupon', 'Código de cupón · opcional'),
    campo('tipo', 'Beneficio', 'select', {
      opciones: ['PORCENTAJE', 'MONTO'],
      requerido: true,
    }),
    campo('valor', 'Porcentaje o monto en soles', 'number', {
      requerido: true,
      min: '.01',
      step: '.01',
    }),
    campo('desde', 'Válida desde', 'date', { requerido: true }),
    campo('hasta', 'Válida hasta', 'date', { requerido: true }),
    ref('productoId', 'Producto objetivo', 'productos', false),
    campo('categoria', 'Categoría objetivo · opcional'),
    ref('clienteId', 'Cliente objetivo', 'clientes', false),
    campo('minimo', 'Compra mínima (S/)', 'number', {
      min: 0,
      step: '.01',
      requerido: true,
    }),
    campo('cantidadMinima', 'Unidades mínimas', 'number', {
      min: 1,
      requerido: true,
    }),
    campo('limiteUsos', 'Límite de usos · vacío sin límite', 'number', {
      min: 1,
    }),
    campo('prioridad', 'Prioridad · menor número primero', 'number', {
      min: 0,
      requerido: true,
    }),
    campo('dias', 'Días · 1 lunes a 7 domingo', 'text', { requerido: true }),
    campo('activo', 'Promoción activa', 'checkbox'),
  ];
}
function editarPromocion(p) {
  const datos = p
    ? { ...p, productoId: p.producto?.id, clienteId: p.cliente?.id }
    : {
        tipo: 'PORCENTAJE',
        valor: 10,
        desde: hoy(),
        hasta: hoy(),
        minimo: 0,
        cantidadMinima: 1,
        prioridad: 100,
        dias: '1,2,3,4,5,6,7',
        activo: true,
      };
  return editar(
    p ? 'Editar promoción #' + p.id : 'Nueva promoción o cupón',
    camposPromocion(),
    'promociones' + (p ? '/' + p.id : ''),
    p ? 'PUT' : 'POST',
    datos,
  );
}
function editarPoliticas(p) {
  return editar(
    'Políticas del negocio',
    [
      campo('fefo', 'Priorizar lotes por vencimiento (FEFO)', 'checkbox'),
      campo(
        'notificarPedidos',
        'Registrar avisos de pedidos en la bandeja',
        'checkbox',
      ),
      campo(
        'acumularDescuentos',
        'Permitir acumulación de beneficios',
        'checkbox',
      ),
      campo('decimales', 'Decimales monetarios', 'number', {
        min: 0,
        max: 2,
        requerido: true,
      }),
      campo('redondeo', 'Regla de redondeo', 'select', {
        opciones: ['HALF_UP', 'HALF_EVEN', 'DOWN', 'UP'],
        requerido: true,
      }),
      campo(
        'prioridadDescuentos',
        'Prioridad de descuentos · separada por comas',
        'text',
        { requerido: true },
      ),
    ],
    'politicas',
    'PUT',
    p,
    null,
    'Ordena PRODUCTO,PROMOCION,CUPON,GENERAL. Las operaciones ya registradas conservan sus importes.',
  );
}
function editarEntrega(f) {
  return editar(
    f ? 'Reasignar entrega #' + f.id : 'Asignar pedido a reparto',
    [
      ref('pedidoId', 'Pedido listo', 'pedidos'),
      ref('repartidorId', 'Repartidor', 'repartidores'),
      campo('ruta', 'Nombre de ruta', 'text', { requerido: true }),
      campo('observaciones', 'Indicaciones', 'textarea', { max: 500 }),
    ],
    'delivery' + (f ? '/' + f.id : ''),
    f ? 'PUT' : 'POST',
    f || {},
  );
}
async function nuevaDevolucion() {
  const ventas = await ui.api('ventas');
  opciones.ventas = ventas
    .filter((v) => v.estado === 'CONFIRMADA')
    .map((v) => ({
      id: v.id,
      nombre:
        '#' +
        v.id +
        ' · ' +
        (v.cliente?.nombre || 'Público general') +
        ' · ' +
        ui.moneda(v.total),
    }));
  await editar(
    'Registrar devolución',
    [
      ref('ventaId', 'Venta de origen', 'ventas'),
      campo('destino', 'Destino físico', 'select', {
        opciones: ['REINTEGRO', 'MERMA', 'DONACION', 'DESCARTE'],
        requerido: true,
      }),
      ...motivo(),
      campo('items', 'Unidades devueltas', 'items', {
        campos: [
          ref('productoId', 'Producto de la venta', 'productos'),
          campo('cantidad', 'Cantidad', 'number', { min: 1, requerido: true }),
        ],
      }),
      ref('medioId', 'Medio de reembolso · si corresponde', 'medios', false),
      ref('cajaId', 'Caja de reembolso · solo efectivo', 'cajas', false),
      campo('referencia', 'Referencia del reembolso'),
    ],
    (d) => 'ventas/' + d.ventaId + '/devoluciones',
    'POST',
    {},
    (d) => {
      delete d.ventaId;
      return d;
    },
    'El sistema calcula el importe. En crédito se reduce primero la deuda; solo se reembolsa lo pagado en exceso.',
  );
  const select = q('#editor [name=ventaId]');
  select.onchange = () => {
    const v = ventas.find((v) => v.id === Number(select.value));
    const ps =
      v?.detalles.map((d) => ({
        id: d.producto.id,
        nombre: d.producto.nombre + ' · vendido ' + d.cantidad,
      })) || [];
    for (const s of q('#editor').querySelectorAll('[name=productoId]'))
      ui.opciones(s, ps, 'Seleccionar producto de la venta');
    opciones.productosVenta = ps;
  };
}
async function nuevo() {
  if (modulo === 'gastos')
    return editar(
      'Registrar gasto',
      [
        campo('fecha', 'Fecha', 'date', { requerido: true }),
        campo('descripcion', 'Descripción', 'text', {
          requerido: true,
          max: 255,
        }),
        campo('categoria', 'Categoría de gasto', 'text', {
          requerido: true,
          max: 80,
        }),
        ...pago(),
      ],
      'gastos',
      'POST',
      { fecha: hoy() },
    );
  if (modulo === 'promociones') return editarPromocion();
  if (modulo === 'devoluciones') return nuevaDevolucion();
  if (modulo === 'delivery') return editarEntrega();
  if (modulo === 'sobrantes')
    return editar(
      'Registrar sobrante',
      [
        ref('productoId', 'Producto', 'productos'),
        ref('almacenId', 'Almacén', 'almacenes', false),
        campo('cantidad', 'Cantidad sobrante', 'number', {
          min: 1,
          requerido: true,
        }),
        campo('destino', 'Clasificación', 'select', {
          opciones: admin
            ? [
                'REAPROVECHAMIENTO',
                'VENTA_AUTORIZADA',
                'DONACION',
                'BAJA',
                'DESCARTE',
              ]
            : ['REAPROVECHAMIENTO', 'DONACION', 'BAJA', 'DESCARTE'],
          requerido: true,
        }),
        campo('fecha', 'Fecha', 'date', { requerido: true }),
        campo('limiteUso', 'Fecha límite de uso', 'date', { requerido: true }),
        ...motivo(),
      ],
      'sobrantes',
      'POST',
      { fecha: hoy(), limiteUso: hoy() },
    );
  if (modulo === 'jornadas')
    return editar(
      'Cerrar jornada de producción',
      [
        ref('sucursalId', 'Sucursal', 'sucursales'),
        campo('fecha', 'Jornada', 'date', { requerido: true }),
        campo(
          'observaciones',
          'Resumen y destinos de sobrantes / mermas',
          'textarea',
          { requerido: true, max: 1000 },
        ),
      ],
      'jornadas',
      'POST',
      { fecha: hoy() },
      null,
      'Finaliza o cancela las órdenes y registra los sobrantes antes de cerrar. El cierre no se modifica después.',
    );
}
q('#formulario').onsubmit = (e) => {
  e.preventDefault();
  if (!destino) return;
  ui.ejecutar(
    async () => {
      let datos = leer(q('#campos-editor'));
      const ruta = typeof destino === 'function' ? destino(datos) : destino;
      if (preparador) datos = preparador(datos);
      await ui.api(ruta, metodo, datos);
      q('#editor').close();
      await cargar();
      ui.mensaje('Operación registrada correctamente.');
    },
    q('#guardar'),
    '#aviso-editor',
  );
};
q('#campos-editor').addEventListener('change', ajustarPago);
q('#cerrar-editor').onclick = () => q('#editor').close();
q('#actualizar').onclick = (e) => ui.ejecutar(cargar, e.currentTarget);
q('#buscar').oninput = pintar;
q('#nuevo').onclick = (e) => ui.ejecutar(nuevo, e.currentTarget);
function exportar() {
  const cs = columnas[modulo],
    esc = (v) =>
      '"' +
      String(v ?? '')
        .replace(/^[=+@-]/, "'$&")
        .replaceAll('"', '""') +
      '"';
  const contenido = [
    cs.map((c) => esc(c[1])).join(';'),
    ...filas.map((f) => cs.map((c) => esc(valor(f, c[0]))).join(';')),
  ].join('\r\n');
  const url = URL.createObjectURL(
    new Blob(['\ufeff' + contenido], { type: 'text/csv;charset=utf-8' }),
  );
  const a = ui.node('a');
  a.href = url;
  a.download = modulo + '-' + hoy() + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
ui.ejecutar(async () => {
  const [titulo, descripcion] = definiciones[modulo];
  q('#titulo').textContent = titulo;
  q('#descripcion').textContent = descripcion;
  document.title = titulo + ' · Panadería';
  if (modulo === 'delivery') {
    contexto = await ui.api('delivery/opciones');
    opciones.pedidos = contexto.pedidos;
    opciones.repartidores = contexto.repartidores;
  } else {
    const datos = await ui.api('operacion-datos');
    opciones.productos = datos.productos;
    for (const [clave, tipo] of [
      ['medios', 'MEDIO_PAGO'],
      ['sucursales', 'SUCURSAL'],
      ['almacenes', 'ALMACEN'],
    ])
      opciones[clave] = datos.configuracion
        .filter((c) => c.tipo === tipo)
        .map((c) => ({ ...c, efectivo: c.clase === 'EFECTIVO' }));
    if (['cuentas-cobrar', 'gastos', 'devoluciones'].includes(modulo))
      opciones.cajas = (await ui.api('cajas'))
        .filter((c) => !c.cierre)
        .map((c) => ({
          id: c.id,
          nombre: '#' + c.id + ' · ' + c.sucursal.nombre + ' · ' + c.usuario,
        }));
    if (modulo === 'promociones')
      opciones.clientes = (await ui.api('clientes')).filter((c) => c.activo);
  }
  const permiteNuevo =
    ['gastos', 'promociones', 'sobrantes', 'jornadas'].includes(modulo) ||
    (modulo === 'devoluciones' && admin) ||
    (modulo === 'delivery' && contexto.puedeAsignar);
  q('#nuevo').hidden = !permiteNuevo;
  q('#nuevo').textContent =
    modulo === 'jornadas'
      ? 'Cerrar jornada'
      : modulo === 'delivery'
        ? 'Asignar entrega'
        : 'Nuevo registro';
  if (modulo === 'libro-mayor') {
    for (const [id, label, inicial] of [
      ['desde', 'Desde', inicioMes()],
      ['hasta', 'Hasta', hoy()],
    ]) {
      const l = ui.node('label', label);
      const input = ui.node('input');
      input.type = 'date';
      input.id = id;
      input.value = inicial;
      l.append(input);
      q('#filtros-extra').append(l);
    }
    q('#filtros-extra').append(boton('Consultar', cargar));
  }
  q('#filtros-extra').append(
    boton('Exportar CSV', exportar),
    boton('Imprimir / PDF', () => window.print()),
  );
  await cargar();
});
