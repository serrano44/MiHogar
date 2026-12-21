/* Pantallas 30 (perfil), 31 (profesionales de confianza), 32 (personas con acceso) y 33 (datos y avisos) */

function resumenPermisos(p) {
  const si = PERMISOS.filter(x => p.permisos[x.id] && x.id !== 'avisos' && x.id !== 'historial').map(x => x.corto);
  let t = si.length ? si.join(' y ') : 'solo recibe avisos';
  t = t.charAt(0).toUpperCase() + t.slice(1);
  return p.permisos.aceptar ? t : `${t} (no puede aceptar)`;
}

/* 30 · Mi perfil */
Pantallas.perfil = () => {
  const s = Store.get();
  const u = s.usuario;
  const citas = s.solicitudes.filter(x => x.estado === 'cita').length;
  const pendientes = s.solicitudes.filter(x => ['propuesta', 'recibido'].includes(x.estado) || (x.estado === 'finalizado' && !x.valoracion));
  const enlace = (href, texto, icono) => `<a class="fila-enlace" href="#${href}"><i class="bi ${icono}" aria-hidden="true"></i><span>${texto}</span><i class="bi bi-chevron-right" aria-hidden="true"></i></a>`;

  return {
    titulo: 'Mi perfil',
    nav: 'perfil',
    html: `
      <div class="d-flex gap-3 align-items-center mb-3">
        <div class="avatar grande" aria-hidden="true">${UI.iniciales(u.nombre)}</div>
        <div>
          <h2 class="h5 fw-bold mb-0">${UI.esc(u.nombre)}</h2>
          <div class="pequeno texto-gris">${UI.esc(u.email)} · ${UI.esc(u.telefono)}</div>
        </div>
      </div>
      ${pendientes.length ? `<a class="caja aviso d-block text-reset text-decoration-none" href="#/solicitudes?filtro=activas">
        <i class="bi bi-bell-fill texto-aviso"></i> <strong>Avisos pendientes (${pendientes.length}):</strong> ${pendientes.map(x => UI.esc(x.titulo)).join(' · ')} ›</a>` : ''}
      <h2>Avisos y recordatorios</h2>
      <div class="form-check form-switch mb-2">
        <input class="form-check-input" type="checkbox" role="switch" id="av-wa" ${u.avisoWhatsapp ? 'checked' : ''}>
        <label class="form-check-label" for="av-wa">WhatsApp</label>
      </div>
      <div class="form-check form-switch mb-2">
        <input class="form-check-input" type="checkbox" role="switch" id="av-email" ${u.avisoEmail ? 'checked' : ''}>
        <label class="form-check-label" for="av-email">Email</label>
      </div>
      <div id="sin-avisos" class="caja aviso pequeno ${u.avisoWhatsapp || u.avisoEmail ? 'd-none' : ''}" role="alert">
        Sin ningún canal activo no te llegarán avisos de citas ni de retrasos.
      </div>
      <h2>Accesos</h2>
      <div class="lista-enlaces">
        ${enlace('/perfil/favoritos', `Profesionales de confianza (${s.favoritos.length})`, 'bi-heart')}
        ${enlace('/solicitudes?filtro=activas', `Próximas citas (${citas})`, 'bi-calendar-event')}
        ${enlace('/mi-vivienda/documentos', 'Mis documentos', 'bi-folder2')}
        ${enlace('/perfil/personas', `Personas con acceso: ${s.personas.map(p => UI.esc(p.nombre)).join(', ') || 'ninguna'}`, 'bi-people')}
        ${enlace('/perfil/datos', 'Mis datos y viviendas', 'bi-person-vcard')}
        <button type="button" id="ayuda" class="fila-enlace"><i class="bi bi-question-circle" aria-hidden="true"></i><span>Ayuda y contacto</span><i class="bi bi-chevron-right" aria-hidden="true"></i></button>
      </div>
      <div class="d-grid mt-4"><button type="button" id="salir" class="btn btn-outline-danger">Cerrar sesión</button></div>`,
    montar(raiz) {
      const guardar = () => {
        const wa = raiz.querySelector('#av-wa').checked;
        const em = raiz.querySelector('#av-email').checked;
        Store.cambiar(st => { st.usuario.avisoWhatsapp = wa; st.usuario.avisoEmail = em; });
        raiz.querySelector('#sin-avisos').classList.toggle('d-none', wa || em);
        UI.aviso('Preferencias de avisos guardadas.');
      };
      raiz.querySelector('#av-wa').addEventListener('change', guardar);
      raiz.querySelector('#av-email').addEventListener('change', guardar);
      raiz.querySelector('#ayuda').addEventListener('click', () => UI.aviso('Una persona de MiHogar te llamará en menos de 10 minutos.'));
      raiz.querySelector('#salir').addEventListener('click', async () => {
        const ok = await UI.confirmar({ titulo: '¿Cerrar sesión?', texto: '<p class="mb-0">Tus datos quedan guardados para la próxima vez.</p>', si: 'Sí, cerrar sesión', no: 'Cancelar' });
        if (!ok) return;
        Store.cambiar(st => { st.sesion = false; });
        UI.ir('/acceso');
      });
    }
  };
};

