/* Pantallas 09 / 09b (describir), 10 (franjas), 11 (revisar), 11b (enviada), 12 / 12b (cita propuesta) */

/* Crea un borrador nuevo de solicitud */
function nuevoBorrador(pro, urgente) {
  const p = pro ? Datos.profesional(pro) : null;
  return {
    esp: p ? p.esp : '',
    descripcion: '',
    urgente: !!urgente,
    fotos: 0,
    fotosPrev: [],
    pros: p ? [p.id] : [],
    dia: urgente ? 'hoy' : 'mie',
    franjas: [],
    recibe: 'marta',
    origen: p ? `/profesionales/${p.id}${urgente ? '?hoy=1' : ''}` : '/'
  };
}

/* Título breve para listas: hasta 30 caracteres sin cortar palabras */
function tituloCorto(texto) {
  const t = texto.trim();
  if (t.length <= 30) return t;
  return t.slice(0, 31).replace(/\s+\S*$/, '').replace(/\s+(de|la|el|en|y|a|del|los|las)$/i, '') + '…';
}

function textoFranja(f) {
  return `${Datos.dia(f.dia).etq} ${f.hora}`;
}

function textoRecibe(b) {
  return Datos.contacto(b.recibe).corto;
}

/* Avisos de una solicitud: por defecto, los del perfil */
function avisosDe(b) {
  const u = Store.get().usuario;
  return b.avisos || { whatsapp: u.avisoWhatsapp, email: u.avisoEmail };
}

/* Canales de aviso de una solicitud ya enviada (las de ejemplo usan los del perfil) */
function avisosSol(sol) {
  const u = Store.get().usuario;
  return (sol && sol.avisos) || { whatsapp: u.avisoWhatsapp, email: u.avisoEmail };
}
function canalesAviso(av) {
  return [av.whatsapp && 'WhatsApp', av.email && 'email'].filter(Boolean).join(' y ');
}
/* «Te avisaremos por WhatsApp.» o, sin avisos, dónde mirar */
function teAvisaremos(av) {
  const c = canalesAviso(av);
  return c ? `Te avisaremos por ${c}.` : 'Has quitado los avisos: entra en Solicitudes para ver si hay respuesta.';
}

function textoAvisos(av) {
  if (!av) av = avisosSol(null);
  const canales = [av.whatsapp && 'WhatsApp', av.email && 'email'].filter(Boolean);
  return canales.length ? 'Avisos por ' + canales.join(' y ') : 'Sin avisos';
}

/* Urgente si se marcó el interruptor o se eligió una franja de hoy */
function esUrgente(b) {
  return !!b.urgente || b.franjas.some(f => f.dia === 'hoy');
}

