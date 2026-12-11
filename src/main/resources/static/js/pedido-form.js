'use strict';
(() => {
  const form = document.querySelector('#pedidoForm'),
    list = document.querySelector('#items'),
    modalidad = document.querySelector('#modalidad');
  const filas = () => [...list.querySelectorAll('.item-row')];
  const moneda = (n) =>
    new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(n);
  function resumen() {
    let total = 0,
      cantidad = 0;
    for (const row of filas()) {
      const select = row.querySelector('select'),
        n = Number(row.querySelector('input').value) || 0;
      total += Number(select.selectedOptions[0]?.dataset.precio || 0) * n;
      cantidad += n;
      row.querySelector('.importe-item').textContent = moneda(
        Number(select.selectedOptions[0]?.dataset.precio || 0) * n,
      );
      row.querySelector('.remove').disabled = filas().length === 1;
    }
    document.querySelector('#resumen-cantidad').textContent = cantidad;
    document.querySelector('#resumen-total').textContent = moneda(total);
  }
  document.querySelector('#addItem').addEventListener('click', () => {
    const row = filas()[0].cloneNode(true);
    row.querySelector('select').value = '';
    row.querySelector('input').value = '1';
    list.append(row);
    resumen();
    row.querySelector('select').focus();
  });
  list.addEventListener('click', (e) => {
    if (e.target.closest('.remove') && filas().length > 1) {
      e.target.closest('.item-row').remove();
      resumen();
    }
  });
  list.addEventListener('input', resumen);
  list.addEventListener('change', resumen);
  function entrega() {
    const delivery = modalidad.value === 'DELIVERY',
      local = modalidad.value === 'LOCAL';
    for (const id of ['fechaWrap', 'contactoWrap', 'reservaWrap'])
      document.getElementById(id).hidden = local;
    document.querySelector('#direccionWrap').hidden = !delivery;
    document.querySelector('#direccionEntrega').required = delivery;
    document.querySelector('#contacto').required = !local;
    document.querySelector('#fechaEntrega').required = !local;
    if (local) {
      document.querySelector('#fechaEntrega').value = '';
      document.querySelector('#direccionEntrega').value = '';
    }
  }
  modalidad.addEventListener('change', entrega);
  entrega();
  const sucursal = document.querySelector('#sucursalId'),
    almacen = document.querySelector('#almacenId');
  function almacenes() {
    for (const o of almacen.options) {
      if (o.value)
        o.hidden = !!sucursal.value && o.dataset.sucursal !== sucursal.value;
    }
    if (almacen.selectedOptions[0]?.hidden) almacen.value = '';
    const disponibles = [...almacen.options].filter(
      (o) => o.value && !o.hidden,
    );
    if (!almacen.value && disponibles.length === 1)
      almacen.value = disponibles[0].value;
  }
  if (!sucursal.value && sucursal.options.length === 2)
    sucursal.selectedIndex = 1;
  sucursal.addEventListener('change', almacenes);
  almacenes();
  const activar = document.querySelector('input[name=enviarAvisos]'),
    dialog = document.querySelector('#configurar-avisos'),
    canal = document.querySelector('#canalAvisos'),
    destino = document.querySelector('#destinoAvisos');
  const datosIniciales = () => ({
    canal: canal.value,
    destino: destino.value,
    activo: activar.checked,
  });
  let anterior = datosIniciales(),
    aceptado = false;
  const nombres = {
    EMAIL: 'Correo electrónico',
    WHATSAPP: 'WhatsApp',
    LLAMADA: 'Llamada telefónica',
  };
  function mostrarCanal() {
    const email = canal.value === 'EMAIL';
    destino.type = email ? 'email' : 'tel';
    destino.placeholder = email ? 'cliente@gmail.com' : '+51 999 999 999';
    destino.setAttribute(
      'aria-label',
      email ? 'Correo de destino' : 'Teléfono de destino',
    );
    document.querySelector('#etiqueta-destino').textContent = email
      ? 'Correo de destino'
      : 'Teléfono con código de país';
    document.querySelector('#aviso-manual').hidden = email;
    document.querySelector('#aviso-correo').hidden = !email;
  }
  function actualizarAvisos() {
    document.querySelector('#resumen-avisos').textContent = activar.checked
      ? nombres[canal.value] + ' · ' + destino.value
      : 'Sin avisos al cliente';
    document.querySelector('#editar-avisos').hidden = !activar.checked;
  }
  function abrir() {
    anterior = datosIniciales();
    aceptado = false;
    if (!destino.value) {
      const contacto = document.querySelector('#contacto').value;
      if (canal.value === 'EMAIL' && contacto.includes('@'))
        destino.value = contacto;
    }
    mostrarCanal();
    dialog.showModal();
    destino.focus();
  }
  activar.addEventListener('change', () => {
    if (activar.checked) {
      anterior = { ...datosIniciales(), activo: false };
      abrir();
      anterior.activo = false;
    } else actualizarAvisos();
  });
  document.querySelector('#editar-avisos').addEventListener('click', abrir);
  canal.addEventListener('change', mostrarCanal);
  document.querySelector('#guardar-avisos').addEventListener('click', () => {
    destino.required = true;
    destino.pattern = canal.value === 'EMAIL' ? '.+' : '\\+?[0-9 ()-]{8,30}';
    if (!destino.reportValidity()) return;
    activar.checked = true;
    aceptado = true;
    destino.required = false;
    dialog.close();
    actualizarAvisos();
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target === destino) {
      e.preventDefault();
      document.querySelector('#guardar-avisos').click();
    }
  });
  document
    .querySelector('#cancelar-avisos')
    .addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    destino.required = false;
    if (!aceptado) {
      canal.value = anterior.canal;
      destino.value = anterior.destino;
      activar.checked = anterior.activo;
      actualizarAvisos();
    }
  });
  form.addEventListener('submit', (e) => {
    filas().forEach((r, i) => {
      r.querySelector('select').name = 'items[' + i + '].productoId';
      r.querySelector('input').name = 'items[' + i + '].cantidad';
    });
    if (activar.checked && !destino.value) {
      e.preventDefault();
      abrir();
    }
  });
  mostrarCanal();
  actualizarAvisos();
  resumen();
})();