/* 31 · Mis profesionales de confianza */
Pantallas.favoritos = () => {
  const s = Store.get();
  const pros = s.favoritos.map(Datos.profesional).filter(Boolean);
  const infoExtra = p => {
    const cita = s.solicitudes.find(x => x.estado === 'cita' && x.pros && x.pros[0] === p.id);
    if (cita) return `Próxima cita: ${cita.cita}`;
    const h = s.historial.find(x => x.pro === p.nombre);
    if (h) return `Último trabajo: ${h.fecha.toLowerCase()}`;
    const sol = s.solicitudes.find(x => x.pros && x.pros.includes(p.id) && x.estado === 'finalizado');
    if (sol) return 'Has trabajado con él';
    return 'Sin trabajos previos';
  };
  return {
    titulo: 'Profesionales de confianza',
    volver: '/perfil',
    nav: 'perfil',
    html: `
      ${pros.length ? pros.map(p => `
        <article class="tarjeta">
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <h2 class="h6 fw-bold mb-0">${UI.esc(p.nombre)}</h2>
              <div class="pequeno">${Datos.especialidad(p.esp).nombre} · ${p.nota ? UI.nota(p.nota) + ' ★' : 'recomendado por ' + UI.esc(p.recomendadoPor)}</div>
              <div class="pequeno texto-gris">${infoExtra(p)}</div>
            </div>
            <button type="button" class="btn-icono quitar text-danger" data-id="${p.id}" aria-label="Quitar a ${UI.esc(p.nombre)} de mis profesionales de confianza"><i class="bi bi-heart-fill"></i></button>
          </div>
          <div class="d-flex gap-2 mt-2">
            <a class="btn btn-outline-primary btn-sm flex-fill" href="#/profesionales/${p.id}">Ver perfil<span class="visually-hidden"> de ${UI.esc(p.nombre)}</span></a>
            <a class="btn btn-primary btn-sm flex-fill" href="#/solicitudes/nueva?pro=${p.id}">Volver a contratar<span class="visually-hidden"> a ${UI.esc(p.nombre)}</span></a>
          </div>
        </article>`).join('') : `<div class="vacio"><p>Aún no tienes profesionales de confianza. Pulsa el corazón en el perfil de un profesional para guardarlo aquí.</p>
          <a class="btn btn-outline-primary" href="#/buscar">Buscar profesionales</a></div>`}
      <div class="d-grid mt-2"><a class="btn btn-outline-primary" href="#/profesionales/anadir"><i class="bi bi-plus-lg"></i> Añadir un profesional recomendado</a></div>`,
    montar(raiz) {
      raiz.querySelectorAll('.quitar').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.id;
        const pos = Store.get().favoritos.indexOf(id);
        const p = Datos.profesional(id);
        Store.cambiar(st => { st.favoritos = st.favoritos.filter(x => x !== id); });
        UI.aviso(`${p.nombre} quitado de tus profesionales`, {
          accion: 'Deshacer',
          alPulsar: () => { Store.cambiar(st => { st.favoritos.splice(pos, 0, id); }); App.pintar({ mantenerScroll: true }); }
        });
        App.pintar({ mantenerScroll: true });
      }));
    }
  };
};

