/* Pantallas 19 (estado de la solicitud), 20 (cancelar cita), 21 / 21b (valorar)
   y página de apoyo para quien modera los tests (#/demo) */

/* 19 · Detalle y estado de una solicitud */
Pantallas.estadoSolicitud = ({ m }) => {
  const sol = Store.solicitud(m[1]);
  if (!sol) return UI.pendiente('19', 'Solicitud no encontrada', '/solicitudes');
  const pro = sol.pros && sol.pros.length === 1 ? Datos.profesional(sol.pros[0]) : null;
  const esp = Datos.especialidad(sol.esp);

  /* Urgente (E1): no hay presupuesto previo, se acepta un coste orientativo al confirmar la cita */
  const urgente = sol.flujo === 'urgente';
  const pasos = urgente ? [
    { id: 'enviada', texto: 'Solicitud enviada' },
    { id: 'recibido', texto: 'Cita propuesta' },
    { id: 'cita', texto: 'Cita concertada' },
    { id: 'curso', texto: 'Trabajo en curso' },
    { id: 'finalizado', texto: 'Finalizado' }
  ] : [
    { id: 'enviada', texto: 'Solicitud enviada' },
    { id: 'pendiente', texto: 'Pendiente de presupuesto' },
    { id: 'recibido', texto: 'Presupuesto recibido' },
    { id: 'cita', texto: 'Cita concertada' },
    { id: 'curso', texto: 'Trabajo en curso' },
    { id: 'finalizado', texto: 'Finalizado' }
  ];
  const indice = (urgente
    ? { enviada: 0, propuesta: 1, cita: 2, curso: 3, finalizado: 4 }
    : { enviada: 0, propuesta: 0, pendiente: 1, recibido: 2, cita: 3, curso: 4, finalizado: 5 })[sol.estado];

  const lineaTiempo = sol.estado === 'cancelado' ? `
    <div class="caja info"><i class="bi bi-x-circle"></i> ${UI.esc(sol.detalle || 'Solicitud cancelada')}</div>` : `
    <ol class="linea-tiempo" aria-label="Estado de la solicitud">
      ${pasos.map((p, i) => `
        <li class="${i < indice ? 'hecho' : i === indice ? 'actual' : ''}" ${i === indice ? 'aria-current="step"' : ''}>
          <span class="fw-semibold">${p.texto}${i === indice ? ' · estado actual' : ''}</span>
          ${p.id === 'recibido' && sol.aceptado && i < indice ? `<br><span class="pequeno texto-gris">${urgente ? 'Coste orientativo aceptado' : 'Aceptado el ' + sol.aceptado.fecha} · ${UI.euros(sol.aceptado.total)} (IVA incl.)</span>` : ''}
          ${p.id === 'cita' && i === indice && sol.cita ? `<br><span class="pequeno">${sol.cita}</span>` : ''}
        </li>`).join('')}
    </ol>`;

  let acciones = '';
  if (sol.estado === 'cita') {
    acciones = `
      <div class="d-flex gap-2">
        <button type="button" id="cambiar" class="btn btn-outline-primary flex-fill">Cambiar cita</button>
        <button type="button" id="cancelar" class="btn btn-outline-danger flex-fill">Cancelar cita</button>
      </div>
      <div class="d-grid mt-2"><button type="button" id="mensaje" class="btn btn-outline-primary">Mensaje al técnico</button></div>`;
  } else if (sol.estado === 'curso') {
    acciones = `<div class="caja info">El técnico está trabajando en tu casa.</div>
      <div class="d-grid"><button type="button" id="mensaje" class="btn btn-outline-primary">Mensaje al técnico</button></div>`;
  } else if (sol.estado === 'recibido') {
    acciones = `<div class="d-grid"><a class="btn btn-primary" href="#/solicitudes/${sol.id}/presupuestos">${sol.presupuestos.length > 1 ? 'Ver y comparar presupuestos' : 'Ver el presupuesto'}</a></div>`;
  } else if (sol.estado === 'enviada' && sol.flujo === 'presupuesto') {
    acciones = `<div class="caja info"><span class="spinner-border spinner-border-sm text-primary me-2" aria-hidden="true"></span>Esperando el presupuesto de ${pro.nombre}. ${teAvisaremos(avisosSol(sol))}</div>`;
  } else if (sol.estado === 'enviada' || sol.estado === 'propuesta') {
    acciones = sol.pros.length === 1
      ? `<div class="d-grid"><a class="btn btn-primary" href="#/solicitudes/${sol.id}/cita">${sol.estado === 'propuesta' ? 'Ver cita propuesta' : 'Ver respuesta del profesional'}</a></div>`
      : `<div class="caja info"><span class="spinner-border spinner-border-sm text-primary me-2" aria-hidden="true"></span>Esperando los presupuestos de ${sol.pros.length} profesionales. ${teAvisaremos(avisosSol(sol))}</div>`;
  } else if (sol.estado === 'pendiente') {
    acciones = `<div class="caja info">Esperando a ${sol.pros.length} profesionales. ${canalesAviso(avisosSol(sol)) ? `Te avisaremos por ${canalesAviso(avisosSol(sol))} cuando llegue cada presupuesto.` : teAvisaremos(avisosSol(sol))}</div>`;
  } else if (sol.estado === 'finalizado') {
    acciones = sol.valoracion
      ? `<div class="caja ok">Valorado con ${sol.valoracion.general} ★. <a href="#/solicitudes/${sol.id}/valorar">Ver valoración</a></div>`
      : `<div class="d-grid"><a class="btn btn-primary" href="#/solicitudes/${sol.id}/valorar">Valorar el servicio</a></div>`;
    acciones += `<div class="d-grid mt-2"><a class="btn btn-outline-primary" href="#/mi-vivienda">Ver factura y garantía en Mi vivienda</a></div>`;
  }

  /* «Ver presupuesto ›» dentro de la tarjeta, como en el boceto: abre el desglose en modo consulta */
  const verPresupuesto = sol.aceptado
    ? (sol.aceptado.pre
      ? `<a href="#/solicitudes/${sol.id}/presupuestos/${sol.aceptado.pre}?ver=1" class="ver-pre">Ver presupuesto ›</a>`
      : `<a href="#" id="ver-pre" class="ver-pre">Ver presupuesto ›</a>`)
    : '';

  return {
    titulo: UI.esc(sol.titulo),
    volver: '/solicitudes',
    nav: 'solicitudes',
    html: `
      <div class="tarjeta">
        <div class="d-flex justify-content-between gap-2">
          <div class="fw-bold">${esp.nombre}${pro ? ' · ' + pro.nombre : ''}</div>
          ${verPresupuesto}
        </div>
        <div class="pequeno">${UI.textoLargo(sol.descripcion || sol.titulo)}</div>
        ${sol.cita && ['cita', 'curso'].includes(sol.estado) ? `<div class="mt-1"><i class="bi bi-calendar-event"></i> ${sol.cita}</div>` : ''}
        ${sol.garantia ? '<div class="pequeno texto-ok mt-1"><i class="bi bi-shield-check"></i> Reparación en garantía · sin coste</div>' : ''}
        ${sol.estado !== 'cancelado' && sol.estado !== 'finalizado' ? `<div class="pequeno texto-gris mt-1" id="avisos-sol">${canalesAviso(avisosSol(sol))
          ? `<i class="bi bi-bell-fill" aria-hidden="true"></i> Avisos por ${canalesAviso(avisosSol(sol))}`
          : '<i class="bi bi-bell-slash" aria-hidden="true"></i> Sin avisos para esta solicitud'}</div>` : ''}
      </div>
      ${sol.retraso && sol.estado === 'cita' ? `<div class="caja aviso" role="status"><i class="bi bi-exclamation-triangle-fill texto-aviso"></i> ${sol.retraso}</div>` : ''}
      ${lineaTiempo}
      ${acciones}
      <div class="d-grid mt-3"><button type="button" id="ayuda" class="btn btn-link"><i class="bi bi-chat-dots"></i> Ayuda MiHogar: hablar con una persona</button></div>`,
    montar(raiz) {
      const on = (sel, fn) => { const el = raiz.querySelector(sel); if (el) el.addEventListener('click', fn); };
      on('#ayuda', () => UI.aviso('Una persona de MiHogar te llamará en menos de 10 minutos.'));
      on('#mensaje', async () => {
        const texto = await UI.confirmar({
          titulo: `Mensaje a ${pro.nombre}`,
          texto: `<label class="form-label" for="txt-msg">Tu mensaje</label>
            <textarea id="txt-msg" class="form-control" rows="3" placeholder="Por ejemplo: el portero automático no funciona, llama al móvil"></textarea>`,
          si: 'Enviar mensaje', no: 'Cancelar',
          alAbrir: {
            validar: el => { const t = el.querySelector('#txt-msg'); const ok = t.value.trim().length > 0; t.classList.toggle('is-invalid', !ok); return ok; },
            valor: () => true
          }
        });
        if (texto) UI.aviso(`Mensaje enviado a ${pro.nombre}.`);
      });
      on('#ver-pre', e => {
        e.preventDefault();
        UI.aviso(`Presupuesto aceptado el ${sol.aceptado.fecha} · ${UI.euros(sol.aceptado.total)} (IVA incl.)`);
      });
      on('#cambiar', async () => {
        /* Huecos de los días alrededor de la cita actual (o de esta semana) */
        const iCita = DIAS.findIndex(d => d.id !== 'hoy' && (sol.cita || '').startsWith(d.largo + ' ·'));
        const desde = Math.max(1, (iCita > 0 ? iCita : 1) - 2);
        const opciones = DIAS.slice(desde, desde + 8)
          .flatMap(d => Datos.libres(pro, d.id).map(h => ({ dia: d, hora: h })))
          .filter(o => `${o.dia.largo} · ${o.hora}` !== sol.cita);
        if (!opciones.length) { UI.aviso(`${pro.nombre} no tiene otros huecos esos días.`); return; }
        const elegida = await UI.confirmar({
          titulo: 'Cambiar cita',
          texto: `<p>Horas libres de ${pro.nombre}. Elige la que te venga bien:</p>
            ${opciones.map((o, i) => `<label class="opcion-check"><input type="radio" name="nueva" value="${i}"><span>${o.dia.largo} · ${o.hora}</span></label>`).join('')}
            <div class="text-danger pequeno d-none err-eleccion" role="alert">Elige la nueva hora.</div>
            <p class="pequeno texto-gris mb-0">Cambiarla es gratis hasta 24 h antes o si el técnico se retrasa.</p>`,
          si: 'Cambiar cita', no: 'Mantener la actual',
          alAbrir: {
            validar: el => { const ok = !!el.querySelector('input[name=nueva]:checked'); el.querySelector('.err-eleccion').classList.toggle('d-none', ok); return ok; },
            valor: el => opciones[+el.querySelector('input[name=nueva]:checked').value]
          }
        });
        if (!elegida) return;
        Store.cambiar(s => {
          const x = s.solicitudes.find(y => y.id === sol.id);
          x.cita = `${elegida.dia.largo} · ${elegida.hora}`;
          x.detalle = `${elegida.dia.corto} ${elegida.hora}`;
          x.retraso = null;
        });
        UI.aviso(`Cita cambiada a ${elegida.dia.largo} · ${elegida.hora}. Avisaremos a ${pro.nombre}.`);
        App.pintar();
      });
      /* 20 · Confirmación al cancelar una cita */
      on('#cancelar', async () => {
        const ok = await UI.confirmar({
          titulo: '¿Cancelar la cita?',
          texto: `<p class="fw-semibold mb-1">${esp.nombre} · ${pro.nombre}</p>
            <p class="mb-2">${sol.cita}</p>
            <p class="caja ok">${sol.retraso
              ? `Sin coste: aunque faltan menos de 24 h, el técnico se ha retrasado. Avisaremos a ${pro.nombre}.`
              : `Sin coste: faltan más de 24 h. Avisaremos a ${pro.nombre}.`}</p>
            <label class="form-label" for="motivo-c">Motivo (opcional)</label>
            <select id="motivo-c" class="form-select">
              <option value="">Sin indicar</option><option>El técnico llega tarde</option>
              <option>Ya no lo necesito</option><option>He encontrado otro profesional</option><option>No estaré en casa</option>
            </select>`,
          si: 'Sí, cancelar cita', no: 'No, mantenerla', peligro: true
        });
        if (!ok) return;
        Store.cambiar(s => {
          const x = s.solicitudes.find(y => y.id === sol.id);
          x.estado = 'cancelado';
          x.detalle = 'Cancelada por ti · sin coste';
        });
        UI.aviso(`Cita cancelada sin coste. Hemos avisado a ${pro.nombre}.`);
        App.pintar();
      });
    }
  };
};

