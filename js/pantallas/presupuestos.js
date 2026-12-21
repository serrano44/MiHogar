/* Pantallas 13 (mis solicitudes), 14 (presupuestos recibidos), 15 (comparador),
   16 (detalle), 17 / 17b (aceptar) y 18 (rechazar) */

/* A qué pantalla lleva cada solicitud según su estado */
function enlaceSolicitud(sol) {
  if (sol.estado === 'propuesta') return `/solicitudes/${sol.id}/cita`;
  if (sol.estado === 'enviada' && sol.pros.length === 1 && sol.flujo !== 'presupuesto') return `/solicitudes/${sol.id}/cita`;
  if (sol.estado === 'recibido' && sol.presupuestos) return `/solicitudes/${sol.id}/presupuestos`;
  return `/solicitudes/${sol.id}`;
}

function subtituloSolicitud(sol) {
  const pro = sol.pros && sol.pros.length === 1 ? Datos.profesional(sol.pros[0]) : null;
  switch (sol.estado) {
    case 'enviada': return sol.pros.length > 1 ? `Enviada ${sol.enviadaEl || ''} · a ${sol.pros.length} profesionales`
      : sol.flujo === 'presupuesto' ? `Esperando el presupuesto de ${pro.nombre}` : `Enviada ${sol.enviadaEl || ''} · ${pro.nombre}`;
    case 'propuesta': return `${pro.nombre} propone una cita · revisar`;
    case 'recibido': return sol.presupuestos.length > 1 ? `${sol.presupuestos.length} presupuestos · comparar` : `Presupuesto de ${pro.nombre} · revisar`;
    case 'cita': return `${pro ? pro.nombre + ' · ' : ''}${sol.cita}`;
    default: return sol.detalle || '';
  }
}

function etiquetaPresupuesto(pre) {
  return {
    aceptado: '<span class="estado ok">Aceptado</span>',
    rechazado: '<span class="estado gris">Rechazado</span>',
    'no-elegido': '<span class="estado gris">No elegido</span>'
  }[pre.estado] || '';
}

/* 13 · Mis solicitudes */
Pantallas.solicitudes = ({ params }) => {
  const s = Store.get();
  const filtro = params.get('filtro') || 'todas';
  const grupos = {
    todas: { texto: 'Todas', fn: () => true },
    activas: { texto: 'Activas', fn: x => !['finalizado', 'cancelado'].includes(x.estado) },
    finalizadas: { texto: 'Finalizadas', fn: x => x.estado === 'finalizado' },
    canceladas: { texto: 'Canceladas', fn: x => x.estado === 'cancelado' }
  };
  const lista = s.solicitudes.filter((grupos[filtro] || grupos.todas).fn);

  return {
    titulo: 'Mis solicitudes',
    nav: 'solicitudes',
    html: `
      <nav class="pestanas mb-3" aria-label="Filtrar solicitudes">
        ${Object.entries(grupos).map(([k, g]) => `<a href="#/solicitudes?filtro=${k}" class="pestana ${k === filtro ? 'activa' : ''}"
          ${k === filtro ? 'aria-current="page"' : ''}>${g.texto} (${s.solicitudes.filter(g.fn).length})</a>`).join('')}
      </nav>
      ${lista.length ? lista.map(sol => `
        <a class="tarjeta" href="#${enlaceSolicitud(sol)}">
          <div class="tarjeta-titulo">${UI.esc(sol.titulo)}</div>
          <div class="pequeno">${UI.esc(subtituloSolicitud(sol))}</div>
          ${UI.estadoSolicitud(sol.estado)}
          ${sol.estado === 'finalizado' && !sol.valoracion ? '<span class="estado aviso ms-1">Pendiente de valorar</span>' : ''}
        </a>`).join('') : '<p class="texto-gris">No hay solicitudes en este grupo.</p>'}
      <div class="d-grid mt-3"><a class="btn btn-outline-primary" href="#/solicitudes/nueva?nuevo=1"><i class="bi bi-plus-lg"></i> Nueva solicitud</a></div>`
  };
};

