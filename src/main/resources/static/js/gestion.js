'use strict';
const fields={"clientes":[["nombre","Nombre / referencia","text",true],["documento","Documento (solo si se requiere)"],["contacto","Contacto (si se requiere)"],["direccion","Dirección (delivery)"],["activo","Activo","checkbox"]],"proveedores":[["tipoDocumento","Tipo de documento","select",true,["RUC","DNI","OTRO"]],["documento","Número de documento","text",true],["nombre","Razón social / nombre","text",true],["contacto","Contacto"],["direccion","Dirección"],["condicionPago","Condición de pago"],["activo","Activo","checkbox"]],"configuracion":[["tipo","Tipo","select",true,["SUCURSAL","ALMACEN","UNIDAD","TURNO","MEDIO_PAGO","CATEGORIA","ZONA_DELIVERY"]],["nombre","Nombre","text",true],["abreviatura","Abreviatura (unidad)"],["clase","Clase (unidad; EFECTIVO o DIGITAL para pagos)"],["direccion","Dirección (si corresponde)"],["sucursalId","Sucursal (almacén / turno)","ref",false,"sucursales"],["horaInicio","Inicio del turno","time"],["horaFin","Fin del turno","time"],["requiereReferencia","Requiere referencia de pago","checkbox"],["deliveryHabilitado","Sucursal con delivery","checkbox"],["tarifa","Tarifa de la zona de delivery","number"],["activo","Activo","checkbox"]],"usuarios":[["username","Usuario","text",true],["nombres","Nombres","text",true],["apellidos","Apellidos","text",true],["rol","Rol","select",true,["ADMIN","CAJERO","PRODUCCION","PANADERO","ALMACEN","COMPRADOR","REPARTIDOR"]],["activo","Activo","checkbox"]],"compras":[["proveedorId","Proveedor","ref",true,"proveedores"],["motivo","Motivo de compra","text",true],["fechaEsperada","Fecha esperada","date"],["items","Insumos a comprar","items",true,[["insumoId","Insumo","ref",true,"insumos"],["cantidad","Cantidad","number",true],["costoUnitario","Costo unitario","number",true]]]],"recetas":[["productoId","Producto elaborado","ref",true,"productos"],["rendimiento","Rendimiento de receta","number",true],["minutos","Tiempo de preparación (min)","number",true],["procedimiento","Procedimiento","textarea"],["recursos","Recursos necesarios"],["ingredientes","Ingredientes (en unidad de inventario)","items",true,[["insumoId","Insumo","ref",true,"insumos"],["cantidad","Cantidad","number",true]]]],"produccion":[["recetaId","Receta vigente","ref",true,"recetas"],["cantidad","Cantidad planificada","number",true],["fecha","Fecha de producción","date",true],["responsable","Trabajador responsable","text",true],["recurso","Recurso / equipo"]],"tributacion":[["porcentaje","Impuesto (%) — configura según tu negocio","number",true],["incluido","Precio incluye impuesto","checkbox"],["vigenteDesde","Vigente desde","datetime-local",true],["motivo","Motivo de configuración","text",true]],"ventas":[["clienteId","Cliente (opcional para venta rápida)","ref",false,"clientes"],["sucursalId","Sucursal / punto de venta","ref",true,"sucursales"],["descuento","Descuento (solo ADMIN)","number",true],["motivoDescuento","Motivo del descuento"],["items","Productos","items",true,[["productoId","Producto","ref",true,"productos"],["cantidad","Cantidad","number",true]]],["pago.medioId","Medio de pago","ref",true,"medios"],["pago.monto","Importe aplicado (total exacto)","number",true],["pago.referencia","Referencia del pago"],["pago.cajaId","Caja (solo efectivo; opcional)","ref",false,"cajas"]],"cajas":[["sucursalId","Sucursal","ref",true,"sucursales"],["turnoId","Turno","ref",true,"turnos"],["fondoInicial","Fondo inicial","number",true]],"mermas":[["productoId","Producto (selecciona producto o insumo)","ref",false,"productos"],["insumoId","Insumo","ref",false,"insumos"],["cantidad","Cantidad","number",true],["motivo","Motivo","text",true],["destino","Destino (descarte, baja...)","text",true]],"series":[["tipo","Tipo de comprobante local","select",true,["BOLETA","FACTURA"]],["serie","Serie","text",true],["sucursalId","Sucursal / punto de emisión","ref",true,"sucursales"]],"comprobantes":[["ventaId","Venta identificada","ref",true,"ventas"],["serieId","Serie habilitada","ref",true,"series"]],"empresa":[["razonSocial","Razón social","text",true],["nombreComercial","Nombre comercial","text",true]],"ajuste":[["productoId","Producto","ref",true,"productos"],["stock","Existencia física contada","number",true],["motivo","Motivo del ajuste","text",true]],"conversiones":[["origenId","Unidad origen","ref",true,"unidades"],["destinoId","Unidad destino","ref",true,"unidades"],["factor","Factor de conversión","number",true]]};
const definitions={"clientes":["Clientes",["ADMIN","CAJERO"]],"proveedores":["Proveedores",["ADMIN","COMPRADOR"]],"configuracion":["Configuración",["ADMIN"]],"empresa":["Empresa",["ADMIN"]],"usuarios":["Personal",["ADMIN"]],"compras":["Compras",["ADMIN","COMPRADOR","ALMACEN"]],"recetas":["Recetas",["ADMIN","PRODUCCION","PANADERO"]],"produccion":["Producción",["ADMIN","PRODUCCION","PANADERO"]],"ventas":["Ventas",["ADMIN","CAJERO"]],"cajas":["Caja",["ADMIN","CAJERO"]],"tributacion":["Impuestos",["ADMIN"]],"series":["Series locales",["ADMIN"]],"comprobantes":["Comprobantes locales",["ADMIN","CAJERO"]],"mermas":["Mermas",["ADMIN","ALMACEN","PRODUCCION"]],"ajuste":["Ajustar producto",["ADMIN","ALMACEN"]],"auditoria":["Auditoría",["ADMIN"]],"reportes":["Reportes",["ADMIN"]],"conversiones":["Conversiones",["ADMIN"]],"encargos":["Encargos y anticipos",["ADMIN","CAJERO"]],"asistente":["Primeros pasos",["ADMIN"]],"accesos":["Accesos",["ADMIN"]],"exportacion":["Exportar datos",["ADMIN"]],"baja":["Baja del servicio",["ADMIN"]]};
// Módulo funcional de cada pantalla: si la plataforma lo deshabilita para la empresa, el botón no se muestra (RF-PL-03).
const moduloDe={clientes:'CLIENTES',proveedores:'PROVEEDORES',compras:'COMPRAS',recetas:'RECETAS',produccion:'PRODUCCION',ventas:'VENTAS',cajas:'CAJA',tributacion:'TRIBUTACION',series:'FACTURACION',comprobantes:'FACTURACION',mermas:'INVENTARIO',reportes:'REPORTES',conversiones:'INSUMOS',encargos:'PEDIDOS'};
fields.categorias=[['tipo','','hidden'],['nombre','Nombre de categoría','text',true],['activo','Activo','checkbox']];
fields.unidades=[['tipo','','hidden'],['nombre','Nombre de unidad','text',true],['abreviatura','Abreviatura (kg, g, l, ml, und...)','text',true],['clase','Clase de unidad','select',true,['masa','volumen','unidad']],['activo','Activo','checkbox']];
definitions.categorias=['Categorías de producto',['ADMIN']];definitions.unidades=['Unidades de medida',['ADMIN']];moduloDe.categorias='CONFIGURACION';moduloDe.unidades='CONFIGURACION';
fields.baja=[["password","Contraseña actual","password",true],["confirmar","Confirmo que deseo solicitar la baja del servicio","checkbox"],["motivo","Motivo de la baja"]];
const $=s=>document.querySelector(s),rol=document.body.dataset.rol;
let modulo,registros=[],seleccion,operacion;
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const message=text=>{$('#mensaje').textContent=text;};
async function api(url,method='GET',body){url=url.replace(/^(categorias|unidades)(?=\/|\?|$)/,'configuracion');const headers={'Content-Type':'application/json'};headers[$('meta[name=csrf-header]').content]=$('meta[name=csrf]').content;const r=await fetch('/gestion/api/'+url,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});if(r.status===204)return null;const data=await r.json();if(!r.ok)throw new Error((data.message||'No se pudo completar la operación')+(data.errors?'\n'+data.errors.map(e=>e.campo+': '+e.mensaje).join('\n'):''));return data;}
function safe(fn){return async(...args)=>{try{await fn(...args);}catch(e){message(e.message);}};}
async function options(type){let data;if(['sucursales','turnos','medios','unidades','almacenes'].includes(type)){const t={sucursales:'SUCURSAL',turnos:'TURNO',medios:'MEDIO_PAGO',unidades:'UNIDAD',almacenes:'ALMACEN'}[type];data=(await api('configuracion')).filter(x=>x.tipo===t&&x.activo);}else if(['productos','insumos'].includes(type))data=await api('catalogos/'+type);else data=await api(type);return data.filter(x=>x.activo!==false&&(type!=='cajas'||!x.cierre)&&(type!=='ventas'||x.estado==='CONFIRMADA')).map(x=>[x.id,'#'+x.id+' · '+(x.nombre||x.serie||x.producto?.nombre||x.usuario||x.estado||'Registro')+(type==='insumos'?' · '+x.unidadMedida:'')+(type==='productos'?' · S/ '+x.precio+' · stock '+x.stock:'')]);}
async function control(spec,value){const [name,label,type='text',required=false,arg]=spec;const wrap=el('label',label);let input;
 if(type==='items'){const box=el('fieldset');box.className='full';box.dataset.name=name;box.append(el('legend',label));const rows=el('div');box.append(rows);const add=el('button','Añadir línea');add.type='button';const addRow=async data=>{const row=el('div');row.className='linea';for(const f of arg)row.append(await control(f,data?.[f[0]]));const remove=el('button','Quitar');remove.type='button';remove.onclick=()=>row.remove();row.append(remove);rows.append(row);};add.onclick=safe(()=>addRow());box.append(add);for(const item of value?.length?value:[{}])await addRow(item);return box;}
 if(type==='ref'||type==='select'){input=el('select');input.append(new Option('Seleccionar…',''));const choices=type==='ref'?await options(arg):arg.map(x=>[x,x]);for(const [id,text]of choices)input.append(new Option(text,id));}
 else if(type==='textarea')input=el('textarea');else{input=el('input');input.type=type;}
 input.name=name;input.required=required;if(type==='password'){if(modulo==='usuarios'||['nueva','confirmacion'].includes(name)){input.minLength=10;input.maxLength=72;input.autocomplete='new-password';}else input.autocomplete='current-password';}if(type==='number'){input.step='any';input.min='0';}if(type==='checkbox'){input.checked=value===undefined?name==='activo':!!value;}else input.value=value??(type==='number'&&required?0:'');wrap.append(input);return wrap;
}
function valueAt(obj,name){return name.split('.').reduce((a,k)=>a?.[k],obj);}
async function form(title,specs,url,method='POST',data={}){operacion={url,method};$('#titulo-formulario').textContent=title;$('#campos').replaceChildren();if(modulo==='categorias'||modulo==='unidades')data={...data,tipo:modulo==='categorias'?'CATEGORIA':'UNIDAD'};for(const f of specs)$('#campos').append(await control(f,valueAt(data,f[0])));instalarConsultaSunat();configurarClavePersonal();configurarDatosMaestros();$('#editor').hidden=false;$('#ayuda').textContent=modulo==='ventas'?'El servidor recalcula con los precios vigentes. El importe debe ser exacto; si no coincide, la operación completa se rechaza sin modificar stock.':modulo==='recetas'?'Editar crea una nueva versión y conserva la anterior. Las cantidades usan la unidad de inventario del insumo.':'';$('#editor').scrollIntoView({behavior:'smooth'});}
function instalarConsultaSunat(){
 const documento=$('#campos [name=documento]'),nombre=$('#campos [name=nombre]');if(!documento||!nombre)return;
 const boton=el('button','Consultar DNI / RUC en SUNAT');boton.type='button';boton.className='secundario';const estado=el('p');estado.setAttribute('role','status');
 boton.onclick=async()=>{boton.disabled=true;estado.textContent='Consultando SUNAT…';try{const d=await api('consulta-documento/'+encodeURIComponent(documento.value.trim()));nombre.value=d.nombre;const direccion=$('#campos [name=direccion]');if(direccion&&d.direccion)direccion.value=d.direccion;const tipo=$('#campos [name=tipoDocumento]');if(tipo)tipo.value=d.tipo;estado.textContent='Datos obtenidos de SUNAT. Revísalos antes de guardar.';}catch(e){estado.textContent=e.message;}finally{boton.disabled=false;}};
 documento.closest('label').append(boton,estado);
}
function configurarDatosMaestros(){
 const tipo=$('#campos [name=tipo]');if(modulo!=='configuracion'||!tipo)return;
 const originales=[...$('#campos').children].map(w=>({w,i:w.querySelector('input,select,textarea')})).filter(x=>x.i);
 const comunes=['tipo','nombre','activo'];
 const mapa={CATEGORIA:[],UNIDAD:['abreviatura','clase'],SUCURSAL:['direccion','deliveryHabilitado'],ALMACEN:['sucursalId'],TURNO:['sucursalId','horaInicio','horaFin'],MEDIO_PAGO:['clase','requiereReferencia'],ZONA_DELIVERY:['sucursalId','tarifa'],RECURSO:['sucursalId','capacidadParalela']};
 const actualizar=()=>{const visibles=new Set([...comunes,...(mapa[tipo.value]||[])]);for(const {w,i}of originales){w.hidden=!visibles.has(i.name);i.disabled=w.hidden;i.required=!w.hidden&&(['nombre','tipo'].includes(i.name)||tipo.value==='UNIDAD'&&['abreviatura','clase'].includes(i.name)||['ALMACEN','TURNO','ZONA_DELIVERY','RECURSO'].includes(tipo.value)&&i.name==='sucursalId');}
 const anterior=$('#campos [name=clase]');if(anterior){const lista=tipo.value==='UNIDAD'?['masa','volumen','unidad']:tipo.value==='MEDIO_PAGO'?['EFECTIVO','DIGITAL']:[];const valor=anterior.value;const nuevo=document.createElement(lista.length?'select':'input');nuevo.name='clase';nuevo.required=tipo.value==='UNIDAD'||tipo.value==='MEDIO_PAGO';if(lista.length){nuevo.append(new Option('Seleccionar…',''));for(const v of lista)nuevo.append(new Option(v,v));}nuevo.value=valor;nuevo.disabled=anterior.disabled;anterior.replaceWith(nuevo);const ref=originales.find(x=>x.i.name==='clase');if(ref)ref.i=nuevo;}};
 tipo.addEventListener('change',actualizar);actualizar();
}
function configurarClavePersonal(){
 const rolInput=$('#campos [name=rol]'),clave=$('#campos [name=password]'),confirmacion=$('#campos [name=confirmacion]');
 if(!rolInput||!clave)return;
 const actualizar=()=>{const personal=rolInput.value!=='ADMIN';for(const input of [clave,confirmacion]){input.required=personal;input.disabled=!personal;input.closest('label').hidden=!personal;if(!personal)input.value='';}};
 rolInput.addEventListener('change',actualizar);actualizar();
}
function readFields(container){const data={};for(const child of container.children){if(child.tagName==='FIELDSET'){data[child.dataset.name]=[...child.querySelectorAll(':scope > div > .linea')].map(row=>readFields(row));continue;}const input=child.querySelector('input,select,textarea');if(!input||!input.name||input.disabled&&input.type!=='checkbox')continue;let value=input.type==='checkbox'?input.checked:input.value;if(input.type!=='checkbox'&&value==='')value=null;else if(input.type==='number'||(input.tagName==='SELECT'||input.type==='hidden')&&input.name.endsWith('Id'))value=Number(value);const keys=input.name.split('.');if(keys.length===2){data[keys[0]]??={};data[keys[0]][keys[1]]=value;}else data[input.name]=value;}return data;}
const labels={id:'ID',nombre:'Nombre',factor:'Factor de conversión',estado:'Estado',activo:'Activo',total:'Total',pagado:'Pagado',cantidad:'Cantidad',numero:'Número',porcentaje:'Impuesto %',usuario:'Usuario',username:'Usuario',rol:'Rol',tipo:'Tipo',modulo:'Módulo',accion:'Acción',creado:'Fecha',numeroVersion:'Versión',saldoEsperado:'Saldo esperado',evento:'Evento',ip:'IP',detalle:'Detalle',titulo:'Tarea',completo:'Completo',necesarioPara:'Necesario para',solicitadaPor:'Solicitada por',tarifa:'Tarifa',principal:'Principal',bloqueado:'Bloqueado'};
async function refresh(){if(modulo==='asistente'){const a=await api('asistente');registros=a.detalle;$('#json').textContent=JSON.stringify(a,null,2);}else if(modulo==='exportacion'){registros=(await api('exportacion/tipos')).map(t=>({id:t,nombre:t}));}else if(modulo==='baja'){const b=await api('baja');registros=b.historial;$('#json').textContent=JSON.stringify(b,null,2);$('#detalle').hidden=false;$('#resumen').replaceChildren();$('#acciones').replaceChildren();}else if(modulo==='ajuste'){registros=await api('catalogos/productos');}else if(modulo==='empresa'){registros=[await api('empresa')];}else if(modulo==='reportes'){const r=await api('reportes');registros=r.ventas;$('#json').textContent=JSON.stringify(r,null,2);$('#detalle').hidden=false;$('#resumen').replaceChildren();$('#acciones').replaceChildren();}else{registros=await api(modulo+'?q='+encodeURIComponent($('#buscar').value));if(modulo==='categorias'||modulo==='unidades')registros=registros.filter(c=>c.tipo===(modulo==='categorias'?'CATEGORIA':'UNIDAD'));}render();}
function render(){const keys=registros.length?Object.keys(registros[0]).filter(k=>labels[k]).slice(0,7):['id'];$('#cabecera').replaceChildren();const tr=el('tr');keys.forEach(k=>tr.append(el('th',labels[k])));tr.append(el('th','Acciones'));$('#cabecera').append(tr);$('#registros').replaceChildren();if(!registros.length){const row=el('tr'),td=el('td','Sin registros para mostrar.');td.colSpan=8;row.append(td);$('#registros').append(row);}for(const item of registros){const row=el('tr');keys.forEach(k=>row.append(el('td',item[k]===true?'Sí':item[k]===false?'No':item[k]??'')));const td=el('td'),b=el('button','Ver / operar');b.onclick=safe(()=>select(item));td.append(b);row.append(td);$('#registros').append(row);}}
function action(label,fn){const b=el('button',label);b.onclick=safe(fn);$('#acciones').append(b);}
async function select(item){seleccion=item;$('#detalle').hidden=false;$('#resumen').replaceChildren();$('#acciones').replaceChildren();$('#json').textContent=JSON.stringify(item,null,2);for(const [k,v]of Object.entries(item)){if(v===null||typeof v==='object')continue;$('#resumen').append(el('dt',labels[k]||k),el('dd',String(v)));}
 if(modulo==='auditoria'){action('Ver valores antes y después',async()=>{const cambios=await api('auditoria/'+item.id+'/cambios');$('#resumen').replaceChildren();if(!cambios.length)$('#resumen').append(el('p','Este registro no tiene valores detallados. Los cambios se capturan a partir de esta versión.'));for(const c of cambios)$('#resumen').append(el('dt',labels[c.campo]||c.campo),el('dd',c.anterior+' → '+c.actual));});return;}
 const id=item.id,admin=rol==='ADMIN',canEdit=puedeOperar(modulo)&&(admin||modulo==='clientes'&&rol==='CAJERO'||['proveedores','compras'].includes(modulo)&&rol==='COMPRADOR'||modulo==='recetas'&&rol==='PRODUCCION');
 if(['clientes','proveedores','configuracion','categorias','unidades','conversiones','usuarios','compras','recetas','empresa'].includes(modulo)&&canEdit&&(modulo!=='compras'||item.estado==='SOLICITUD'))action('Editar',async()=>{const d={...item,proveedorId:item.proveedor?.id,productoId:item.producto?.id,sucursalId:item.sucursal?.id,almacenId:item.almacen?.id};if(modulo==='compras')d.items=item.detalles.map(x=>({insumoId:x.insumo.id,cantidad:x.cantidad,costoUnitario:x.costoUnitario}));if(modulo==='recetas')d.ingredientes=item.ingredientes.map(x=>({insumoId:x.insumo.id,cantidad:x.cantidad}));await form('Editar '+definitions[modulo][0],fields[modulo],modulo==='empresa'?'empresa':modulo+'/'+id,'PUT',d);});
 if(['clientes','proveedores','configuracion','categorias','unidades','conversiones','recetas','series'].includes(modulo)&&canEdit)action('Desactivar',async()=>{if(!confirm('¿Desactivar este registro conservando su historial?'))return;await api(modulo+'/'+id,'DELETE');message('Registro desactivado.');await refresh();});
 const op=(label,suffix,specs,method='POST',defaults={})=>puedeOperar(modulo)&&action(label,()=>form(label,specs,modulo+'/'+id+'/'+suffix,method,defaults));
 const motivo=[['motivo','Motivo','text',true]];
 if(modulo==='conversiones')action('Calcular equivalencia',()=>form('Consultar equivalencia · no modifica stock',[['cantidad','Cantidad de origen','number',true]],'conversiones/'+id+'/calcular'));
 if(modulo==='compras'){
   if(admin||rol==='COMPRADOR'){
       if(item.estado==='SOLICITUD')op('Ordenar compra','ordenar',[]);
       if(['SOLICITUD','ORDENADA'].includes(item.estado))op('Cancelar compra','cancelar',motivo);
       if(Number(item.saldo)>0)op('Registrar pago','pagos',[['medioId','Medio de pago','ref',true,'medios'],['monto','Importe a pagar','number',true],['referencia','Referencia']]);
   }
   if(puedeOperar(modulo)&&['ORDENADA','PARCIAL'].includes(item.estado))action('Registrar recepción',()=>editarRecepcion(item));
   action('Ver recepciones',async()=>{$('#json').textContent=JSON.stringify(await api('compras/'+id+'/recepciones'),null,2);$('#detalle details').open=true;});
 }
 if(modulo==='recetas')action('Escalar receta',async()=>{const cantidad=prompt('Cantidad de producto a elaborar','1');if(cantidad!==null)$('#json').textContent=JSON.stringify(await api('recetas/'+id+'/escalar?cantidad='+encodeURIComponent(cantidad)),null,2);});
 if(modulo==='produccion'){op('Cambiar estado','estado',[['estado','Nuevo estado','select',true,['EN_PROCESO','PAUSADA','INCIDENCIA','CANCELADA']],['observaciones','Observaciones']],'PATCH');op('Finalizar producción','finalizar',[['conforme','Cantidad conforme','number',true],['defectuosa','Cantidad defectuosa','number',true],['observaciones','Observaciones']]);}
 if(modulo==='ventas'&&admin)op('Anular venta','anular',motivo);
 if(modulo==='comprobantes'){
  action('Ver / imprimir boleta',()=>{window.open('/comprobantes/'+id+'/imprimir','_blank','noopener');});
  action('Descargar PDF',()=>{location.href='/gestion/api/comprobantes/'+id+'/pdf';});
  action('Comprobar emisión e integridad',async()=>{const d=await api('comprobantes/'+id+'/verificar');$('#json').textContent=JSON.stringify(d,null,2);$('#detalle details').open=true;message(d.numero+' · '+(d.integridadCorrecta===true?'Detalle y huella correctos. ':d.detalleCongelado?'ALERTA de integridad. ':'Registro histórico sin huella. ')+d.aviso);});
  if(admin)op('Anular comprobante local','anular',motivo);
 }
 if(modulo==='ventas'&&puedeOperar('comprobantes')&&item.estado==='CONFIRMADA')action('Emitir boleta de esta venta',()=>form('Emitir boleta interna',[['ventaId','Venta','number',true],['serieId','Serie de boleta','ref',true,'series']],'comprobantes/boleta','POST',{ventaId:id}));
 if(modulo==='cajas'&&!item.cierre){op('Ingreso / egreso','movimientos',[['tipo','Tipo','select',true,['INGRESO','EGRESO']],['monto','Monto','number',true],['motivo','Motivo','text',true]]);op('Cerrar caja','cerrar',[['saldoContado','Efectivo contado','number',true],['observacion','Observación (obligatoria si existe diferencia)']]);}
  if(modulo==='ajuste'&&admin)action('Tipo, vida útil y precio',()=>form('Configurar producto',[['tipo','Tipo','select',true,['ELABORADO','REVENTA']],['vidaUtilDias','Vida útil en días (opcional)','number'],['precio','Precio vigente','number',true],['motivo','Motivo','text',true]],'productos/'+id+'/configuracion','PUT',{precio:item.precio,tipo:'ELABORADO'}));
 if(modulo==='encargos'&&puedeOperar(modulo)){
  action('Reprogramar',()=>form('Reprogramar entrega',[['fechaEntrega','Nueva fecha y hora','datetime-local',true],['motivo','Motivo','text',true]],'pedidos/'+id+'/reprogramar'));
  action('Registrar anticipo',()=>form('Anticipo · caja solo si es efectivo',[['medioId','Medio de pago','ref',true,'medios'],['monto','Monto','number',true],['cajaId','Caja abierta · omitir para digital','ref',false,'cajas'],['referencia','Referencia']],'pedidos/'+id+'/anticipos'));
  action('Facturar pedido listo',()=>form('Facturar · paga solo el saldo después del anticipo',[['clienteId','Cliente identificado','ref',true,'clientes'],['pago.medioId','Medio para pagar el saldo','ref',true,'medios'],['pago.monto','Saldo a pagar','number',true],['pago.cajaId','Caja abierta · solo efectivo','ref',false,'cajas'],['pago.referencia','Referencia'],['credito','Dejar saldo al crédito','checkbox'],['vencimiento','Vencimiento · si queda crédito','date']],'pedidos/'+id+'/cobrar'));
  if(admin){action('Reembolsar anticipo',()=>form('Reembolso de anticipo',[['motivo','Motivo','text',true],['pago.medioId','Medio de reembolso','ref',true,'medios'],['pago.monto','Monto','number',true],['pago.cajaId','Caja abierta · solo efectivo','ref',false,'cajas'],['pago.referencia','Referencia']],'pedidos/'+id+'/reembolsos'));action('Cancelar pedido',()=>form('Cancelar · reembolsa primero los anticipos',motivo,'pedidos/'+id+'/cancelar'));}
 }
 if(modulo==='usuarios'&&admin&&item.rol!=='ADMIN')action('Permisos',()=>editarPermisos(item)); if(modulo==='usuarios'&&admin){if(item.rol!=='ADMIN')action('Definir contraseña',()=>form('Definir contraseña de '+item.username,[['nueva','Nueva contraseña (10 a 72 caracteres)','password',true],['confirmacion','Confirmar contraseña','password',true]],'usuarios/'+id+'/restablecer-clave'));else action('Restablecer contraseña',async()=>{if(!confirm('Se generará una contraseña temporal para este administrador. ¿Continuar?'))return;const r=await api('usuarios/'+id+'/restablecer-clave','POST',{});message('Contraseña temporal de '+r.username+' (cópiala ahora; no se muestra de nuevo): '+r.claveTemporal);$('#mensaje').scrollIntoView({behavior:'smooth'});});if(item.bloqueado)action('Desbloquear',async()=>{await api('usuarios/'+id+'/desbloquear','POST',{});message('Usuario desbloqueado.');await refresh();});}
 if(modulo==='asistente')action('Ir a configurar',()=>{location.href=item.accesoDirecto;});
 if(modulo==='exportacion'){action('Descargar CSV (Excel)',()=>{location.href='/gestion/api/exportacion?tipo='+encodeURIComponent(item.id)+'&formato=csv';});action('Imprimir o guardar PDF',()=>{window.open('/reportes/exportacion?tipo='+encodeURIComponent(item.id),'_blank','noopener');});action('Ver JSON',async()=>{$('#json').textContent=JSON.stringify(await api('exportacion?tipo='+encodeURIComponent(item.id)+'&formato=json'),null,2);});}
 if(modulo==='baja'&&item.estado==='PENDIENTE')action('Retirar solicitud',async()=>{if(!confirm('¿Retirar la solicitud de baja?'))return;await api('baja','DELETE');message('Solicitud retirada.');await refresh();});
 if(modulo==='clientes')action('Historial de ventas',async()=>{$('#json').textContent=JSON.stringify(await api('clientes/'+id+'/ventas'),null,2);});
 if(modulo==='proveedores')action('Historial de compras',async()=>{$('#json').textContent=JSON.stringify(await api('proveedores/'+id+'/compras'),null,2);});
 $('#detalle').scrollIntoView({behavior:'smooth'});
}
$('#formulario').addEventListener('submit',safe(async e=>{e.preventDefault();const button=e.target.querySelector('[type=submit]');button.disabled=true;try{const data=readFields($('#campos'));if((data.nueva!==undefined&&data.nueva!==data.confirmacion)||(data.password!==undefined&&data.password!==data.confirmacion))throw new Error('Las contraseñas no coinciden');let url=operacion.url;if(url.endsWith('/recibir')&&data.items){data.items=data.items.filter(x=>x.aceptada>0||x.rechazada>0);const firma=JSON.stringify(data);if(operacion.firma!==firma){operacion.firma=firma;operacion.solicitudId=crypto.randomUUID();}data.solicitudId=operacion.solicitudId;}if(url.endsWith('/permisos'))data.reglas=data.reglas.map(x=>({...x,operar:x.consultar&&x.operar}));if(url==='ajuste'){url='productos/'+data.productoId+'/stock';delete data.productoId;}const result=await api(url,operacion.method,data);message((url.endsWith('/calcular')?'Equivalencia: '+result.cantidad+' '+result.origen+' = '+result.resultado+' '+result.destino:result?.mensaje||'Operación guardada en la base de datos.')+(result?.claveTemporal?'\nContraseña temporal (cópiala ahora; no se muestra de nuevo): '+result.claveTemporal:''));$('#formulario').reset();$('#campos').replaceChildren();$('#editor').hidden=true;await refresh();if(result?.id)await select(url.endsWith('/restablecer-clave')?(registros.find(x=>x.id===result.id)||result):result);if(url.endsWith('/restablecer-clave'))$('#mensaje').scrollIntoView({behavior:'smooth'});}finally{button.disabled=false;}}));
$('#cancelar').onclick=()=>{$('#formulario').reset();$('#campos').replaceChildren();$('#editor').hidden=true;};$('#actualizar').onclick=safe(refresh);
$('#nuevo').onclick=safe(async()=>{const specs=modulo==='usuarios'?[...fields.usuarios,['password','Contraseña del personal (10 a 72 caracteres)','password',true],['confirmacion','Confirmar contraseña','password',true]]:fields[modulo];await form('Nuevo · '+definitions[modulo][0],specs,modulo,modulo==='empresa'?'PUT':'POST');});
const permisosOperativos = new Map();
const puedeOperar = clave => permisosOperativos.get(moduloDe[clave]) !== false;
fields.compras.splice(1, 0, ['almacenId','Almacén destino','ref',false,'almacenes']);
fields.recetas.splice(1, 0, ['nombre','Nombre de la receta']);
fields.recetas.splice(4, 0, ['minutosHorneado','Horneado (minutos)','number']);
fields.configuracion[0][4].push('RECURSO');
fields.configuracion.splice(8, 0, ['capacidadParalela','Capacidad simultánea del equipo','number']);