/* 32 · Personas con acceso a mi vivienda */
Pantallas.personas = () => {
  const s = Store.get();
  const checks = (pref, valores) => PERMISOS.map(x => `
    <div class="form-check mb-1">
      <input class="form-check-input" type="checkbox" id="${pref}-${x.id}" data-permiso="${x.id}" ${valores[x.id] ? 'checked' : ''}>
      <label class="form-check-label" for="${pref}-${x.id}">${x.texto}</label>
    </div>`).join('');

  return {
    titulo: 'Personas con acceso',
    volver: '/perfil',
    nav: 'perfil',
    html: `
      ${s.personas.length ? s.personas.map(p => `
        <article class="tarjeta">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div>
              <h2 class="h6 fw-bold mb-0">${UI.esc(p.nombre)}</h2>
              <div class="pequeno">${UI.esc(p.relacion)} · ${resumenPermisos(p)}</div>
            </div>
            <button type="button" class="btn btn-outline-primary btn-sm editar" data-id="${p.id}">Editar<span class="visually-hidden"> permisos de ${UI.esc(p.nombre)}</span></button>
          </div>
        </article>`).join('') : '<p class="texto-gris">Nadie más tiene acceso a tu vivienda.</p>'}

      <h2 class="mt-4">Invitar a otra persona</h2>
      <form id="f-invitar" novalidate>
        <div class="mb-3">
          <label class="form-label" for="i-nombre">Nombre <span class="obligatorio">*</span></label>
          <input id="i-nombre" class="form-control" required>
          <div class="invalid-feedback">Escribe su nombre.</div>
        </div>
        <div class="mb-3">
          ${UI.campoTelefono({ id: 'i-contacto', etiqueta: 'Teléfono o email', conEmail: true })}
        </div>
        <div class="mb-3">
          <label class="form-label" for="i-relacion">Relación</label>
          <select id="i-relacion" class="form-select"><option>Hijo/a</option><option>Pareja</option><option>Familiar</option><option>Otra persona</option></select>
        </div>
        <fieldset class="mb-3">
          <legend class="form-label fs-6">¿Qué puede hacer?</legend>
          ${checks('i', { ver: true, aceptar: false, avisos: true, comentar: true, historial: true })}
        </fieldset>
        <p class="pequeno texto-gris">Recibirá una invitación por WhatsApp o email. Puedes quitarle el acceso cuando quieras.</p>
        <div class="d-grid"><button class="btn btn-primary">Enviar invitación</button></div>
      </form>`,
    montar(raiz) {
      raiz.querySelectorAll('.editar').forEach(b => b.addEventListener('click', async () => {
        const p = Store.get().personas.find(x => x.id === b.dataset.id);
        let quitar = false;
        const promesa = UI.confirmar({
          titulo: `Permisos de ${UI.esc(p.nombre)}`,
          texto: `${checks('e', p.permisos)}
            <hr><button type="button" class="btn btn-link text-danger p-0" id="quitar-acceso">Quitar el acceso a ${UI.esc(p.nombre)}</button>`,
          si: 'Guardar cambios', no: 'Cancelar',
          alAbrir: {
            valor: el => {
              const permisos = {};
              el.querySelectorAll('[data-permiso]').forEach(c => { permisos[c.dataset.permiso] = c.checked; });
              return { permisos };
            }
          }
        });
        /* «Quitar acceso» dentro del diálogo: cierra este y pide confirmación aparte */
        const btnQuitar = document.getElementById('quitar-acceso');
        btnQuitar.addEventListener('click', () => {
          quitar = true;
          bootstrap.Modal.getInstance(btnQuitar.closest('.modal')).hide();
        });
        const res = await promesa;
        if (quitar) {
          const ok = await UI.confirmar({
            titulo: `¿Quitar el acceso a ${UI.esc(p.nombre)}?`,
            texto: '<p class="mb-0">Dejará de ver tus solicitudes, presupuestos y documentos. Podrás volver a invitarle.</p>',
            si: 'Sí, quitar acceso', no: 'Cancelar', peligro: true
          });
          if (!ok) return;
          Store.cambiar(st => { st.personas = st.personas.filter(x => x.id !== p.id); });
          UI.aviso(`${p.nombre} ya no tiene acceso.`);
          App.pintar();
          return;
        }
        if (res) {
          Store.cambiar(st => { st.personas.find(x => x.id === p.id).permisos = res.permisos; });
          UI.aviso(`Permisos de ${p.nombre} actualizados.`);
          App.pintar({ mantenerScroll: true });
        }
      }));

      const f = raiz.querySelector('#f-invitar');
      const contacto = () => UI.validarTelefono(raiz, 'i-contacto', true);
      raiz.querySelector('#i-contacto').addEventListener('input', contacto);
      raiz.querySelector('#i-contacto-pref').addEventListener('change', contacto);
      f.addEventListener('submit', ev => {
        ev.preventDefault();
        contacto();
        f.classList.add('was-validated');
        if (!f.checkValidity()) { f.querySelector(':invalid').focus(); return; }
        const nombre = raiz.querySelector('#i-nombre').value.trim();
        const permisos = {};
        f.querySelectorAll('[data-permiso]').forEach(c => { permisos[c.dataset.permiso] = c.checked; });
        Store.cambiar(st => {
          st.personas.push({
            id: 'p-' + Date.now().toString(36), nombre, relacion: raiz.querySelector('#i-relacion').value,
            contacto: UI.contacto(raiz, 'i-contacto'), permisos
          });
        });
        UI.aviso(`Invitación enviada a ${nombre} por WhatsApp o email.`);
        App.pintar();
      });
    }
  };
};