/* 14 · Presupuestos recibidos */
Pantallas.presupuestos = ({ m }) => {
  const s = Store.get();
  const sol = Store.solicitud(m[1]);
  if (!sol || !sol.presupuestos) return UI.pendiente('14', 'Esta solicitud aún no tiene presupuestos', '/solicitudes');
  const pres = sol.presupuestos;
  const marcados = s.comparar[sol.id] || pres.filter(p => p.estado !== 'rechazado').map(p => p.id);
  const aceptado = pres.find(p => p.estado === 'aceptado');

  return {
    titulo: UI.esc(sol.titulo),
    volver: '/solicitudes',
    nav: 'solicitudes',
    html: `
      ${aceptado ? `<div class="caja ok"><i class="bi bi-check-circle-fill texto-ok"></i> Has aceptado el presupuesto de
        <strong>${Datos.profesional(aceptado.pro).nombre}</strong>. <a href="#/solicitudes/${sol.id}">Ver solicitud</a></div>` : ''}
      <h2>${pres.length === 1 ? '1 presupuesto recibido' : `${pres.length} presupuestos recibidos`}</h2>
      ${pres.map(pre => {
        const pro = Datos.profesional(pre.pro);
        const t = Datos.totales(pre);
        return `<article class="tarjeta ${pre.estado === 'rechazado' ? 'opacity-75' : ''}">
          <div class="d-flex justify-content-between gap-2">
            <div>
              <h3 class="h6 fw-bold mb-0">${pro.nombre}</h3>
              ${pro.recomendadoPor ? `<span class="estado">Recomendado por ${UI.esc(pro.recomendadoPor)}</span>` : ''}
              ${etiquetaPresupuesto(pre)}
            </div>
            <div class="fs-5 fw-bold text-end">${UI.euros(t.total)}</div>
          </div>
          <div class="pequeno texto-gris mt-1">IVA incl. · Plazo ${Datos.dias(pre.plazo)} · Garantía ${pre.garantia}</div>
          ${pre.propuesta ? `<div class="pequeno mt-1"><i class="bi bi-calendar-event"></i> Propone: ${Datos.textoCita(pre.propuesta)}</div>` : ''}
          <div class="d-flex justify-content-between align-items-center mt-2">
            ${pres.length > 1 ? `<label class="form-check mb-0">
              <input class="form-check-input comparar" type="checkbox" value="${pre.id}" ${marcados.includes(pre.id) ? 'checked' : ''} ${pre.estado === 'rechazado' ? 'disabled' : ''}>
              <span class="form-check-label">Comparar</span>
            </label>` : '<span></span>'}
            <a href="#/solicitudes/${sol.id}/presupuestos/${pre.id}" class="fw-semibold">Ver detalle<span class="visually-hidden"> de ${pro.nombre}</span> ›</a>
          </div>
        </article>`;
      }).join('')}
      <a href="#/profesionales/anadir?desde=presupuestos&sol=${sol.id}&esp=${sol.esp}" class="d-inline-block mb-3">+ Añadir presupuesto de un profesional recomendado</a>
      <p class="pequeno texto-gris">Precios finales con IVA. MiHogar no cobra comisión al cliente.</p>
      ${pres.length > 1 ? `
        <div class="espacio-boton"></div>
        <div id="err-comparar" class="text-danger pequeno d-none" role="alert">Marca al menos dos presupuestos para compararlos.</div>
        <div class="d-grid"><a id="btn-comparar" class="btn btn-primary" href="#/solicitudes/${sol.id}/comparar">Comparar seleccionados (${marcados.length})</a></div>`
        : '<p class="pequeno">Pulsa «Ver detalle» para revisarlo y aceptarlo.</p>'}`,
    montar(raiz) {
      const btn = raiz.querySelector('#btn-comparar');
      if (!btn) return;
      raiz.querySelectorAll('.comparar').forEach(chk => chk.addEventListener('change', () => {
        const ids = [...raiz.querySelectorAll('.comparar:checked')].map(c => c.value);
        Store.cambiar(st => { st.comparar[sol.id] = ids; });
        btn.textContent = `Comparar seleccionados (${ids.length})`;
        raiz.querySelector('#err-comparar').classList.add('d-none');
      }));
      btn.addEventListener('click', e => {
        if (raiz.querySelectorAll('.comparar:checked').length < 2) {
          e.preventDefault();
          raiz.querySelector('#err-comparar').classList.remove('d-none');
        }
      });
    }
  };
};

