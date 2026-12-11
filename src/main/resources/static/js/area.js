'use strict';
(() => {
  const descripciones = {
    '/pos': 'Registrar y cobrar una venta.',
    '/pedidos': 'Preparar encargos y controlar su entrega.',
    '/catalogo': 'Productos, presentaciones, precios y fotografías.',
    '/inventario': 'Consultar existencias, entradas y traslados.',
    '/insumos': 'Materias primas y sus movimientos.',
    '/taller': 'Planificar y registrar la producción.',
    '/cuentas-cobrar': 'Consultar deudas y registrar abonos.',
    '/devoluciones': 'Registrar devoluciones de ventas.',
    '/delivery': 'Organizar los pedidos que salen a reparto.',
    '/notificaciones-pedidos': 'Revisar el historial de avisos por pedido.',
    '/sobrantes': 'Controlar sobrantes y su aprovechamiento.',
    '/jornadas': 'Revisar el cierre de cada jornada.',
    '/promociones': 'Configurar descuentos y cupones.',
    '/gastos': 'Registrar las salidas de dinero.',
    '/conciliacion': 'Revisar los pagos digitales pendientes.',
    '/libro-mayor': 'Consultar ingresos, egresos y saldos.',
    '/reportes/exportacion': 'Consultar resultados y descargar reportes.',
    '/politicas': 'Definir las reglas de tu negocio.',
    ventas: 'Consultar las ventas registradas.',
    cajas: 'Abrir, revisar y cerrar las cajas.',
    clientes: 'Registrar y consultar clientes.',
    encargos: 'Anticipos, reservas y cobro de pedidos.',
    comprobantes: 'Consultar boletas y facturas emitidas.',
    categorias: 'Organizar el catálogo por familias de productos.',
    unidades: 'Registrar unidades, porciones, kilogramos y otras medidas.',
    proveedores: 'Contactos y condiciones de compra.',
    compras: 'Ordenar y recibir materias primas.',
    conversiones: 'Equivalencias entre unidades de insumos.',
    recetas: 'Ingredientes, cantidades y rendimiento.',
    mermas: 'Registrar y revisar las pérdidas de inventario.',
    usuarios: 'Crear cuentas y administrar sus permisos.',
    configuracion: 'Sucursales, almacenes, turnos y medios de pago.',
    tributacion: 'Configurar el impuesto de esta empresa.',
    series: 'Numeración de boletas y facturas.',
    auditoria: 'Consultar quién realizó cada operación.',
    empresa: 'Identificación y datos que aparecen en los comprobantes.',
  };
  const tarjetas = [...document.querySelectorAll('.tarea-area')];
  for (const a of tarjetas) {
    const u = new URL(a.href);
    a.querySelector('.tarea-descripcion').textContent =
      descripciones[u.searchParams.get('modulo') || u.pathname] ||
      'Consultar y administrar los registros de esta sección.';
  }
  document.querySelector('#filtrar-area').addEventListener('input', (e) => {
    const texto = e.target.value
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();
    for (const a of tarjetas)
      a.hidden = !a.textContent
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLowerCase()
        .includes(texto);
    document.querySelector('#area-vacia').hidden = tarjetas.some(
      (a) => !a.hidden,
    );
  });
})();