/* 33 · Datos personales y avisos */
Pantallas.datos = () => {
  const u = Store.get().usuario;
  const freq = [
    ['momento', 'Al momento (citas, retrasos)'],
    ['diario', 'Resumen diario'],
    ['importante', 'Solo lo importante']
  ];
  return {
    titulo: 'Mis datos y viviendas',
    volver: '/perfil',
    nav: 'perfil',
    html: `
      <form id="f-datos" novalidate>
        <div class="mb-3">
          <label class="form-label" for="u-nombre">Nombre</label>
          <input id="u-nombre" class="form-control" value="${UI.esc(u.nombre)}" required autocomplete="name">
          <div class="invalid-feedback">El nombre no puede quedar vacío.</div>
        </div>
        <div class="mb-3">
          ${UI.campoTelefono({ id: 'u-tel', etiqueta: 'Teléfono', valor: u.telefono, prefijo: u.prefijo || '+34', obligatorio: true })}
        </div>
        <div class="mb-3">
          <label class="form-label" for="u-email">Email</label>
          <input id="u-email" type="email" class="form-control" value="${UI.esc(u.email)}" required autocomplete="email">
          <div class="invalid-feedback">Escribe un email válido.</div>
        </div>
        <div class="mb-3">
          <label class="form-label" for="u-viv">Vivienda</label>
          <select id="u-viv" class="form-select"><option>${UI.esc(u.vivienda)}</option></select>
          <button type="button" id="otra-viv" class="btn btn-link p-0 mt-1">+ Añadir otra vivienda</button>
        </div>
        <fieldset class="mb-3">
          <legend class="form-label fs-6">Frecuencia de avisos</legend>
          ${freq.map(([v, t]) => `<div class="form-check mb-1">
            <input class="form-check-input" type="radio" name="freq" id="f-${v}" value="${v}" ${u.frecuencia === v ? 'checked' : ''}>
            <label class="form-check-label" for="f-${v}">${t}</label></div>`).join('')}
        </fieldset>
        <p class="pequeno texto-gris"><i class="bi bi-lock"></i> Solo compartimos tu dirección con el profesional al confirmar una cita.</p>
        <div class="d-grid"><button class="btn btn-primary">Guardar cambios</button></div>
      </form>`,
    montar(raiz) {
      raiz.querySelector('#otra-viv').addEventListener('click', () => UI.aviso('Podrás añadir otra vivienda (por ejemplo, la de tu madre) próximamente.'));
      const f = raiz.querySelector('#f-datos');
      const tel = () => UI.validarTelefono(raiz, 'u-tel');
      raiz.querySelector('#u-tel').addEventListener('input', tel);
      raiz.querySelector('#u-tel-pref').addEventListener('change', tel);
      f.addEventListener('submit', ev => {
        ev.preventDefault();
        tel();
        f.classList.add('was-validated');
        if (!f.checkValidity()) { f.querySelector(':invalid').focus(); return; }
        Store.cambiar(st => {
          st.usuario.nombre = raiz.querySelector('#u-nombre').value.trim();
          st.usuario.telefono = UI.formatoTelefono(raiz.querySelector('#u-tel').value);
          st.usuario.prefijo = raiz.querySelector('#u-tel-pref').value;
          st.usuario.email = raiz.querySelector('#u-email').value.trim();
          st.usuario.frecuencia = raiz.querySelector('input[name=freq]:checked').value;
        });
        UI.aviso('Cambios guardados.');
        UI.ir('/perfil');
      });
    }
  };
};