async function editarRecepcion(compra) {
    await form('Recepción de compra #'+compra.id, [['almacenId','Almacén receptor','ref',false,'almacenes']],
        'compras/'+compra.id+'/recibir','POST',{almacenId:compra.almacen?.id});
    $('#ayuda').textContent='Registra lo aceptado y lo rechazado. Deja en cero las líneas que sigan pendientes.';
    const grupo=el('fieldset');
    grupo.dataset.name='items';
    grupo.className='full';
    grupo.append(el('legend','Detalle recibido'));
    const filas=el('div');
    for(const d of compra.detalles.filter(x=>x.pendiente>0)){
        const titulo=el('h3',d.insumo.nombre+' · Pendiente '+d.pendiente+' '+d.insumo.unidadMedida);
        const fila=el('div');
        fila.className='linea';
        fila.append(titulo);
        const controles=[['detalleId','','hidden'],['aceptada','Cantidad aceptada','number',true],
            ['rechazada','Cantidad rechazada','number',true],['motivoRechazo','Motivo del rechazo']];
        if(d.insumo.controlaLote)controles.push(['lote','Código de lote'],['vencimiento','Vencimiento','date']);
        for(const f of controles)fila.append(await control(f,f[0]==='detalleId'?d.id:undefined));
        for(const input of fila.querySelectorAll('input[type=number]'))input.max=d.pendiente;
        filas.append(fila);
    }
    grupo.append(filas);
    $('#campos').append(grupo);
}