/* Reduce una foto a una miniatura ligera para poder guardarla en el navegador */
function miniatura(archivo) {
  return new Promise(resolver => {
    const lector = new FileReader();
    lector.onload = () => {
      const img = new Image();
      img.onload = () => {
        const lado = 240, k = Math.min(1, lado / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolver(c.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = () => resolver(null);
      img.src = lector.result;
    };
    lector.onerror = () => resolver(null);
    lector.readAsDataURL(archivo);
  });
}

/* Coste orientativo de 1 h de trabajo con el primer profesional elegido */
function costeOrientativo(b) {
  const p = Datos.profesional(b.pros[0]);
  const urg = b.franjas.some(f => f.dia === 'hoy') && p.urgencia;
  return {
    texto: `${p.precioHora} €/h + ${p.desplazamiento} € desplazamiento${urg ? ` + ${p.urgencia} € urgencia` : ''} (IVA incl.)`,
    total: p.precioHora + p.desplazamiento + (urg ? p.urgencia : 0),
    urg
  };
}

/* 09 · Paso 1 de 3 */
Pantallas.solicitudNueva = ({ params }) => {
  /* Llegar con ?esp= o ?equipo= también empieza una solicitud nueva (si no, se reutilizaba un borrador a medias) */
  if (params.has('pro') || params.has('nuevo') || params.has('esp') || params.has('equipo') || !Store.get().borrador) {
    const b = nuevoBorrador(params.get('pro'), params.has('hoy'));
    /* Desde el catálogo (07) o Equipos (28) llega el servicio ya elegido */
    if (params.get('esp')) {
      b.esp = params.get('esp');
      if (params.has('varios')) b.pros = Datos.delEsp(b.esp, true).map(p => p.id);
    }
    /* Revisión programada desde Equipos (28): queda ligada al equipo */
    if (params.get('equipo')) {
      const eq = Datos.equipo(params.get('equipo'));
      b.equipo = params.get('equipo');
      b.descripcion = eq ? `Revisión periódica: ${eq.nombre} ${eq.marca}`.trim() : '';
      b.origen = '/mi-vivienda/equipos';
      /* Una revisión no es urgente: el calendario se abre en la fecha de la próxima revisión */
      b.urgente = false;
      if (eq && eq.proxima) b.dia = Datos.diaDesde(eq.proxima);
      else b.dia = 'lun';
    }
    Store.cambiar(s => { s.borrador = b; });
    /* Quita ?pro=… de la dirección para que al repintar no se cree otro borrador */
    App.reemplazar('/solicitudes/nueva');
  }
  const b = Store.get().borrador;
  const pros = b.esp ? Datos.delEsp(b.esp, true) : [];
  /* Desde «Editar» de la 11 solo se cambia lo necesario y se vuelve a revisar */
  const editar = params.get('editar');
  const volver = editar ? '/solicitudes/nueva/revisar' : (b.origen || '/');
  /* Revisión de un equipo (28): el servicio es el de ese equipo y no se cambia */
  const eqFijo = b.equipo && Datos.equipo(b.equipo);

  return {
    titulo: 'Pedir presupuesto',
    volver,
    nav: 'buscar',
    html: `
      <p class="paso">Paso 1 de 3 · Describe el problema</p>
      <div class="progreso" role="progressbar" aria-label="Paso 1 de 3" aria-valuemin="0" aria-valuemax="3" aria-valuenow="1"><div style="width: 33%"></div></div>
      <form id="f-sol" novalidate>
        <div class="mb-3">
          ${eqFijo ? `
          <div class="fila-etiqueta"><span class="form-label" id="s-esp-etq">Servicio</span><span class="nota-obligatorio">* Campo obligatorio</span></div>
          <div id="s-esp" class="campo-fijo" tabindex="-1" aria-labelledby="s-esp-etq">
            ${Datos.especialidad(b.esp).nombre} · revisión de ${UI.esc(eqFijo.nombre)} (${UI.esc(eqFijo.marca)})
          </div>
          <div class="form-text">Es la revisión de este equipo. Para otro servicio, pide una solicitud nueva desde Buscar.</div>` : `
          <div class="fila-etiqueta"><label class="form-label" for="s-esp">Servicio <span class="obligatorio">*</span></label><span class="nota-obligatorio">* Campo obligatorio</span></div>
          <select id="s-esp" class="form-select" required>
            <option value="">Elige un servicio</option>
            ${ESPECIALIDADES.map(e => `<option value="${e.id}" ${e.id === b.esp ? 'selected' : ''}>${e.nombre}</option>`).join('')}
          </select>
          <div class="invalid-feedback">Elige el servicio que necesitas.</div>`}
        </div>
        <div class="mb-3">
          <label class="form-label" for="s-desc">¿Qué ocurre? <span class="obligatorio">*</span></label>
          <textarea id="s-desc" class="form-control" rows="3" required
            placeholder="Por ejemplo: fuga de agua bajo el fregadero de la cocina">${UI.esc(b.descripcion)}</textarea>
          <div class="invalid-feedback">Cuéntanos brevemente qué ocurre.</div>
        </div>
        ${eqFijo ? '<input type="checkbox" id="s-urg" hidden>' : `
        <div class="fila-interruptor mb-3">
          <label class="fw-semibold" for="s-urg">Es urgente: priorizar profesionales con hueco hoy</label>
          <div class="form-check form-switch m-0">
            <input class="form-check-input" type="checkbox" role="switch" id="s-urg" ${b.urgente ? 'checked' : ''}>
          </div>
        </div>`}
        <div class="mb-3">
          <span class="form-label d-block">Fotos (opcional)</span>
          <div class="fotos">
            ${(b.fotosPrev || []).map((src, i) => `
              <div class="foto-mini">
                <img src="${src}" alt="Foto ${i + 1} adjunta">
                <button type="button" class="quitar-foto" data-i="${i}" aria-label="Quitar la foto ${i + 1}"><i class="bi bi-x-lg"></i></button>
              </div>`).join('')}
            <label class="foto-anadir" for="s-fotos"><i class="bi bi-plus-lg" aria-hidden="true"></i>Añadir</label>
          </div>
          <input id="s-fotos" type="file" accept="image/*" multiple class="visually-hidden">
        </div>
        <fieldset class="mb-3">
          <legend class="form-label fs-6">Enviar a <span class="obligatorio">*</span></legend>
          <div id="lista-pros">
            ${pros.length ? pros.map(p => `
              <label class="opcion-check">
                <input type="checkbox" name="pro" value="${p.id}" ${b.pros.includes(p.id) ? 'checked' : ''}>
                <span><strong>${p.nombre}</strong><br><span class="pequeno texto-gris">${p.nota ? UI.nota(p.nota) + ' ★ · ' : 'Recomendado por ' + UI.esc(p.recomendadoPor) + ' · '}${b.urgente && !Datos.libreHoy(p) ? 'sin hueco hoy' : 'Próx. hueco: ' + p.proxHueco}</span></span>
              </label>`).join('') : '<p class="texto-gris pequeno">Elige primero el servicio.</p>'}
          </div>
          <div id="err-pros" class="text-danger pequeno d-none">Elige al menos un profesional.</div>
          <a href="#/profesionales/anadir?desde=solicitud" class="d-inline-block mt-1">+ Añadir otro profesional o uno recomendado</a>
        </fieldset>
        <div class="d-grid"><button type="submit" class="btn btn-primary">${editar ? 'Guardar y volver a revisar' : 'Siguiente: elegir horario'}</button></div>
      </form>`,
    montar(raiz) {
      const f = raiz.querySelector('#f-sol');
      const guardarCampos = () => Store.cambiar(s => {
        s.borrador.descripcion = raiz.querySelector('#s-desc').value;
        s.borrador.urgente = raiz.querySelector('#s-urg').checked;
        s.borrador.pros = [...raiz.querySelectorAll('input[name=pro]:checked')].map(i => i.value);
      });
      /* Guarda lo escrito al momento, por si sale a añadir un profesional (08) */
      raiz.querySelector('#s-desc').addEventListener('input', guardarCampos);
      raiz.querySelectorAll('input[name=pro]').forEach(i => i.addEventListener('change', guardarCampos));
      raiz.querySelector('#s-esp').addEventListener('change', e => {
        guardarCampos();
        Store.cambiar(s => { s.borrador.esp = e.target.value; s.borrador.pros = []; s.borrador.franjas = []; });
        App.pintar();
      });
      raiz.querySelector('#s-urg').addEventListener('change', () => { guardarCampos(); App.pintar(); });
      raiz.querySelector('#s-fotos').addEventListener('change', async e => {
        guardarCampos();
        const nuevas = (await Promise.all([...e.target.files].map(miniatura))).filter(Boolean);
        Store.cambiar(s => {
          s.borrador.fotosPrev = [...(s.borrador.fotosPrev || []), ...nuevas].slice(0, 6);
          s.borrador.fotos = s.borrador.fotosPrev.length;
        });
        App.pintar({ mantenerScroll: true });
      });
      raiz.querySelectorAll('.quitar-foto').forEach(btn => btn.addEventListener('click', () => {
        guardarCampos();
        Store.cambiar(s => {
          s.borrador.fotosPrev.splice(+btn.dataset.i, 1);
          s.borrador.fotos = s.borrador.fotosPrev.length;
        });
        UI.aviso('Foto quitada.');
        App.pintar({ mantenerScroll: true });
      }));
      f.addEventListener('submit', e => {
        e.preventDefault();
        guardarCampos();
        f.classList.add('was-validated');
        const sinPros = !Store.get().borrador.pros.length;
        raiz.querySelector('#err-pros').classList.toggle('d-none', !sinPros || !Store.get().borrador.esp);
        if (!f.checkValidity() || sinPros) {
          const primero = f.querySelector(':invalid') || raiz.querySelector('input[name=pro]');
          if (primero) primero.focus();
          return;
        }
        Store.cambiar(s => {
          s.borrador.dia = s.borrador.urgente ? 'hoy' : (s.borrador.dia || 'mie');
          /* Revisión de un equipo: se abre en el primer día con hueco desde la fecha de la revisión */
          const eq = s.borrador.equipo && s.equipos.find(x => x.id === s.borrador.equipo);
          if (eq && eq.proxima && !s.borrador.franjas.length) {
            const desde = DIAS.findIndex(d => d.id === Datos.diaDesde(eq.proxima));
            const conHueco = DIAS.slice(desde).find(d => s.borrador.pros.some(id => Datos.libres(Datos.profesional(id), d.id).length));
            if (conHueco) s.borrador.dia = conHueco.id;
          }
          s.borrador.franjas = s.borrador.franjas.filter(fr => s.borrador.pros.some(id => Datos.libres(Datos.profesional(id), fr.dia).includes(fr.hora)));
        });
        if (editar) {
          /* Si con el cambio ya no vale ninguna franja elegida, hay que elegirla de nuevo */
          if (!Store.get().borrador.franjas.length) {
            UI.aviso('Con este cambio hay que elegir de nuevo el horario.');
            UI.ir('/solicitudes/nueva/horario?editar=franjas');
          } else {
            UI.ir('/solicitudes/nueva/revisar');
          }
          return;
        }
        UI.ir(Store.get().sesion ? '/solicitudes/nueva/horario' : '/registro?desde=solicitud');
      });
      /* Lleva directamente al campo que se quiere editar */
      const objetivo = { servicio: '#s-esp', descripcion: '#s-desc', fotos: '.fotos', pros: '#lista-pros' }[editar];
      if (objetivo && App._editadoNav !== App.navegaciones) {
        App._editadoNav = App.navegaciones;
        /* Después de que la pantalla se pinte y ponga el foco en el título */
        setTimeout(() => {
          const el = raiz.querySelector(objetivo);
          el.scrollIntoView({ block: 'center' });
          if (el.focus) el.focus({ preventScroll: true });
        }, 50);
      }
    }
  };
};

/* 10 · Paso 2 de 3 */
Pantallas.solicitudHorario = ({ params } = { params: new URLSearchParams() }) => {
  const editar = params.get('editar');
  const b = Store.get().borrador;
  if (!b || !b.pros.length) return Pantallas.solicitudNueva({ params: new URLSearchParams() });
  const pros = b.pros.map(Datos.profesional);
  const libresDia = dia => [...new Set(pros.flatMap(p => Datos.libres(p, dia)))].sort();
  const horas = libresDia(b.dia);
  const elegida = h => b.franjas.some(f => f.dia === b.dia && f.hora === h);
  const nElegidas = dia => b.franjas.filter(f => f.dia === dia).length;
  const hayHoy = b.franjas.some(f => f.dia === 'hoy');
  const urg = pros[0].urgencia;
  /* Calendario por páginas de 5 días: se ve la página del día elegido y «Más días» avanza */
  const POR_PAGINA = 5;
  const idxDia = Math.max(0, DIAS.findIndex(d => d.id === b.dia));
  const pagina = Math.floor(idxDia / POR_PAGINA);
  const visibles = DIAS.slice(pagina * POR_PAGINA, pagina * POR_PAGINA + POR_PAGINA);
  const hayMas = (pagina + 1) * POR_PAGINA < DIAS.length;
  const mesIni = visibles[0].mesLargo, mesFin = visibles[visibles.length - 1].mesLargo;

  return {
    titulo: '¿Cuándo te viene bien?',
    volver: editar ? '/solicitudes/nueva/revisar' : '/solicitudes/nueva',
    nav: 'buscar',
    html: `
      <p class="paso">Paso 2 de 3 · Disponibilidad</p>
      <div class="progreso" role="progressbar" aria-label="Paso 2 de 3" aria-valuemin="0" aria-valuemax="3" aria-valuenow="2"><div style="width: 67%"></div></div>
      <p class="mes-dias" aria-live="polite">${mesIni === mesFin ? mesIni : mesIni + ' – ' + mesFin}</p>
      <div class="dias mb-3">
        ${pagina > 0 ? `<button type="button" class="dia mas" id="dias-ant" aria-label="Días anteriores"><i class="bi bi-chevron-left" aria-hidden="true"></i></button>` : ''}
        <div class="dias-lista" role="tablist" aria-label="Día">
        ${visibles.map(d => `<button type="button" role="tab" class="dia ${d.id === b.dia ? 'activo' : ''}" data-dia="${d.id}"
            aria-selected="${d.id === b.dia}">${d.corto}<strong>${d.num}</strong>
            <span class="punto">${nElegidas(d.id) ? '● ' + nElegidas(d.id) : (libresDia(d.id).length ? '' : 'completo')}</span></button>`).join('')}
        </div>
        ${hayMas ? `<button type="button" class="dia mas" id="dias-sig" aria-label="Ver más días">Más<strong><i class="bi bi-chevron-right" aria-hidden="true"></i></strong><span class="punto">días</span></button>` : ''}
      </div>
      <fieldset>
        <legend class="fs-6 fw-semibold">${pros.length === 1 ? `Horas libres de ${pros[0].nombre}.` : 'Horas en las que al menos uno está libre.'} Elige una o varias.</legend>
        ${horas.length ? horas.map(h => `
          <label class="opcion-check">
            <input type="checkbox" class="franja" value="${h}" ${elegida(h) ? 'checked' : ''}>
            <span class="flex-grow-1">${h}</span>${elegida(h) ? '<span class="estado">Elegida</span>' : ''}
          </label>`).join('') : '<p class="texto-gris">No tiene horas libres este día. Prueba otro día.</p>'}
        <p class="pequeno texto-gris">Solo se muestran las horas en las que el profesional está libre.</p>
      </fieldset>
      ${hayHoy && urg ? `<div class="caja aviso"><i class="bi bi-exclamation-triangle"></i> Has elegido hoy: se aplica la tarifa de urgencia del profesional (+${urg} €).</div>` : ''}
      <div id="err-franja" class="text-danger pequeno d-none" role="alert">Elige al menos una franja horaria.</div>

      <h2 class="mt-4">¿Quién recibirá al profesional?</h2>
      <label class="visually-hidden" for="recibe">Quién recibirá al profesional</label>
      <select id="recibe" class="form-select">
        ${CONTACTOS.map(c => `<option value="${c.id}" ${b.recibe === c.id ? 'selected' : ''}>${c.texto}</option>`).join('')}
      </select>
      ${b.alternativo ? `
        <div class="alternativo mt-2">
          <span><span class="pequeno texto-gris d-block">Contacto alternativo</span>${UI.esc(b.alternativo)}</span>
          <button type="button" id="quitar-alt" class="btn btn-outline-danger btn-sm">Quitar</button>
        </div>` : `
        <button type="button" id="anadir-alt" class="btn btn-link p-0 mt-2 fw-semibold" aria-expanded="false" aria-controls="form-alt">+ Añadir contacto alternativo</button>
        <div id="form-alt" class="tarjeta mt-2 d-none">
          <p class="pequeno texto-gris mb-2">Por si el profesional no localiza a quien le recibe.</p>
          <label class="form-label" for="alt-sel">Contacto alternativo</label>
          <select id="alt-sel" class="form-select mb-2">
            ${CONTACTOS.filter(c => c.id !== b.recibe).map(c => `<option value="${c.id}">${c.texto}</option>`).join('')}
            <option value="otro">Otra persona…</option>
          </select>
          <div id="alt-otro" class="d-none">
            <label class="form-label" for="alt-nombre">Nombre <span class="obligatorio">*</span></label>
            <input id="alt-nombre" class="form-control mb-1" placeholder="Por ejemplo: Lola (vecina)">
            <div class="invalid-feedback mb-2">Escribe su nombre.</div>
            ${UI.campoTelefono({ id: 'alt-tel', etiqueta: 'Teléfono' })}
          </div>
          <div class="d-flex gap-2 mt-3">
            <button type="button" id="cancelar-alt" class="btn btn-outline-primary flex-fill">Cancelar</button>
            <button type="button" id="guardar-alt" class="btn btn-primary flex-fill">Añadir</button>
          </div>
        </div>`}
      <div class="caja info pequeno"><i class="bi bi-lock-fill" aria-hidden="true"></i> Tu dirección solo se comparte al confirmar la cita.</div>
      <div class="d-grid mt-3"><button type="button" id="siguiente" class="btn btn-primary">${editar ? 'Guardar y volver a revisar' : 'Siguiente: revisar y enviar'}</button></div>`,
    montar(raiz) {
      raiz.querySelectorAll('.dia[data-dia]').forEach(btn => btn.addEventListener('click', () => {
        Store.cambiar(s => { s.borrador.dia = btn.dataset.dia; });
        App.pintar({ mantenerScroll: true });
      }));
      /* Cambiar de página de días: se elige el primer día de la página nueva */
      const irPagina = (n, foco) => {
        Store.cambiar(s => { s.borrador.dia = DIAS[n * POR_PAGINA].id; });
        App.pintar({ mantenerScroll: true });
        const b2 = document.getElementById(foco) || document.querySelector('.dia.activo');
        if (b2) b2.focus();
      };
      const sig = raiz.querySelector('#dias-sig'); if (sig) sig.addEventListener('click', () => irPagina(pagina + 1, 'dias-sig'));
      const ant = raiz.querySelector('#dias-ant'); if (ant) ant.addEventListener('click', () => irPagina(pagina - 1, 'dias-ant'));
      raiz.querySelectorAll('.franja').forEach(chk => chk.addEventListener('change', () => {
        Store.cambiar(s => {
          const bb = s.borrador;
          bb.franjas = bb.franjas.filter(f => !(f.dia === bb.dia && f.hora === chk.value));
          if (chk.checked) bb.franjas.push({ dia: bb.dia, hora: chk.value });
          const orden = DIAS.map(d => d.id);
          bb.franjas.sort((x, y) => orden.indexOf(x.dia) - orden.indexOf(y.dia) || x.hora.localeCompare(y.hora));
        });
        App.pintar({ mantenerScroll: true });
      }));
      const recibe = raiz.querySelector('#recibe');
      recibe.addEventListener('change', () => {
        Store.cambiar(s => {
          s.borrador.recibe = recibe.value;
          /* El alternativo no puede ser la misma persona que recibe */
          if (s.borrador.alternativo && s.borrador.alternativo === Datos.contacto(recibe.value).texto) s.borrador.alternativo = null;
        });
        App.pintar({ mantenerScroll: true });
      });
      /* Contacto alternativo (como en el boceto) */
      const on = (sel, ev, fn) => { const el = raiz.querySelector(sel); if (el) el.addEventListener(ev, fn); };
      on('#anadir-alt', 'click', e => {
        raiz.querySelector('#form-alt').classList.remove('d-none');
        e.currentTarget.classList.add('d-none');
        e.currentTarget.setAttribute('aria-expanded', 'true');
        raiz.querySelector('#alt-sel').focus();
      });
      on('#cancelar-alt', 'click', () => {
        raiz.querySelector('#form-alt').classList.add('d-none');
        raiz.querySelector('#anadir-alt').classList.remove('d-none');
        raiz.querySelector('#anadir-alt').setAttribute('aria-expanded', 'false');
      });
      on('#alt-sel', 'change', e => raiz.querySelector('#alt-otro').classList.toggle('d-none', e.target.value !== 'otro'));
      on('#guardar-alt', 'click', () => {
        const sel = raiz.querySelector('#alt-sel').value;
        let texto;
        if (sel === 'otro') {
          const nombre = raiz.querySelector('#alt-nombre');
          const okNombre = nombre.value.trim().length > 0;
          nombre.classList.toggle('is-invalid', !okNombre);
          const okTel = UI.validarTelefono(raiz, 'alt-tel');
          raiz.querySelector('#alt-tel').classList.toggle('is-invalid', !okTel);
          if (!okNombre) { nombre.focus(); return; }
          if (!okTel) { raiz.querySelector('#alt-tel').focus(); return; }
          texto = `${nombre.value.trim()} · ${UI.contacto(raiz, 'alt-tel')}`;
        } else {
          texto = Datos.contacto(sel).texto;
        }
        Store.cambiar(s => { s.borrador.alternativo = texto; });
        UI.aviso('Contacto alternativo añadido.');
        App.pintar({ mantenerScroll: true });
      });
      on('#quitar-alt', 'click', () => {
        Store.cambiar(s => { s.borrador.alternativo = null; });
        UI.aviso('Contacto alternativo quitado.');
        App.pintar({ mantenerScroll: true });
      });
      raiz.querySelector('#siguiente').addEventListener('click', () => {
        const bb = Store.get().borrador;
        if (!bb.franjas.length) {
          raiz.querySelector('#err-franja').classList.remove('d-none');
          raiz.querySelector('#err-franja').scrollIntoView({ block: 'center' });
          return;
        }
        UI.ir('/solicitudes/nueva/revisar');
      });
      if (editar === 'recibe' && App._editadoNav !== App.navegaciones) {
        App._editadoNav = App.navegaciones;
        setTimeout(() => {
          recibe.scrollIntoView({ block: 'center' });
          recibe.focus({ preventScroll: true });
        }, 50);
      }
    }
  };
};

/* 11 · Paso 3 de 3 */
Pantallas.solicitudRevisar = () => {
  const b = Store.get().borrador;
  if (!b || !b.franjas.length) return Pantallas.solicitudHorario();
  const esp = Datos.especialidad(b.esp);
  const pros = b.pros.map(Datos.profesional);
  const coste = costeOrientativo(b);
  const fila = (etq, valor, editar) => `
    <div class="fila-resumen">
      <div><div class="etq">${etq}</div><div>${valor}</div></div>
      <a href="#${editar}" class="align-self-center">Editar<span class="visually-hidden"> ${etq.toLowerCase()}</span></a>
    </div>`;

  return {
    titulo: 'Revisar y enviar',
    volver: '/solicitudes/nueva/horario',
    nav: 'buscar',
    html: `
      <p class="paso">Paso 3 de 3 · Revisa y confirma</p>
      <div class="progreso" role="progressbar" aria-label="Paso 3 de 3" aria-valuemin="0" aria-valuemax="3" aria-valuenow="3"><div style="width: 100%"></div></div>
      ${fila(`Servicio${coste.urg ? ` · hoy con urgencia (+${pros[0].urgencia} €)` : ''}`, `${esp.nombre} · ${UI.textoLargo(b.descripcion)}`, '/solicitudes/nueva?editar=servicio')}
      ${fila('Fotos', b.fotos ? `${b.fotos} foto${b.fotos > 1 ? 's' : ''} adjunta${b.fotos > 1 ? 's' : ''}` : 'Sin fotos', '/solicitudes/nueva?editar=fotos')}
      ${fila('Enviar a', pros.map(p => p.nombre).join(', '), '/solicitudes/nueva?editar=pros')}
      ${fila('Franjas elegidas', b.franjas.map(textoFranja).join(' · '), '/solicitudes/nueva/horario?editar=franjas')}
      ${fila('Recibe al profesional', textoRecibe(b) + (b.alternativo ? `<br><span class="pequeno texto-gris">Alternativo: ${UI.esc(b.alternativo)}</span>` : ''), '/solicitudes/nueva/horario?editar=recibe')}
      <div class="fila-resumen">
        <div class="w-100">
          <div class="etq">Avisos de esta solicitud</div>
          <div class="d-flex gap-4 flex-wrap mt-1">
            <div class="form-check form-switch m-0">
              <input class="form-check-input" type="checkbox" role="switch" id="av-wa" ${avisosDe(b).whatsapp ? 'checked' : ''}>
              <label class="form-check-label" for="av-wa">WhatsApp</label>
            </div>
            <div class="form-check form-switch m-0">
              <input class="form-check-input" type="checkbox" role="switch" id="av-email" ${avisosDe(b).email ? 'checked' : ''}>
              <label class="form-check-label" for="av-email">Email</label>
            </div>
          </div>
          <div id="sin-avisos" class="texto-aviso pequeno mt-1 ${avisosDe(b).whatsapp || avisosDe(b).email ? 'd-none' : ''}" role="status">
            Sin avisos no sabrás cuándo responde el profesional. Solo lo verás entrando en Solicitudes.</div>
        </div>
      </div>
      <div class="caja info">
        ${pros.length > 1
          ? 'Cada profesional te enviará su presupuesto desglosado para que puedas compararlos.'
          : esUrgente(b)
            ? `<strong>Coste orientativo:</strong> ${coste.texto}. Al ser urgente, el profesional te propondrá la cita directamente y el precio final llegará en el presupuesto.`
            : `<strong>Coste orientativo:</strong> ${coste.texto}. ${pros[0].nombre} te enviará un presupuesto desglosado para que lo aceptes antes de la cita.`}
        <br>Sin comisión para ti.
      </div>
      <div class="d-grid"><button type="button" id="enviar" class="btn btn-primary">Confirmar y enviar solicitud</button></div>
      <p class="pequeno texto-gris mt-2 text-center">Cancelación gratis hasta 24 h antes o si el técnico se retrasa.</p>`,
    montar(raiz) {
      const cambiarAvisos = () => {
        const av = { whatsapp: raiz.querySelector('#av-wa').checked, email: raiz.querySelector('#av-email').checked };
        Store.cambiar(s => { s.borrador.avisos = av; });
        raiz.querySelector('#sin-avisos').classList.toggle('d-none', av.whatsapp || av.email);
      };
      raiz.querySelector('#av-wa').addEventListener('change', cambiarAvisos);
      raiz.querySelector('#av-email').addEventListener('change', cambiarAvisos);
      raiz.querySelector('#enviar').addEventListener('click', () => {
        const id = 'sol-' + Date.now().toString(36);
        Store.cambiar(s => {
          const bb = s.borrador;
          s.solicitudes.unshift({
            id,
            titulo: bb.equipo && Datos.equipo(bb.equipo) ? `Revisión ${Datos.equipo(bb.equipo).nombre.toLowerCase()}` : tituloCorto(bb.descripcion),
            esp: bb.esp,
            descripcion: bb.descripcion.trim(),
            pros: bb.pros,
            franjas: bb.franjas,
            recibe: textoRecibe(bb),
            alternativo: bb.alternativo || null,
            avisos: avisosDe(bb),
            urgente: esUrgente(bb),
            flujo: bb.pros.length > 1 ? 'varios' : esUrgente(bb) ? 'urgente' : 'presupuesto',
            equipo: bb.equipo || null,
            fotos: bb.fotos || 0,
            coste: costeOrientativo(bb).total,
            estado: 'enviada',
            enviadaEl: 'hoy ' + new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
            respuestaEn: Date.now() + SEGUNDOS_RESPUESTA * 1000 * (bb.pros.length > 1 ? 2 : 1)
          });
          /* Si es la revisión de un equipo, queda anotada en Equipos (28) */
          if (bb.equipo) { const eq = s.equipos.find(x => x.id === bb.equipo); if (eq) eq.revisionSol = id; }
          s.borrador = null;
        });
        UI.ir(`/solicitudes/nueva/enviada?id=${id}`);
      });
    }
  };
};

/* 11b · Solicitud enviada */
Pantallas.solicitudEnviada = ({ params }) => {
  const sol = Store.solicitud(params.get('id'));
  if (!sol) return Pantallas.inicio();
  const pros = sol.pros.map(Datos.profesional);
  const quien = pros.length === 1 ? pros[0].nombre : 'Los profesionales';
  const urgente = sol.flujo === 'urgente';
  const queEspera = urgente ? 'confirme una de tus franjas' : pros.length === 1 ? 'te envíe su presupuesto' : 'respondan con sus presupuestos';
  const canal = canalesAviso(avisosSol(sol));
  const pasoAviso = canal ? `Te llega el aviso por ${canal}.` : 'Sin avisos: lo verás entrando en Solicitudes.';
  const pasos = urgente
    ? [`${quien} confirma una de tus franjas o te propone otra hora.`, pasoAviso, 'Aceptas la cita desde Solicitudes.']
    : pros.length === 1
      ? [`${quien} te envía su presupuesto con una de tus franjas.`, pasoAviso, 'Lo revisas y, si te encaja, lo aceptas y queda la cita.']
      : ['Cada profesional te envía su presupuesto.', pasoAviso, 'Comparas los presupuestos y eliges uno.'];
  return {
    titulo: 'Nueva solicitud',
    nav: 'buscar',
    html: `
      <div class="exito">
        <div class="circulo"><i class="bi bi-check-lg" aria-hidden="true"></i></div>
        <h2 class="h4 fw-bold">¡Solicitud enviada!</h2>
        <p>${quien} ya la ha${pros.length === 1 ? '' : 'n'} recibido. Te avisaremos en cuanto ${queEspera}.</p>
      </div>
      <div class="tarjeta">
        <div class="d-flex justify-content-between"><strong>Resumen de tu solicitud</strong>${UI.estadoSolicitud('enviada')}</div>
        <div class="mt-2">${Datos.especialidad(sol.esp).nombre} · ${UI.esc(sol.descripcion)}</div>
        <div>${sol.franjas.map(textoFranja).join(' · ')}</div>
        <div class="pequeno texto-gris">Recibe: ${sol.recibe}${sol.alternativo ? ` (alternativo: ${UI.esc(sol.alternativo)})` : ''} · ${textoAvisos(sol.avisos)}</div>
      </div>
      <h2>¿Qué pasa ahora?</h2>
      <ol class="pasos-siguientes">
        ${pasos.map(t => `<li>${t}</li>`).join('')}
      </ol>
      <div class="caja info pequeno">Cancelación gratis hasta 24 h antes o si el técnico se retrasa.</div>
      <div class="d-grid gap-2">
        <a class="btn btn-primary" href="#/solicitudes/${sol.id}${urgente ? '/cita' : ''}">Ver mi solicitud</a>
        <a class="btn btn-outline-primary" href="#/">Volver a Inicio</a>
      </div>`
  };
};

/* 12 · Cita propuesta (y 12b · confirmar rechazo) */
Pantallas.citaPropuesta = ({ m }) => {
  const sol = Store.solicitud(m[1]);
  if (!sol) return UI.pendiente('12', 'Solicitud no encontrada', '/solicitudes');
  const pro = Datos.profesional(sol.pros[0]);
  const esp = Datos.especialidad(sol.esp);
  const cabeceraSol = `
    <div class="tarjeta">
      <div class="pequeno texto-gris">${esp.nombre} · ${pro.nombre}</div>
      <div class="tarjeta-titulo">${UI.esc(sol.descripcion || sol.titulo)}</div>
    </div>`;

  if (sol.estado === 'enviada') {
    return {
      titulo: 'Tu solicitud', volver: '/', nav: 'solicitudes',
      html: `${cabeceraSol}
        <div class="text-center my-4">
          <div class="spinner-border text-primary" role="status" aria-hidden="true"></div>
          <p class="mt-3" aria-live="polite">Esperando a que ${pro.nombre} confirme una de tus franjas…</p>
          <p class="pequeno texto-gris">${teAvisaremos(avisosSol(sol))} Puedes salir de esta pantalla.</p>
        </div>
        <div class="d-grid"><a class="btn btn-outline-primary" href="#/">Volver a Inicio</a></div>`
    };
  }

  if (sol.estado !== 'propuesta') {
    return {
      titulo: 'Tu solicitud', volver: '/', nav: 'solicitudes',
      html: `${cabeceraSol}
        <p>${UI.estadoSolicitud(sol.estado)}</p>
        ${sol.cita ? `<p><strong>Cita:</strong> ${sol.cita}</p>` : ''}
        <div class="d-grid"><a class="btn btn-outline-primary" href="#/">Volver a Inicio</a></div>`
    };
  }

  const f = sol.propuesta;
  const dia = Datos.dia(f.dia);
  const textoCita = `${dia.id === 'hoy' ? 'Hoy' : dia.largo} · ${f.hora}`;

  return {
    titulo: 'Cita propuesta',
    volver: '/',
    nav: 'solicitudes',
    html: `
      ${cabeceraSol}
      <p class="mb-1">El profesional propone:</p>
      <p class="h4 fw-bold mb-1">${textoCita}</p>
      <p class="texto-ok"><i class="bi bi-check-circle"></i> Es una de las franjas que elegiste</p>
      <div class="fila-resumen"><div><div class="etq">Recibe</div>${sol.recibe}${sol.alternativo ? `<br><span class="pequeno texto-gris">Alternativo: ${UI.esc(sol.alternativo)}</span>` : ''}</div></div>
      <div class="fila-resumen"><div><div class="etq">Coste orientativo</div>${sol.garantia ? 'Sin coste: reparación en garantía' : `${UI.euros(sol.coste)} (IVA incl.) · 1 h de trabajo${sol.urgente ? ' con urgencia' : ''}`}</div></div>
      <div class="d-grid gap-2 mt-3">
        <div class="d-flex gap-2">
          <button type="button" id="otra" class="btn btn-outline-primary flex-fill">Proponer otra hora</button>
          <button type="button" id="rechazar" class="btn btn-outline-danger flex-fill">Rechazar…</button>
        </div>
        <button type="button" id="confirmar" class="btn btn-primary">Confirmar cita</button>
      </div>
      <p class="pequeno texto-gris mt-2 text-center">${sol.avisos && !sol.avisos.whatsapp && !sol.avisos.email ? 'Has desactivado los avisos de esta solicitud.' : textoAvisos(sol.avisos).replace('Avisos por', 'Te avisaremos por') + ' al confirmar.'}</p>`,
    montar(raiz) {
      raiz.querySelector('#confirmar').addEventListener('click', () => {
        Store.cambiar(s => {
          const x = s.solicitudes.find(y => y.id === sol.id);
          x.estado = 'cita';
          x.cita = textoCita;
          x.detalle = textoCita;
          /* El coste orientativo aceptado queda como presupuesto consultable desde el estado (19) */
          if (!x.garantia) {
            const preId = 'pre-' + x.id;
            x.presupuestos = [{
              id: preId, pro: pro.id, conIva: true, orientativo: true,
              manoObra: pro.precioHora, materiales: 0, desplazamiento: pro.desplazamiento, urgencia: x.urgente ? pro.urgencia : 0,
              plazo: 1, garantia: '6 meses', muebles: false, pago: 'Al finalizar el trabajo', recibido: 'hoy', estado: 'aceptado'
            }];
            x.aceptado = { fecha: 'hoy', total: Datos.totales(x.presupuestos[0]).total, pre: preId };
          }
        });
        UI.aviso(`Cita confirmada: ${textoCita}.${canalesAviso(avisosSol(sol)) ? ' Te avisaremos por ' + canalesAviso(avisosSol(sol)) + '.' : ''}`);
        UI.ir('/');
      });
      raiz.querySelector('#otra').addEventListener('click', async () => {
        const otras = sol.franjas.filter(x => !(x.dia === f.dia && x.hora === f.hora));
        const opciones = otras.length ? otras : [{ dia: 'mie', hora: '17:00–19:00' }];
        const elegida = await UI.confirmar({
          titulo: 'Proponer otra hora',
          texto: `<p>Elige la franja que prefieres. ${pro.nombre} tendrá que confirmarla.</p>
            ${opciones.map((o, i) => `<label class="opcion-check"><input type="radio" name="otra" value="${i}"><span>${textoFranja(o)}</span></label>`).join('')}
            <div class="text-danger pequeno d-none err-eleccion" role="alert">Elige una franja.</div>`,
          si: 'Enviar propuesta',
          alAbrir: {
            validar: el => { const ok = !!el.querySelector('input[name=otra]:checked'); el.querySelector('.err-eleccion').classList.toggle('d-none', ok); return ok; },
            valor: el => opciones[+el.querySelector('input[name=otra]:checked').value]
          }
        });
        if (!elegida) return;
        Store.cambiar(s => {
          const x = s.solicitudes.find(y => y.id === sol.id);
          x.estado = 'enviada';
          x.franjas = [elegida, ...opciones.filter(o => o !== elegida)];
          x.propuesta = null;
          x.respuestaEn = Date.now() + SEGUNDOS_RESPUESTA * 1000;
        });
        UI.aviso(`Propuesta enviada: ${textoFranja(elegida)}. Te avisaremos cuando responda.`);
        App.pintar();
      });
      raiz.querySelector('#rechazar').addEventListener('click', async () => {
        const ok = await UI.confirmar({
          titulo: '¿Rechazar la cita propuesta?',
          texto: `<p class="fw-semibold mb-1">${pro.nombre} · ${textoCita}</p>
            <p class="mb-0">La solicitud seguirá activa y el profesional podrá proponerte otra hora.</p>`,
          si: 'Sí, rechazar', no: 'No, volver', peligro: true
        });
        if (!ok) return;
        Store.cambiar(s => {
          const x = s.solicitudes.find(y => y.id === sol.id);
          x.estado = 'enviada';
          x.propuesta = null;
          x.franjas = x.franjas.filter(y => !(y.dia === f.dia && y.hora === f.hora));
          x.respuestaEn = x.franjas.length ? Date.now() + SEGUNDOS_RESPUESTA * 3000 : null;
        });
        UI.aviso('Cita rechazada. La solicitud sigue activa.');
        UI.ir('/');
      });
    }
  };
};
