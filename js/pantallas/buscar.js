/* Pantallas 06b (especialidades), 04 / 04b / 04c (resultados) y 05 / 05b (perfil del profesional) */

Pantallas.especialidades = ({ params }) => {
  const hoy = params.has('hoy');
  const q = params.get('q') || '';
  const extra = hoy ? '?hoy=1' : '';
  const tarjeta = e => {
    const n = Datos.delEsp(e.id).length;
    return `<a class="especialidad" href="#/buscar/${e.id}${extra}" data-nombre="${e.nombre.toLowerCase()}">
      <i class="bi ${e.icono}" aria-hidden="true"></i>
      <span><strong>${e.nombre}</strong><small>${n} profesional${n === 1 ? '' : 'es'}</small></span></a>`;
  };
  return {
    titulo: 'Especialidades',
    nav: 'buscar',
    html: `
      ${hoy ? '<div class="caja aviso"><i class="bi bi-clock"></i> <strong>Urgencia:</strong> elige la especialidad y verás quién está disponible hoy.</div>' : ''}
      <label for="filtro-esp" class="visually-hidden">Buscar especialidad</label>
      <input id="filtro-esp" type="search" class="form-control mb-3" placeholder="Buscar especialidad: fontanero, pintor…" value="${UI.esc(q)}">
      <h2>Elige una especialidad</h2>
      <div class="rejilla" id="rejilla">${ESPECIALIDADES.map(tarjeta).join('')}</div>
      <p id="sin-esp" class="texto-gris mt-3 d-none">No encontramos esa especialidad. Prueba con otra palabra o
        <a href="#/que-le-pasa">cuéntanos qué le pasa a tu casa</a>.</p>
      <a class="tarjeta mt-4" href="#/profesionales/anadir">
        <div class="tarjeta-titulo">¿Te han recomendado a alguien?</div>
        <div class="texto-azul">Añádelo a tus profesionales</div>
      </a>`,
    montar(raiz) {
      const input = raiz.querySelector('#filtro-esp');
      const filtrar = () => {
        const t = input.value.trim();
        const esp = t ? Datos.buscarEsp(t) : null;
        let visibles = 0;
        raiz.querySelectorAll('.especialidad').forEach(a => {
          const ver = !t || a.dataset.nombre.includes(t.toLowerCase()) || (esp && a.getAttribute('href').includes(esp.id));
          a.classList.toggle('d-none', !ver);
          if (ver) visibles++;
        });
        raiz.querySelector('#sin-esp').classList.toggle('d-none', visibles > 0);
      };
      input.addEventListener('input', filtrar);
      filtrar();
    }
  };
};

