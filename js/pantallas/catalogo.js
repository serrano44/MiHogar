/* Pantallas 06 (¿qué le pasa? / catálogo), 07 (ficha de servicio), 08 (añadir recomendado)
   y perfil simplificado de un profesional recomendado (05 sin opiniones) */

/* 06 · ¿Qué le pasa a mi casa? */
Pantallas.queLePasa = ({ params }) => {
  const q = params.get('q') || '';
  const sug = q ? Datos.buscarServicio(q) : null;
  const tecnicos = s => Datos.delEsp(s.esp).length;

  const sugerencia = !q ? '' : sug ? `
    <h2>Te sugerimos</h2>
    <div class="tarjeta borde-azul">
      <div class="tarjeta-titulo">${sug.nombre}</div>
      <p class="mb-2">${sug.incluye.slice(0, 3).join(', ')}. Desde ${sug.desde} € (IVA incl.)</p>
      <a href="#/servicios/${sug.id}" class="fw-semibold">Ver ficha del servicio y ${tecnicos(sug)} técnico${tecnicos(sug) === 1 ? '' : 's'} ›</a>
    </div>
    <p class="pequeno">¿No es esto? <a href="#" data-aviso="Una persona de MiHogar te llamará en menos de 10 minutos.">Habla con una persona</a></p>` : `
    <div class="caja aviso" role="status">
      No hemos encontrado un servicio para «${UI.esc(q)}». Prueba con otras palabras, mira el catálogo o
      <a href="#" data-aviso="Una persona de MiHogar te llamará en menos de 10 minutos.">habla con una persona</a>.
    </div>`;

  return {
    titulo: '¿Qué le pasa a mi casa?',
    volver: '/',
    nav: 'buscar',
    html: `
      <form id="f-pasa" role="search">
        <label class="form-label" for="pasa">Cuéntanos qué le pasa a tu casa</label>
        <div class="d-flex gap-2">
          <input id="pasa" class="form-control" value="${UI.esc(q)}" placeholder="Por ejemplo: la caldera hace ruido">
          <button class="btn btn-primary">Buscar</button>
        </div>
      </form>
      ${sugerencia}
      <h2>Catálogo de servicios</h2>
      <div class="accordion" id="catalogo">
        ${CATEGORIAS.map(c => `
          <div class="accordion-item">
            <h3 class="accordion-header">
              <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#cat-${c.id}" aria-expanded="false" aria-controls="cat-${c.id}">
                <i class="bi ${c.icono} texto-azul me-3 fs-4" aria-hidden="true"></i>
                <span><strong>${c.nombre}</strong><br><span class="pequeno texto-gris">${c.sub}</span></span>
              </button>
            </h3>
            <div id="cat-${c.id}" class="accordion-collapse collapse" data-bs-parent="#catalogo">
              <div class="accordion-body p-2">
                ${SERVICIOS.filter(s => s.cat === c.id).map(s => `
                  <a class="tarjeta mb-2" href="#/servicios/${s.id}">
                    <div class="tarjeta-titulo">${s.nombre}</div>
                    <div class="pequeno texto-gris">Desde ${UI.euros(s.desde)} (IVA incl.) · ${s.duracion}</div>
                  </a>`).join('')}
              </div>
            </div>
          </div>`).join('')}
      </div>
      <a class="tarjeta mt-3" href="#/buscar"><div class="tarjeta-titulo">Buscar profesionales por especialidad</div></a>`,
    montar(raiz) {
      raiz.querySelector('#f-pasa').addEventListener('submit', e => {
        e.preventDefault();
        const t = raiz.querySelector('#pasa').value.trim();
        UI.ir(t ? `/que-le-pasa?q=${encodeURIComponent(t)}` : '/que-le-pasa');
      });
      raiz.querySelectorAll('[data-aviso]').forEach(a => a.addEventListener('click', e => {
        e.preventDefault();
        UI.aviso(a.dataset.aviso);
      }));
    }
  };
};