/* 15 · Comparador de presupuestos */
Pantallas.comparador = ({ m }) => {
  const s = Store.get();
  const sol = Store.solicitud(m[1]);
  if (!sol || !sol.presupuestos) return UI.pendiente('15', 'Sin presupuestos', '/solicitudes');
  const ids = s.comparar[sol.id] || sol.presupuestos.filter(p => p.estado !== 'rechazado').map(p => p.id);
  const pres = sol.presupuestos.filter(p => ids.includes(p.id));
  const datos = pres.map(pre => ({ pre, pro: Datos.profesional(pre.pro), t: Datos.totales(pre) }));
  const minTotal = Math.min(...datos.map(d => d.t.total));
  const minPlazo = Math.min(...datos.map(d => d.pre.plazo));
  const aceptado = sol.presupuestos.find(p => p.estado === 'aceptado');
  const marca = (cond, texto) => cond && datos.length > 1 ? `<span class="estado ok d-inline-block">${texto}</span>` : '';

  return {
    titulo: 'Comparar presupuestos',
    volver: `/solicitudes/${sol.id}/presupuestos`,
    nav: 'solicitudes',
    html: `
      <div class="table-responsive">
        <table class="table comparador align-middle">
          <caption class="visually-hidden">Comparación de presupuestos de ${UI.esc(sol.titulo)}</caption>
          <thead><tr><th scope="col"><span class="visually-hidden">Concepto</span></th>
            ${datos.map(d => `<th scope="col">${d.pro.nombre}</th>`).join('')}</tr></thead>
          <tbody>
            <tr><th scope="row">Total (IVA incl.)</th>${datos.map(d => `<td><strong>${UI.euros(d.t.total)}</strong><br>${marca(d.t.total === minTotal, 'Más barato')}</td>`).join('')}</tr>
            <tr><th scope="row">Plazo</th>${datos.map(d => `<td>${d.pre.plazo} días<br>${marca(d.pre.plazo === minPlazo, 'Más rápido')}</td>`).join('')}</tr>
            <tr><th scope="row">Garantía</th>${datos.map(d => `<td>${d.pre.garantia}</td>`).join('')}</tr>
            <tr><th scope="row">Retirada de muebles</th>${datos.map(d => `<td>${d.pre.muebles
              ? '<i class="bi bi-check-lg texto-ok fs-5" aria-hidden="true"></i><span class="visually-hidden">Sí</span>'
              : '<i class="bi bi-x-lg text-danger fs-5" aria-hidden="true"></i><span class="visually-hidden">No</span>'}</td>`).join('')}</tr>
            <tr><th scope="row">Pago</th>${datos.map(d => `<td class="pequeno">${d.pre.pago}</td>`).join('')}</tr>
            <tr><th scope="row">Valoración</th>${datos.map(d => `<td>${d.pro.nota ? UI.nota(d.pro.nota) + ' ★' : '<span class="pequeno texto-gris">Sin opiniones</span>'}</td>`).join('')}</tr>
            <tr><th scope="row">Desglose y condiciones</th>${datos.map(d => `<td><a href="#/solicitudes/${sol.id}/presupuestos/${d.pre.id}">Ver ›<span class="visually-hidden"> ${d.pro.nombre}</span></a></td>`).join('')}</tr>
            ${aceptado ? '' : `<tr><th scope="row">Elige uno</th>${datos.map(d => `<td>
              <input class="form-check-input elegir" type="radio" name="elegido" id="el-${d.pre.id}" value="${d.pre.id}">
              <label class="d-block pequeno" for="el-${d.pre.id}">Elegir<span class="visually-hidden"> ${d.pro.nombre}</span></label></td>`).join('')}</tr>`}
          </tbody>
        </table>
      </div>
      <p class="pequeno texto-gris">Todos los importes incluyen IVA. El desglose y las condiciones están en «Ver ›».</p>
      <div class="d-grid gap-2">
        <button type="button" id="compartir" class="btn btn-outline-primary"><i class="bi bi-share"></i> Compartir con Javier (WhatsApp / email)</button>
        ${aceptado
          ? `<div class="caja ok mb-0">Ya has aceptado el presupuesto de <strong>${Datos.profesional(aceptado.pro).nombre}</strong>.</div>`
          : `<button type="button" id="aceptar" class="btn btn-primary" disabled>Aceptar presupuesto seleccionado</button>
             <p id="ayuda-aceptar" class="pequeno texto-gris text-center mb-0">Elige uno en la tabla. Te pediremos confirmación antes de aceptarlo.</p>`}
      </div>`,
    montar(raiz) {
      raiz.querySelector('#compartir').addEventListener('click', () => {
        const texto = `${sol.titulo}: comparación de presupuestos (IVA incl.)\n` +
          datos.map(d => `• ${d.pro.nombre}: ${UI.euros(d.t.total)} · ${Datos.dias(d.pre.plazo)} · garantía ${d.pre.garantia}`).join('\n') +
          `\nPuedes verlo sin registrarte: ${location.href}`;
        UI.compartir({ titulo: 'Presupuestos · ' + sol.titulo, texto });
      });
      const btn = raiz.querySelector('#aceptar');
      if (!btn) return;
      raiz.querySelectorAll('.elegir').forEach(r => r.addEventListener('change', () => {
        btn.disabled = false;
        const pro = Datos.profesional(sol.presupuestos.find(p => p.id === r.value).pro);
        btn.textContent = `Aceptar presupuesto de ${pro.nombre}`;
      }));
      btn.addEventListener('click', () => {
        const el = raiz.querySelector('.elegir:checked');
        if (el) aceptarPresupuesto(sol.id, el.value);
      });
    }
  };
};