Pantallas.resultados = ({ params, m }) => {
  const esp = Datos.especialidad(m[1]);
  if (!esp) return UI.pendiente('04', 'Especialidad no encontrada', '/buscar');
  const hoy = params.has('hoy');
  const orden = params.get('orden') || 'valoracion';
  const minNota = params.get('nota') ? 4.5 : 0;

  let lista = Datos.delEsp(esp.id).filter(p => (!hoy || Datos.libreHoy(p)) && p.nota >= minNota);
  const ordenes = {
    valoracion: (a, b) => b.nota - a.nota,
    precio: (a, b) => a.precioHora - b.precioHora,
    puntualidad: (a, b) => b.puntualidad - a.puntualidad
  };
  lista.sort(ordenes[orden] || ordenes.valoracion);

  const url = cambios => {
    const p = new URLSearchParams(params);
    Object.entries(cambios).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    const qs = p.toString();
    return `/buscar/${esp.id}${qs ? '?' + qs : ''}`;
  };
  const hayFiltros = hoy || minNota;

  const tarjeta = p => `
    <article class="tarjeta">
      <div class="d-flex gap-3">
        ${UI.fotoLocal(p, 64)}
        <div class="flex-grow-1">
          <h3 class="h6 fw-bold mb-1">${p.nombre}</h3>
          <div>${UI.nota(p.nota)} <i class="bi bi-star-fill text-warning" aria-hidden="true"></i>
            <span class="pequeno">(${p.opiniones} opiniones verificadas)</span></div>
          <div>Desde ${p.precioHora} €/h · IVA incl.</div>
          <div class="texto-ok pequeno">Puntual en el ${p.puntualidad} % de visitas</div>
        </div>
      </div>
      <div class="d-flex justify-content-between align-items-center mt-2 gap-2">
        <span class="pequeno texto-gris">Próx. hueco: ${p.proxHueco}</span>
        <a class="btn btn-primary" href="#/profesionales/${p.id}${hoy ? '?hoy=1' : ''}">Ver perfil<span class="visually-hidden"> de ${p.nombre}</span></a>
      </div>
    </article>`;

  /* 04c · estado vacío cuando nadie está libre hoy */
  const mananaN = Datos.delEsp(esp.id).filter(p => Datos.libres(p, 'mie').length).length;
  const vacio = hoy ? `
    <div class="vacio tarjeta">
      <div class="icono"><i class="bi bi-calendar-x" aria-hidden="true"></i></div>
      <h2 class="h6 fw-bold mt-2">Hoy no hay nadie libre en tu zona</h2>
      <p class="texto-gris">Los profesionales de ${esp.nombre.toLowerCase()} de tu zona tienen la agenda completa hoy. Prueba una de estas opciones:</p>
      <div class="d-grid gap-2">
        <a class="btn btn-primary" href="#${url({ hoy: null })}">Ver huecos de mañana (${mananaN})</a>
        <button type="button" class="btn btn-outline-primary" data-aviso="Hemos ampliado la búsqueda a 25 km. Seguimos sin huecos para hoy.">Ampliar la zona de búsqueda</button>
        <button type="button" class="btn btn-outline-primary" data-aviso="Te avisaremos por WhatsApp y email si alguien queda libre hoy.">Avisarme si alguien queda libre hoy</button>
      </div>
      <p class="mt-3 mb-0 pequeno">¿Es una urgencia que no puede esperar? <a href="#" data-aviso="Una persona de MiHogar te llamará en menos de 10 minutos.">Habla con una persona de MiHogar</a></p>
    </div>` : `
    <div class="vacio tarjeta">
      <p class="mb-2">Ningún profesional cumple estos filtros.</p>
      <a class="btn btn-outline-primary" href="#/buscar/${esp.id}">Quitar filtros</a>
    </div>`;

  return {
    titulo: `${esp.nombre} · Valencia`,
    volver: '/buscar' + (hoy ? '?hoy=1' : ''),
    nav: 'buscar',
    html: `
      <div class="chips mb-2" role="group" aria-label="Filtros">
        <a class="chip ${hoy ? 'activo' : ''}" href="#${url({ hoy: hoy ? null : '1' })}" aria-pressed="${hoy}">
          Disponible hoy ${hoy ? '<i class="bi bi-x" aria-label="quitar"></i>' : ''}</a>
        <button type="button" class="chip" data-bs-toggle="collapse" data-bs-target="#mas-filtros" aria-expanded="${!!minNota}" aria-controls="mas-filtros">Más filtros <i class="bi bi-chevron-down"></i></button>
        ${hayFiltros ? `<a href="#/buscar/${esp.id}" class="ms-auto">Quitar filtros</a>` : ''}
      </div>
      <div class="collapse ${minNota ? 'show' : ''}" id="mas-filtros">
        <div class="form-check form-switch my-2">
          <input class="form-check-input" type="checkbox" role="switch" id="f-nota" ${minNota ? 'checked' : ''}>
          <label class="form-check-label" for="f-nota">Solo valoración 4,5 ★ o más</label>
        </div>
      </div>
      <div class="d-flex justify-content-between align-items-center my-3 gap-2">
        <span class="fw-semibold" aria-live="polite">${lista.length} ${hoy ? 'disponible' + (lista.length === 1 ? '' : 's') + ' hoy' : 'profesional' + (lista.length === 1 ? '' : 'es')}</span>
        <label class="visually-hidden" for="orden">Ordenar</label>
        <select id="orden" class="form-select w-auto">
          <option value="valoracion" ${orden === 'valoracion' ? 'selected' : ''}>Ordenar: valoración</option>
          <option value="precio" ${orden === 'precio' ? 'selected' : ''}>Ordenar: precio</option>
          <option value="puntualidad" ${orden === 'puntualidad' ? 'selected' : ''}>Ordenar: puntualidad</option>
        </select>
      </div>
      ${lista.length ? lista.map(tarjeta).join('') : vacio}`,
    montar(raiz) {
      raiz.querySelector('#orden').addEventListener('change', e => UI.ir(url({ orden: e.target.value === 'valoracion' ? null : e.target.value })));
      raiz.querySelector('#f-nota').addEventListener('change', e => UI.ir(url({ nota: e.target.checked ? '1' : null })));
      raiz.querySelectorAll('[data-aviso]').forEach(b => b.addEventListener('click', e => {
        e.preventDefault();
        UI.aviso(b.dataset.aviso);
      }));
    }
  };
};