/* 07 · Ficha de un servicio */
Pantallas.servicio = ({ m }) => {
  const s = Datos.servicio(m[1]);
  if (!s) return UI.pendiente('07', 'Servicio no encontrado', '/que-le-pasa');
  const cat = CATEGORIAS.find(c => c.id === s.cat);
  const n = Datos.delEsp(s.esp).length;
  return {
    titulo: s.corto,
    volver: '/que-le-pasa',
    nav: 'buscar',
    html: `
      <span class="estado">${cat.nombre}</span>
      <h2 class="h5 fw-bold mt-2">${s.nombre}</h2>
      <p>${s.desc}</p>
      <div class="row g-2 text-center">
        <div class="col"><div class="caja info m-0"><div class="pequeno texto-gris">Precio orientativo</div><div class="fs-5 fw-bold">Desde ${UI.euros(s.desde)}</div></div></div>
        <div class="col"><div class="caja info m-0"><div class="pequeno texto-gris">Duración típica</div><div class="fs-5 fw-bold">${s.duracion}</div></div></div>
      </div>
      <p class="pequeno texto-gris mt-2">IVA incluido. ${s.noIncluye.length ? 'Lo que no incluye se presupuesta aparte.' : ''}</p>
      <section class="seccion">
        <h3>Incluye</h3>
        <ul class="list-unstyled mb-0">${s.incluye.map(i => `<li><i class="bi bi-check-lg texto-ok"></i> ${i}</li>`).join('')}</ul>
      </section>
      ${s.noIncluye.length ? `<section class="seccion">
        <h3>No incluye</h3>
        <ul class="list-unstyled mb-0">${s.noIncluye.map(i => `<li><i class="bi bi-x-lg text-danger"></i> ${i}</li>`).join('')}</ul>
      </section>` : ''}
      ${s.requisito ? `<p class="caja info"><i class="bi bi-shield-check"></i> ${s.requisito}</p>` : ''}
      <div class="d-grid gap-2 mt-3">
        <a class="btn btn-outline-primary" href="#/buscar/${s.esp}">Ver ${n} técnico${n === 1 ? '' : 's'} cerca de ti</a>
        <a class="btn btn-primary" href="#/solicitudes/nueva?esp=${s.esp}&varios=1">Pedir presupuesto a varios</a>
      </div>`
  };
};

/* 08 · Añadir profesional recomendado */
Pantallas.anadirProfesional = ({ params }) => {
  const desde = params.get('desde');
  const solId = params.get('sol');
  const espInicial = params.get('esp') || (Store.get().borrador && desde === 'solicitud' ? Store.get().borrador.esp : '');
  const volver = desde === 'solicitud' ? '/solicitudes/nueva'
    : desde === 'presupuestos' ? `/solicitudes/${solId}/presupuestos` : '/buscar';

  return {
    titulo: 'Añadir profesional',
    volver,
    nav: 'buscar',
    html: `
      <p>¿Te han recomendado a alguien? Añádelo y gestiona con él el presupuesto y la cita aquí.</p>
      <form id="f-anadir" novalidate>
        <div class="mb-3">
          <div class="fila-etiqueta"><label class="form-label" for="a-nombre">Nombre <span class="obligatorio">*</span></label><span class="nota-obligatorio">* Campo obligatorio</span></div>
          <input id="a-nombre" class="form-control" required autocomplete="off">
          <div class="invalid-feedback">Escribe el nombre del profesional.</div>
        </div>
        <div class="mb-3">
          <label class="form-label" for="a-esp">Servicio <span class="obligatorio">*</span></label>
          <select id="a-esp" class="form-select" required>
            <option value="">Elige un servicio</option>
            ${ESPECIALIDADES.map(e => `<option value="${e.id}" ${e.id === espInicial ? 'selected' : ''}>${e.nombre}</option>`).join('')}
          </select>
          <div class="invalid-feedback">Elige qué servicio hace.</div>
        </div>
        <div class="mb-3">
          <label class="form-label" for="a-contacto">Teléfono o email <span class="obligatorio">*</span></label>
          <input id="a-contacto" class="form-control" required autocomplete="off" pattern="([0-9 ]{9,}|[^@ ]+@[^@ ]+\\.[^@ ]+)">
          <div class="invalid-feedback">Escribe un teléfono de 9 cifras o un email.</div>
        </div>
        <div class="mb-3">
          <label class="form-label" for="a-quien">¿Quién te lo recomendó? (opcional)</label>
          <input id="a-quien" class="form-control" placeholder="Por ejemplo: mi vecina Lola">
        </div>
        <p class="caja info pequeno">Le enviaremos una invitación para que te mande el presupuesto en el formato de MiHogar.</p>
        <div class="d-grid"><button class="btn btn-primary">Añadir e invitar</button></div>
      </form>`,
    montar(raiz) {
      const f = raiz.querySelector('#f-anadir');
      f.addEventListener('submit', e => {
        e.preventDefault();
        f.classList.add('was-validated');
        if (!f.checkValidity()) { f.querySelector(':invalid').focus(); return; }
        const nombre = raiz.querySelector('#a-nombre').value.trim();
        const esp = raiz.querySelector('#a-esp').value;
        const quien = raiz.querySelector('#a-quien').value.trim().replace(/^(mi|mis)\s+(vecina|vecino|amiga|amigo|hermana|hermano|madre|padre)\s+/i, '');
        const s = Store.get();

        /* ¿Ya existe con ese nombre? (directorio o recomendados) */
        const existente = PROFESIONALES.find(p => Datos.normalizar(p.nombre) === Datos.normalizar(nombre))
          || s.misProfesionales.find(p => Datos.normalizar(p.nombre) === Datos.normalizar(nombre));
        let id;
        if (existente && s.favoritos.includes(existente.id) && (existente.recomendadoPor || s.misProfesionales.includes(existente))) {
          UI.aviso(`${existente.nombre} ya está en tus profesionales.`);
          return;
        }
        Store.cambiar(st => {
          if (existente) {
            id = existente.id;
          } else {
            id = 'rec-' + Datos.normalizar(nombre).replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36).slice(-3);
            st.misProfesionales.push({
              id, nombre, esp, recomendadoPor: quien || 'ti', contacto: `${nombre} · ${raiz.querySelector('#a-contacto').value.trim()}`,
              nota: null, opiniones: 0, precioHora: 20, desplazamiento: 0, urgencia: 0, puntualidad: null,
              responde: '—', proxHueco: 'A convenir',
              libres: { mie: ['09:00–11:00', '17:00–19:00'], jue: ['09:00–11:00'], vie: ['17:00–19:00'] }
            });
          }
          if (!st.favoritos.includes(id)) st.favoritos.push(id);
          if (desde === 'solicitud' && st.borrador) {
            st.borrador.esp = st.borrador.esp || esp;
            if (st.borrador.esp === esp && !st.borrador.pros.includes(id)) st.borrador.pros.push(id);
          }
        });
        const pro = Datos.profesional(id);
        if (desde === 'solicitud') {
          UI.aviso(`${pro.nombre} añadido a tu solicitud. Le hemos enviado una invitación.`);
          UI.ir('/solicitudes/nueva');
        } else if (desde === 'presupuestos') {
          UI.aviso(`${pro.nombre} añadido. Le hemos pedido que te envíe su presupuesto.`);
          UI.ir(`/solicitudes/${solId}/presupuestos`);
        } else {
          UI.aviso(`${pro.nombre} añadido. Aparecerá al pedir presupuesto de ${Datos.especialidad(esp).nombre.toLowerCase()}.`, { accion: 'Ver', href: '/perfil/favoritos' });
          UI.ir(`/buscar/${esp}`);
        }
      });
    }
  };
};