/* 21 · Valorar el servicio / incidencia (21b · valoración enviada) */
Pantallas.valorar = ({ m, params }) => {
  const sol = Store.solicitud(m[1]);
  if (!sol) return UI.pendiente('21', 'Solicitud no encontrada', '/solicitudes');
  const pro = Datos.profesional(sol.pros[0]);
  if (sol.estado !== 'finalizado') {
    return {
      titulo: '¿Qué tal el servicio?', volver: `/solicitudes/${sol.id}`, nav: 'solicitudes',
      html: `<div class="caja info">Podrás valorar el servicio cuando ${pro.nombre} termine el trabajo.</div>
        <a class="btn btn-outline-primary" href="#/solicitudes/${sol.id}">Ver estado de la solicitud</a>`
    };
  }
  const v = sol.valoracion || {};
  const enviada = sol.valoracion && !params.has('editar');
  const criterios = [
    { id: 'general', texto: 'Valoración general', grande: true },
    { id: 'puntualidad', texto: 'Puntualidad' },
    { id: 'calidad', texto: 'Calidad del trabajo' },
    { id: 'precio', texto: 'Precio según presupuesto' }
  ];
  const estrellas = c => `
    <fieldset class="estrellas ${c.grande ? 'grandes' : ''} mb-3" data-campo="${c.id}" ${enviada ? 'disabled' : ''}>
      <legend class="form-label fs-6 ${c.grande ? '' : 'fw-normal'}">${c.texto}${c.grande ? ' <span class="obligatorio">*</span>' : ''}</legend>
      <div class="d-flex">
      ${[1, 2, 3, 4, 5].map(n => `
        <input type="radio" class="btn-check" name="${c.id}" id="${c.id}-${n}" value="${n}" ${v[c.id] === n ? 'checked' : ''}>
        <label for="${c.id}-${n}" class="${v[c.id] >= n ? 'llena' : ''}" title="${n} de 5">★<span class="visually-hidden">${n} de 5</span></label>`).join('')}
      </div>
    </fieldset>`;

  return {
    titulo: '¿Qué tal el servicio?',
    volver: `/solicitudes/${sol.id}`,
    nav: 'solicitudes',
    html: `
      <p class="mb-1 fw-semibold">${UI.esc(sol.titulo)} · ${pro.nombre}</p>
      <p class="texto-gris pequeno">Finalizado el ${sol.finalizadoEl || 'día de la cita'}</p>
      ${enviada ? '<div class="caja ok fw-semibold" role="status"><i class="bi bi-check-circle-fill texto-ok"></i> Valoración enviada</div>' : ''}
      <form id="f-valorar" novalidate>
        ${criterios.map(estrellas).join('')}
        <div id="err-val" class="text-danger pequeno d-none" role="alert">Elige cuántas estrellas le das en la valoración general.</div>
        <label class="form-label" for="comentario">Comentario (opcional)</label>
        <textarea id="comentario" class="form-control mb-3" rows="3" ${enviada ? 'disabled' : ''}>${UI.esc(v.comentario || '')}</textarea>
        ${enviada
          ? `<div class="d-grid"><a class="btn btn-outline-primary" href="#/solicitudes/${sol.id}/valorar?editar=1">Editar valoración</a></div>`
          : '<div class="d-grid"><button class="btn btn-primary">Enviar valoración</button></div>'}
      </form>
      <section class="seccion">
        <h3>¿Algo ha quedado mal?</h3>
        <p>Avisa al profesional. Si está en garantía, quedará registrado.</p>
        <div class="d-grid"><button type="button" id="incidencia" class="btn btn-outline-danger">Notificar una incidencia</button></div>
        ${(sol.incidencias || []).map(i => `<div class="caja aviso pequeno mt-2"><strong>Incidencia enviada:</strong> ${UI.textoLargo(i)}</div>`).join('')}
      </section>
      <a class="caja ok d-block text-decoration-none text-reset" href="#/mi-vivienda"><i class="bi bi-check-circle-fill texto-ok"></i> Factura y garantía guardadas en Mi vivienda ›</a>`,
    montar(raiz) {
      raiz.querySelectorAll('.estrellas').forEach(fs => fs.querySelectorAll('input').forEach(inp => inp.addEventListener('change', () => {
        fs.querySelectorAll('label').forEach((l, i) => l.classList.toggle('llena', i < +inp.value));
        if (fs.dataset.campo === 'general') raiz.querySelector('#err-val').classList.add('d-none');
      })));
      raiz.querySelector('#f-valorar').addEventListener('submit', e => {
        e.preventDefault();
        const val = id => { const r = raiz.querySelector(`input[name=${id}]:checked`); return r ? +r.value : null; };
        if (!val('general')) { raiz.querySelector('#err-val').classList.remove('d-none'); return; }
        Store.cambiar(s => {
          const x = s.solicitudes.find(y => y.id === sol.id);
          x.valoracion = {
            general: val('general'), puntualidad: val('puntualidad'), calidad: val('calidad'), precio: val('precio'),
            comentario: raiz.querySelector('#comentario').value.trim()
          };
          x.detalle = `Dic 2026 · Valorado con ${x.valoracion.general} ★`;
        });
        UI.ir(`/solicitudes/${sol.id}/valorar`);
        App.pintar();
        UI.aviso('Valoración enviada. ¡Gracias!', { accion: 'Editar', href: `/solicitudes/${sol.id}/valorar?editar=1` });
      });
      raiz.querySelector('#incidencia').addEventListener('click', async () => {
        const datos = await UI.confirmar({
          titulo: 'Notificar una incidencia',
          texto: `<p>Cuéntanos qué ha quedado mal. Se lo enviaremos a ${pro.nombre} y quedará registrado en la garantía.</p>
            <label class="form-label" for="txt-inc">¿Qué ocurre? <span class="obligatorio">*</span></label>
            <textarea id="txt-inc" class="form-control" rows="3"></textarea>
            <div class="invalid-feedback">Describe brevemente el problema.</div>`,
          si: 'Enviar incidencia', no: 'Cancelar',
          alAbrir: {
            validar: el => { const t = el.querySelector('#txt-inc'); const ok = t.value.trim().length > 0; t.classList.toggle('is-invalid', !ok); return ok; },
            valor: el => el.querySelector('#txt-inc').value.trim()
          }
        });
        if (!datos) return;
        Store.cambiar(s => {
          const x = s.solicitudes.find(y => y.id === sol.id);
          x.incidencias = [...(x.incidencias || []), datos];
        });
        UI.aviso(`Incidencia enviada a ${pro.nombre}. Queda registrada en la garantía.`);
        App.pintar({ mantenerScroll: true });
      });
    }
  };
};

