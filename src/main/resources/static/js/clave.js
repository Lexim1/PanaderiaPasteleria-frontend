'use strict';
const $ = (s) => document.querySelector(s);
const headers = () => ({
  'Content-Type': 'application/json',
  [$('meta[name=csrf-header]').content]: $('meta[name=csrf]').content,
});

async function enviar(url, cuerpo) {
  const r = await fetch(url, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(cuerpo),
  });
  if (r.status === 204) return { ok: true, datos: null };
  const datos = await r.json().catch(() => ({}));
  const detalle = datos.errors
    ? '\n' + datos.errors.map((e) => e.campo + ': ' + e.mensaje).join('\n')
    : '';
  return {
    ok: r.ok,
    datos,
    mensaje:
      (datos.message || datos.mensaje || 'No se pudo completar la operación') +
      detalle,
  };
}

// ---- Cambio de contraseña (RF-AL-03) ----
$('#clave')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const r = await enviar(
      '/gestion/api/clave',
      Object.fromEntries(new FormData(e.target)),
    );
    $('#resultado').textContent = r.ok
      ? 'Contraseña actualizada. Ya puede continuar al sistema.'
      : r.mensaje;
    if (r.ok) {
      e.target.reset();
    }
  } catch {
    $('#resultado').textContent =
      'No se pudo completar la operación. Revise la conexión.';
  }
});