/* 17 · Confirmar aceptación y 17b · aviso de aceptado */
async function aceptarPresupuesto(solId, preId) {
  const sol = Store.solicitud(solId);
  const pre = sol.presupuestos.find(p => p.id === preId);
  const pro = Datos.profesional(pre.pro);
  const t = Datos.totales(pre);
  const otros = sol.presupuestos.filter(p => p.id !== preId && p.estado !== 'rechazado').length;
  const ok = await UI.confirmar({
    titulo: '¿Aceptar este presupuesto?',
    texto: `<p class="fw-semibold mb-1">${pro.nombre} · ${UI.euros(t.total)} (IVA incl.)</p>
      <p class="mb-2">${pre.plazo} días · Garantía ${pre.garantia} · Pago: ${pre.pago.toLowerCase()}</p>
      <p class="mb-2">${otros ? `Los otros ${otros} presupuesto${otros > 1 ? 's' : ''} se marcarán como no elegidos y avisaremos a sus profesionales. ` : ''}
        Lo acordado queda guardado por escrito en la solicitud y en Mi vivienda.</p>
      <p class="pequeno texto-gris mb-0">Podrás anularlo sin coste hasta 24 h antes de empezar.</p>`,
    si: 'Sí, aceptar presupuesto',
    no: 'Volver a revisar'
  });
  if (!ok) return;
  Store.cambiar(s => {
    const x = s.solicitudes.find(y => y.id === solId);
    x.presupuestos.forEach(p => {
      if (p.id === preId) p.estado = 'aceptado';
      else if (p.estado !== 'rechazado') p.estado = 'no-elegido';
    });
    x.estado = 'cita';
    x.pros = [pre.pro];
    x.coste = t.total;
    x.aceptado = { fecha: '15 dic', total: t.total, pre: preId };
    x.cita = pre.propuesta ? Datos.textoCita(pre.propuesta) : 'Lunes 21 · 09:00 (inicio del trabajo)';
    x.detalle = x.cita;
    s.documentos.unshift({
      id: 'd-' + preId, tipo: 'Presupuesto aceptado', titulo: `Presupuesto aceptado · ${x.titulo}`,
      fecha: 'Dic 2026', fechaLarga: '15/12/2026', pro: pro.nombre, importe: t.total, orden: 20261215
    });
  });
  UI.ir(`/solicitudes/${solId}/presupuestos/${preId}?aceptado=1`);
  UI.aviso(`Presupuesto de ${pro.nombre} aceptado`, { accion: 'Ver solicitud', href: `/solicitudes/${solId}`, ms: 8000 });
}

/* 16 · Detalle del presupuesto (con 18 · confirmar rechazo) y 17b · presupuesto aceptado.
   Con ?ver=1 (desde el estado de la solicitud, 19) solo se consulta: sin PDF ni aviso de aceptado */