async function editarPermisos(usuario){
    const reglas=await api('usuarios/'+usuario.id+'/permisos');
    await form('Permisos de '+usuario.username,[],'usuarios/'+usuario.id+'/permisos','PUT');
    $('#ayuda').textContent='Define qué módulos puede consultar y cuáles puede operar dentro de su rol.';
    const grupo=el('fieldset');
    grupo.dataset.name='reglas';
    grupo.className='full';
    grupo.append(el('legend','Acceso por módulo'));
    const filas=el('div');
    for(const r of reglas){
        const fila=el('div');
        fila.className='linea';
        fila.append(el('strong',r.modulo),await control(['modulo','','hidden'],r.modulo),
            await control(['consultar','Consultar','checkbox'],r.consultar),await control(['operar','Operar','checkbox'],r.operar));
        const operar=fila.querySelector('[name=operar]');
        if(r.modulo==='CATALOGO'||usuario.rol==='PANADERO'&&r.modulo==='RECETAS')operar.disabled=true;
        fila.querySelector('[name=consultar]').onchange=e=>{if(!e.target.checked)operar.checked=false;};
        filas.append(fila);
    }
    grupo.append(filas);
    $('#campos').append(grupo);
}
(async()=>{let deshabilitados=new Set();try{const acceso=await api('modulos');for(const m of acceso){if(!m.habilitado)deshabilitados.add(m.modulo);permisosOperativos.set(m.modulo,m.operable);}}catch{}
for (const [key,[label,roles]] of Object.entries(definitions)) {
    if (!roles.includes(rol) || deshabilitados.has(moduloDe[key])) continue;
    const b = el('button',label);
    b.dataset.clave = key;
    b.onclick = safe(async () => {
        modulo = key;
        seleccion = null;
        $('#buscar').value = '';
        $('#editor').hidden = true;
        $('#detalle').hidden = true;
        $('#titulo').textContent = label;
        const restringido = ['ALMACEN','PANADERO'].includes(rol) && ['compras','recetas','produccion'].includes(key);
        $('#nuevo').hidden = !fields[key] || !puedeOperar(key) || restringido;
        $('#actualizar').disabled = false;
        document.querySelectorAll('#modulos button').forEach(x => x.classList.toggle('selected',x===b));
        await refresh();
    });
    $('#modulos').append(b);
}
const pedido=new URLSearchParams(location.search).get('modulo'),botones=[...document.querySelectorAll('#modulos button')];(botones.find(b=>b.dataset.clave===pedido)||botones[0])?.click(); if(pedido&&botones.some(b=>b.dataset.clave===pedido))document.querySelector('#otros-modulos').open=false;})();