Pantallas.profesional = ({ params, m }) => {
  const p = Datos.profesional(m[1]);
  if (!p) return UI.pendiente('05', 'Profesional no encontrado', '/buscar');
  const hoy = params.has('hoy');
  if (!p.nota) return perfilRecomendado(p, hoy);
  const fav = Store.get().favoritos.includes(p.id);
  const opiniones = Datos.opiniones(p);
  const tarjetaOpinion = o => `
    <div class="tarjeta mb-2">
      <div class="d-flex justify-content-between">
        <span class="text-warning" aria-label="${o.nota} de 5 estrellas">${'★'.repeat(o.nota)}${'☆'.repeat(5 - o.nota)}</span>
        <span class="pequeno texto-gris">${o.fecha}</span>
      </div>
      <div class="pequeno fw-semibold">${o.autor} · Cliente verificado</div>
      <div>${o.texto}</div>
    </div>`;

  return {
    titulo: p.nombre,
    volver: `/buscar/${p.esp}${hoy ? '?hoy=1' : ''}`,
    accionCabecera: `<button type="button" id="fav" class="btn-icono btn-fav ${fav ? 'activo' : ''}" aria-pressed="${fav}"
        aria-label="${fav ? 'Quitar de' : 'Añadir a'} mis profesionales de confianza">
        <i class="bi ${fav ? 'bi-heart-fill' : 'bi-heart'}"></i></button>`,
    nav: 'buscar',
    html: `
      <div class="d-flex gap-3 align-items-center">
        ${UI.fotoLocal(p, 80)}
        <div>
          <h2 class="h5 fw-bold mb-1">${p.nombre}</h2>
          <div>${UI.nota(p.nota)} <i class="bi bi-star-fill text-warning" aria-hidden="true"></i> · ${p.opiniones} opiniones verificadas</div>
          <div class="texto-ok pequeno"><i class="bi bi-patch-check-fill"></i> Identidad verificada</div>
        </div>
      </div>

      <section class="seccion">
        <h3>Tarifas orientativas (IVA incluido)</h3>
        <table class="tarifas"><tbody>
          ${p.oficial ? '<tr><td>Reparaciones en garantía</td><td>Sin coste</td></tr>' : `
          <tr><td>Hora de trabajo</td><td>${p.precioHora} €</td></tr>
          <tr><td>Desplazamiento</td><td>${p.desplazamiento} €</td></tr>`}
          ${p.urgencia ? `<tr><td>Urgencia (mismo día)</td><td>+${p.urgencia} €</td></tr>` : ''}
        </tbody></table>
      </section>

      <section class="seccion">
        <h3>Puntualidad y respuesta</h3>
        <p class="mb-0">Llega a su hora: <strong class="texto-ok">${p.puntualidad} %</strong> · Responde en ${p.responde}</p>
      </section>

      <section class="seccion">
        <h3>Certificaciones y zona</h3>
        <p class="mb-0">${p.certificaciones || 'Profesional verificado · Valencia'}</p>
      </section>

      <section class="seccion">
        <h3>Trabajos anteriores</h3>
        <div class="trabajos">${[0, 1, 2, 3].map(i => UI.fotoTrabajo(p.esp, i)).join('')}</div>
      </section>

      <section class="seccion">
        <h3>Opiniones verificadas</h3>
        <div id="lista-opiniones">${tarjetaOpinion(opiniones[0])}</div>
        ${opiniones.length > 1 ? `<button type="button" id="ver-opiniones" class="btn btn-link p-0" aria-expanded="false" aria-controls="lista-opiniones">Ver las ${p.opiniones} ›</button>` : ''}
      </section>

      <section class="seccion">
        <p class="mb-3">Contacto: ${p.contacto || 'Disponible al confirmar la cita'}</p>
        <div class="d-flex gap-2">
          <button type="button" class="btn btn-outline-primary flex-fill" data-aviso="Mensaje enviado. ${p.nombre} suele responder en ${p.responde}.">Enviar mensaje</button>
          <a class="btn btn-primary flex-fill" href="#/solicitudes/nueva?pro=${p.id}${hoy ? '&hoy=1' : ''}">Pedir presupuesto</a>
        </div>
      </section>`,
    montar(raiz) {
      raiz.querySelector('#fav').addEventListener('click', () => {
        let ahora;
        Store.cambiar(s => {
          ahora = !s.favoritos.includes(p.id);
          s.favoritos = ahora ? [...s.favoritos, p.id] : s.favoritos.filter(x => x !== p.id);
        });
        App.pintar();
        UI.aviso(ahora ? `${p.nombre} añadido a tus profesionales de confianza` : `${p.nombre} quitado de tus profesionales de confianza`,
          { href: ahora ? '/perfil/favoritos' : null, accion: ahora ? 'Ver' : null });
      });
      raiz.querySelectorAll('[data-aviso]').forEach(b => b.addEventListener('click', e => {
        e.preventDefault();
        UI.aviso(b.dataset.aviso);
      }));
      /* «Ver las N ›» (como en el boceto): despliega todas las opiniones debajo */
      const btnMas = raiz.querySelector('#ver-opiniones');
      if (btnMas) {
        let abiertas = false;
        btnMas.addEventListener('click', () => {
          abiertas = !abiertas;
          raiz.querySelector('#lista-opiniones').innerHTML = (abiertas ? opiniones : opiniones.slice(0, 1)).map(tarjetaOpinion).join('');
          btnMas.textContent = abiertas ? 'Ver menos' : `Ver las ${p.opiniones} ›`;
          btnMas.setAttribute('aria-expanded', abiertas);
          if (!abiertas) btnMas.scrollIntoView({ block: 'center' });
        });
      }
    }
  };
};