Pantallas.presupuesto = ({ m, params }) => {
  const sol = Store.solicitud(m[1]);
  const pre = sol && sol.presupuestos && sol.presupuestos.find(p => p.id === m[2]);
  if (!pre) return UI.pendiente('16', 'Presupuesto no encontrado', '/solicitudes');
  const pro = Datos.profesional(pre.pro);
  const t = Datos.totales(pre);
  const consulta = params.has('ver');
  const fila = (a, b, fuerte) => `<tr${fuerte ? ' class="fw-bold"' : ''}><td>${a}</td><td>${b}</td></tr>`;
  const filasDesglose = [
    ['Mano de obra', pre.manoObra], ['Materiales', pre.materiales], ['Desplazamiento', pre.desplazamiento],
    ...(pre.urgencia ? [['Urgencia (mismo día)', pre.urgencia]] : [])
  ].filter(([, v]) => v > 0); /* Nunca se muestra una línea de 0 € */

  const aviso = consulta ? '' : {
    aceptado: '<div class="caja ok fw-semibold" id="aceptado-ok"><i class="bi bi-check-circle-fill texto-ok"></i> Aceptado · guardado por escrito</div>',
    rechazado: '<div class="caja aviso">Has rechazado este presupuesto. Puedes recuperarlo mientras siga vigente (30 días).</div>',
    'no-elegido': '<div class="caja info">Elegiste otro presupuesto para esta solicitud.</div>'
  }[pre.estado] || '';

  const acciones = consulta ? '' : pre.estado === 'pendiente' ? `
      <div class="d-flex gap-2 mt-3">
        <button type="button" id="rechazar" class="btn btn-outline-danger flex-fill">Rechazar…</button>
        <button type="button" id="aceptar" class="btn btn-primary flex-fill">Aceptar…</button>
      </div>
      <p class="pequeno texto-gris mt-2 text-center">Te pediremos confirmación antes de aceptar o rechazar. Lo aceptado queda guardado por escrito.</p>`
    : pre.estado === 'rechazado' ? '<div class="d-grid mt-3"><button type="button" id="recuperar" class="btn btn-outline-primary">Recuperar presupuesto</button></div>'
    : pre.estado === 'aceptado' ? `<div class="d-grid mt-3"><a class="btn btn-outline-primary" href="#/solicitudes/${sol.id}">Ver solicitud</a></div>` : '';

  return {
    titulo: `Presupuesto · ${pro.nombre}`,
    volver: consulta ? `/solicitudes/${sol.id}` : `/solicitudes/${sol.id}/presupuestos`,
    nav: 'solicitudes',
    html: `
      <p class="texto-gris pequeno mb-1">${UI.esc(sol.titulo)} · Recibido el ${pre.recibido}</p>
      <div class="caja gris mt-0">${UI.textoLargo(sol.descripcion || sol.titulo)}</div>
      ${pre.orientativo ? '<p class="pequeno texto-gris">Coste orientativo aceptado al confirmar la cita urgente. El precio final se confirma en la visita; los materiales, si hacen falta, se presupuestan aparte.</p>' : ''}
      ${pre.propuesta ? `<p class="mb-2"><i class="bi bi-calendar-event"></i> Fecha propuesta: <strong>${Datos.textoCita(pre.propuesta)}</strong></p>` : ''}
      <section>
        <h3 class="h6 fw-bold mt-3">Desglose${pre.conIva ? ' <span class="pequeno fw-normal texto-gris">(importes con IVA incluido)</span>' : ''}</h3>
        <table class="tarifas desglose"><tbody>
          ${filasDesglose.map(([a, v]) => fila(a, UI.euros(v))).join('')}
          ${fila('Base imponible', UI.euros(t.base), true)}
          ${fila('IVA (21 %)', UI.euros(t.iva))}
        </tbody></table>
        <div class="total-destacado"><span>Total (IVA incl.)</span><span>${UI.euros(t.total)}</span></div>
      </section>
      <section class="mt-3">
        <h3 class="h6 fw-bold">Condiciones</h3>
        <table class="tarifas"><tbody>
          ${fila('Plazo de ejecución', `${Datos.dias(pre.plazo)} laborable${pre.plazo === 1 ? '' : 's'}`)}
          ${fila('Pago', pre.pago)}
          ${fila('Garantía', pre.garantia)}
          ${fila('Incluye', pre.muebles ? 'retirar y proteger muebles' : '—')}
          ${fila('Validez', '30 días')}
          ${fila('Extras', 'solo con tu aprobación por escrito')}
        </tbody></table>
      </section>
      ${consulta ? '' : `<section class="fila-pdf">
        <span><i class="bi bi-file-earmark-pdf text-danger" aria-hidden="true"></i> Presupuesto por escrito.pdf</span>
        <button type="button" id="descargar" class="btn btn-outline-primary btn-sm">Descargar</button>
      </section>`}
      ${aviso}
      ${acciones}`,
    montar(raiz) {
      const ok = raiz.querySelector('#aceptado-ok');
      if (ok && params.has('aceptado')) ok.scrollIntoView({ block: 'center' });
      const desc = raiz.querySelector('#descargar');
      if (desc) desc.addEventListener('click', () => {
        const blob = UI.pdf(`Presupuesto · ${pro.nombre}`, `${sol.titulo} · Recibido el ${pre.recibido}`, [
          ...filasDesglose.map(([a, v]) => [a, UI.euros(v)]),
          ['---'], ['Base imponible', UI.euros(t.base)], ['IVA (21 %)', UI.euros(t.iva)], ['Total (IVA incl.)', UI.euros(t.total), true],
          ['---'], ['Plazo de ejecución', Datos.dias(pre.plazo)], ['Pago', pre.pago], ['Garantía', pre.garantia],
          ['Validez', '30 días'], ['Estado', { aceptado: 'Aceptado', rechazado: 'Rechazado', 'no-elegido': 'No elegido' }[pre.estado] || 'Pendiente de respuesta']
        ], 'Documento generado por MiHogar. Extras solo con tu aprobación por escrito.');
        UI.descargar(blob, `Presupuesto ${pro.nombre}.pdf`);
      });
      const a = raiz.querySelector('#aceptar');
      if (a) a.addEventListener('click', () => aceptarPresupuesto(sol.id, pre.id));
      const rec = raiz.querySelector('#recuperar');
      if (rec) rec.addEventListener('click', () => {
        Store.cambiar(s => { s.solicitudes.find(x => x.id === sol.id).presupuestos.find(p => p.id === pre.id).estado = 'pendiente'; });
        UI.aviso('Presupuesto recuperado.');
        App.pintar();
      });
      const r = raiz.querySelector('#rechazar');
      if (r) r.addEventListener('click', async () => {
        const motivo = await UI.confirmar({
          titulo: '¿Rechazar este presupuesto?',
          texto: `<p class="fw-semibold mb-1">${pro.nombre} · ${UI.euros(t.total)} (IVA incl.)</p>
            <p>Avisaremos al profesional. Podrás recuperarlo mientras siga vigente (30 días).</p>
            <label class="form-label" for="motivo">Motivo (opcional)</label>
            <select id="motivo" class="form-select">
              <option value="">Sin indicar</option><option>Prefiero otra oferta</option>
              <option>Es demasiado caro</option><option>El plazo no me encaja</option><option>Ya no lo necesito</option>
            </select>`,
          si: 'Sí, rechazar', no: 'No, mantenerlo', peligro: true,
          alAbrir: { valor: el => ({ motivo: el.querySelector('#motivo').value }) }
        });
        if (!motivo) return;
        Store.cambiar(s => {
          const p = s.solicitudes.find(x => x.id === sol.id).presupuestos.find(y => y.id === pre.id);
          p.estado = 'rechazado';
          p.motivo = motivo.motivo;
          if (s.comparar[sol.id]) s.comparar[sol.id] = s.comparar[sol.id].filter(id => id !== pre.id);
        });
        UI.aviso(`Presupuesto de ${pro.nombre} rechazado`, {
          accion: 'Deshacer',
          alPulsar: () => {
            Store.cambiar(s => { s.solicitudes.find(x => x.id === sol.id).presupuestos.find(y => y.id === pre.id).estado = 'pendiente'; });
            App.pintar();
          }
        });
        App.pintar();
      });
    }
  };
};