/* Página de apoyo para moderar los tests (no forma parte del diseño).
   Ningún botón saca del panel: se prepara todo y luego se pulsa «Empezar el test» */
Pantallas.demo = () => {
  const s = Store.get();
  const campana = Store.solicitud('campana-extractora');
  const nuevas = s.solicitudes.filter(x => x.id.startsWith('sol-') || x.id.startsWith('rep-')).length;
  return {
    titulo: 'Moderación del test',
    nav: false,
    html: `
      <p class="texto-gris">Página interna para preparar cada sesión. No la ven los participantes.</p>
      <div class="tarjeta">
        <div class="tarjeta-titulo mb-1">Estado actual</div>
        <div>Sesión: <strong>${s.sesion ? 'iniciada como Marta' : 'cerrada'}</strong></div>
        <div>Campana extractora: <strong>${ESTADOS[campana.estado].texto}${campana.estado === 'finalizado' && !campana.valoracion ? ' (pendiente de valorar)' : ''}</strong></div>
        <div>Solicitudes creadas durante el test: <strong>${nuevas}</strong></div>
      </div>
      <div class="d-grid gap-2">
        <button type="button" class="btn btn-outline-primary" id="d-sesion">Reiniciar y entrar como Marta</button>
        <button type="button" class="btn btn-outline-primary" id="d-reiniciar">Reiniciar con la sesión cerrada (para probar acceso o registro)</button>
        <button type="button" class="btn btn-outline-primary" id="d-campana" ${campana.estado === 'finalizado' ? 'disabled' : ''}>Terminar el trabajo de la campana (para E3: valorar)</button>
        <a class="btn btn-primary mt-2" href="#/">Empezar el test (ir a Inicio)</a>
      </div>`,
    montar(raiz) {
      raiz.querySelector('#d-sesion').addEventListener('click', () => {
        Store.reiniciar();
        Store.cambiar(st => { st.sesion = true; });
        UI.aviso('Datos reiniciados. Sesión iniciada como Marta.');
        App.pintar();
      });
      raiz.querySelector('#d-reiniciar').addEventListener('click', () => {
        Store.reiniciar();
        UI.aviso('Datos reiniciados. Sesión cerrada.');
        App.pintar();
      });
      raiz.querySelector('#d-campana').addEventListener('click', () => {
        Store.finalizar('campana-extractora');
        UI.aviso('La campana queda finalizada y pendiente de valorar.');
        App.pintar();
      });
    }
  };
};