/* 05 · Perfil de un profesional recomendado (todavía sin opiniones en MiHogar) */
function perfilRecomendado(p, hoy) {
  const fav = Store.get().favoritos.includes(p.id);
  return {
    titulo: p.nombre,
    volver: fav ? '/perfil/favoritos' : `/buscar/${p.esp}`,
    nav: 'buscar',
    html: `
      <div class="d-flex gap-3 align-items-center">
        <div class="avatar grande" aria-hidden="true">${UI.iniciales(p.nombre)}</div>
        <div>
          <h2 class="h5 fw-bold mb-1">${UI.esc(p.nombre)}</h2>
          <div>${Datos.especialidad(p.esp).nombre} · <span class="estado">Recomendado por ${UI.esc(p.recomendadoPor)}</span></div>
        </div>
      </div>
      <div class="caja info mt-3">Todavía no tiene opiniones en MiHogar. Lo has añadido por recomendación, así que te enviará el presupuesto en el mismo formato que el resto.</div>
      <section class="seccion">
        <h3>Contacto</h3>
        <p class="mb-0">${UI.esc(p.contacto || 'Pendiente de que acepte la invitación')}</p>
      </section>
      <div class="d-flex gap-2 mt-3">
        ${fav ? '<button type="button" id="quitar" class="btn btn-outline-danger flex-fill">Quitar</button>' : ''}
        <a class="btn btn-primary flex-fill" href="#/solicitudes/nueva?pro=${p.id}${hoy ? '&hoy=1' : ''}">Pedir presupuesto</a>
      </div>`,
    montar(raiz) {
      const b = raiz.querySelector('#quitar');
      if (b) b.addEventListener('click', () => {
        Store.cambiar(s => { s.favoritos = s.favoritos.filter(x => x !== p.id); });
        UI.aviso(`${p.nombre} quitado de tus profesionales`, {
          accion: 'Deshacer', alPulsar: () => { Store.cambiar(s => { s.favoritos.push(p.id); }); App.pintar(); }
        });
        UI.ir('/perfil/favoritos');
      });
    }
  };
}
