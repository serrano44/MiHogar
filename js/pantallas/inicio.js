/* Pantalla 03 · Inicio */
Pantallas.inicio = () => {
  const s = Store.get();
  const citas = s.solicitudes.filter(x => x.estado === 'cita');
  const enCurso = s.solicitudes.filter(x => ['enviada', 'propuesta', 'recibido'].includes(x.estado));
  const sinValorar = s.solicitudes.filter(x => x.estado === 'finalizado' && !x.valoracion);
  const nombre = s.usuario.nombre.split(' ')[0];

  const tarjetaCita = c => {
    const pro = c.pros && c.pros.length === 1 ? Datos.profesional(c.pros[0]) : null;
    return `<a class="tarjeta" href="#/solicitudes/${c.id}">
      <div class="tarjeta-titulo">${UI.esc(c.titulo)}${pro && !c.titulo.includes(pro.nombre) ? ' · ' + pro.nombre : ''}</div>
      <div>${UI.esc(c.cita)}</div>
      ${c.retraso ? '<div class="texto-aviso pequeno"><i class="bi bi-exclamation-triangle"></i> El técnico se retrasa</div>' : ''}
      ${UI.estadoSolicitud('cita')}
    </a>`;
  };

  const tarjetaCurso = c => {
    let enlace = `/solicitudes/${c.id}`;
    let texto = UI.esc(c.detalle || '');
    if (c.estado === 'propuesta') { enlace = `/solicitudes/${c.id}/cita`; texto = 'Cita propuesta · revisar y confirmar'; }
    if (c.estado === 'enviada') {
      enlace = enlaceSolicitud(c);
      texto = c.pros.length > 1 ? `Esperando presupuestos de ${c.pros.length} profesionales`
        : c.flujo === 'presupuesto' ? 'Esperando su presupuesto' : 'Esperando respuesta del profesional';
    }
    if (c.estado === 'recibido') {
      enlace = `/solicitudes/${c.id}/presupuestos`;
      texto = c.presupuestos.length > 1 ? `${c.presupuestos.length} presupuestos recibidos` : 'Presupuesto recibido · revisar y aceptar';
    }
    return `<a class="tarjeta" href="#${enlace}">
      <div class="tarjeta-titulo">${UI.esc(c.titulo)}</div>
      <div class="texto-azul">${texto}</div>
    </a>`;
  };

  const zonaPersonal = s.sesion ? `
    <h2>Próximas citas</h2>
    ${citas.length ? citas.map(tarjetaCita).join('') : '<p class="texto-gris">No tienes citas próximas.</p>'}
    <h2>Solicitudes en curso</h2>
    ${enCurso.length ? enCurso.map(tarjetaCurso).join('') : '<p class="texto-gris">No tienes solicitudes en curso.</p>'}
    <h2>Recordatorios</h2>
    ${sinValorar.map(c => `<a class="tarjeta" href="#/solicitudes/${c.id}/valorar">
      <div class="tarjeta-titulo">¿Qué tal el servicio? · ${UI.esc(c.titulo)}</div>
      <div class="texto-azul">Trabajo finalizado · Valorar</div>
    </a>`).join('')}
    <a class="tarjeta" href="#/mi-vivienda/equipos">
      <div class="tarjeta-titulo">Revisión de la caldera</div>
      <div class="texto-azul">Toca en 30 días · Programar cita</div>
    </a>` : `
    <div class="caja info mt-3">
      <strong>Estás usando MiHogar sin cuenta.</strong><br>
      <a href="#/acceso">Inicia sesión</a> para ver tus citas, solicitudes y documentos.
    </div>`;

  return {
    nav: 'inicio',
    tituloDoc: 'Inicio',
    cabecera: `<header class="cabecera-inicio">
        <h1>Hola${s.sesion ? ', ' + UI.esc(nombre) : ''}</h1>
        <p>¿Qué necesitas hoy en casa?</p>
        <form id="f-buscar" class="buscador" role="search">
          <i class="bi bi-search" aria-hidden="true"></i>
          <label for="q" class="visually-hidden">Busca un servicio o profesional</label>
          <input id="q" type="search" placeholder="Busca un servicio o profesional" autocomplete="off">
          <button class="btn btn-outline-primary">Buscar</button>
        </form>
      </header>`,
    html: `
      <h2>Accesos rápidos</h2>
      <nav class="accesos" aria-label="Accesos rápidos">
        <a class="acceso" href="#/buscar?hoy=1"><i class="bi bi-clock" aria-hidden="true"></i>Urgencia hoy</a>
        <a class="acceso" href="#/que-le-pasa"><i class="bi bi-question-circle" aria-hidden="true"></i>¿Qué le pasa a mi casa?</a>
        <a class="acceso" href="#/solicitudes/nueva?nuevo=1"><i class="bi bi-currency-euro" aria-hidden="true"></i>Pedir presupuesto</a>
        <a class="acceso" href="#/mi-vivienda/documentos"><i class="bi bi-folder2" aria-hidden="true"></i>Mis documentos</a>
      </nav>
      ${zonaPersonal}
      <div class="d-grid mt-3">
        <button type="button" id="ayuda" class="btn btn-outline-primary">Ayuda: hablar con una persona</button>
      </div>`,
    montar(raiz) {
      raiz.querySelector('#f-buscar').addEventListener('submit', e => {
        e.preventDefault();
        const texto = raiz.querySelector('#q').value.trim();
        if (!texto) { UI.ir('/buscar'); return; }
        const esp = Datos.buscarEsp(texto);
        UI.ir(esp ? `/buscar/${esp.id}` : `/buscar?q=${encodeURIComponent(texto)}`);
      });
      raiz.querySelector('#ayuda').addEventListener('click', () => {
        UI.aviso('Una persona de MiHogar te llamará en menos de 10 minutos.');
      });
    }
  };
};
