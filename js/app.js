/* MiHogar · enrutado por hash, estructura común y simulación de respuestas */

const NAV = [
  { id: 'inicio', ruta: '/', icono: 'bi-grid-fill', texto: 'Inicio' },
  { id: 'buscar', ruta: '/buscar', icono: 'bi-search', texto: 'Buscar' },
  { id: 'solicitudes', ruta: '/solicitudes', icono: 'bi-list-ul', texto: 'Solicitudes' },
  { id: 'vivienda', ruta: '/mi-vivienda', icono: 'bi-house-door', texto: 'Mi vivienda' },
  { id: 'perfil', ruta: '/perfil', icono: 'bi-person', texto: 'Perfil' }
];

/* [expresión, pantalla, privada]. Orden importante: las rutas más concretas primero.
   Las privadas piden iniciar sesión (se puede explorar sin cuenta, RF25) */
const RUTAS = [
  [/^\/reiniciar$/, () => { Store.reiniciar(); UI.ir('/acceso'); return { nav: false, html: '' }; }],
  [/^\/demo$/, Pantallas.demo],
  [/^\/acceso$/, Pantallas.acceso],
  [/^\/registro$/, Pantallas.registro],
  [/^\/$/, Pantallas.inicio],
  [/^\/buscar$/, Pantallas.especialidades],
  [/^\/buscar\/([\w-]+)$/, Pantallas.resultados],
  [/^\/que-le-pasa$/, Pantallas.queLePasa],
  [/^\/servicios\/([\w-]+)$/, Pantallas.servicio],
  [/^\/profesionales\/anadir$/, Pantallas.anadirProfesional, true],
  [/^\/profesionales\/([\w-]+)$/, Pantallas.profesional],
  [/^\/solicitudes\/nueva$/, Pantallas.solicitudNueva],
  [/^\/solicitudes\/nueva\/horario$/, Pantallas.solicitudHorario, true],
  [/^\/solicitudes\/nueva\/revisar$/, Pantallas.solicitudRevisar, true],
  [/^\/solicitudes\/nueva\/enviada$/, Pantallas.solicitudEnviada, true],
  [/^\/solicitudes$/, Pantallas.solicitudes, true],
  [/^\/solicitudes\/([\w-]+)\/presupuestos$/, Pantallas.presupuestos, true],
  [/^\/solicitudes\/([\w-]+)\/comparar$/, Pantallas.comparador, true],
  [/^\/solicitudes\/([\w-]+)\/presupuestos\/([\w-]+)$/, Pantallas.presupuesto, true],
  [/^\/solicitudes\/([\w-]+)\/cita$/, Pantallas.citaPropuesta, true],
  [/^\/solicitudes\/([\w-]+)\/valorar$/, Pantallas.valorar, true],
  [/^\/solicitudes\/([\w-]+)$/, Pantallas.estadoSolicitud, true],
  [/^\/mi-vivienda$/, Pantallas.vivienda, true],
  [/^\/mi-vivienda\/documentos$/, Pantallas.documentos, true],
  [/^\/mi-vivienda\/documentos\/subir$/, Pantallas.subirDocumento, true],
  [/^\/mi-vivienda\/documentos\/([\w-]+)$/, Pantallas.documento, true],
  [/^\/mi-vivienda\/reparacion$/, Pantallas.reparacion, true],
  [/^\/mi-vivienda\/reparacion\/enviada$/, Pantallas.reparacionEnviada, true],
  [/^\/mi-vivienda\/equipos$/, Pantallas.equipos, true],
  [/^\/mi-vivienda\/equipos\/nuevo$/, Pantallas.nuevoEquipo, true],
  [/^\/perfil$/, Pantallas.perfil, true],
  [/^\/perfil\/favoritos$/, Pantallas.favoritos, true],
  [/^\/perfil\/personas$/, Pantallas.personas, true],
  [/^\/perfil\/datos$/, Pantallas.datos, true]
];

/* Qué sección de la barra inferior se marca en las pantallas privadas sin sesión */
function seccionDe(ruta) {
  if (ruta.startsWith('/solicitudes')) return 'solicitudes';
  if (ruta.startsWith('/mi-vivienda')) return 'vivienda';
  if (ruta.startsWith('/perfil')) return 'perfil';
  return 'buscar';
}

const App = {
  leerHash() {
    const h = decodeURIComponent(location.hash.slice(1)) || '/acceso';
    const [ruta, qs] = h.split('?');
    return { ruta: ruta || '/', params: new URLSearchParams(qs || '') };
  },

  cabecera(p) {
    if (p.cabecera !== undefined) return p.cabecera;
    if (!p.titulo) return '';
    return `<header class="cabecera">
      ${p.volver ? `<a class="btn-icono d-flex align-items-center justify-content-center" id="btn-volver" href="#${p.volver}" aria-label="Volver"><i class="bi bi-chevron-left"></i></a>` : ''}
      <h1 tabindex="-1">${p.titulo}</h1>
      ${p.accionCabecera || ''}
    </header>`;
  },

  navInferior(activa) {
    return `<nav class="nav-inferior" aria-label="Secciones">
      ${NAV.map(n => `<a href="#${n.ruta}" class="${n.id === activa ? 'activo' : ''}" ${n.id === activa ? 'aria-current="page"' : ''}>
        <i class="bi ${n.icono}" aria-hidden="true"></i>${n.texto}</a>`).join('')}
    </nav>`;
  },

  /* Pantalla para las secciones privadas cuando se entra sin cuenta */
  pideSesion(ruta) {
    return {
      titulo: 'Necesitas una cuenta', volver: '/', nav: seccionDe(ruta),
      html: `<div class="vacio">
        <div class="icono"><i class="bi bi-person-lock" aria-hidden="true"></i></div>
        <p class="mt-2">Para ver tus solicitudes, tu vivienda y tu perfil necesitas iniciar sesión o crear una cuenta.</p>
        <div class="d-grid gap-2">
          <a class="btn btn-primary" href="#/acceso">Iniciar sesión</a>
          <a class="btn btn-outline-primary" href="#/registro">Crear cuenta</a>
        </div></div>`
    };
  },

  pintar(opciones = {}) {
    const { ruta, params } = App.leerHash();
    let pantalla = null;
    for (const [re, fn, privada] of RUTAS) {
      const m = ruta.match(re);
      if (m) {
        pantalla = privada && !Store.get().sesion ? App.pideSesion(ruta) : fn({ params, m });
        break;
      }
    }
    if (!pantalla) pantalla = UI.pendiente('—', 'Página no encontrada');

    const raiz = document.getElementById('app');
    const scroll = window.scrollY;
    const conNav = pantalla.nav !== false;
    raiz.classList.toggle('sin-nav', !conNav);
    raiz.innerHTML = `
      <a class="saltar" href="#principal" onclick="document.getElementById('principal').focus();return false;">Saltar al contenido</a>
      ${App.cabecera(pantalla)}
      <main id="principal" class="contenido" tabindex="-1">${pantalla.html}</main>
      ${conNav ? App.navInferior(pantalla.nav) : ''}`;
    document.title = `${pantalla.tituloDoc || pantalla.titulo || 'MiHogar'} · MiHogar`;
    if (pantalla.montar) pantalla.montar(raiz);

    /* Volver: a la pantalla anterior por la que se ha pasado; si no hay, a la de la jerarquía */
    const volver = raiz.querySelector('#btn-volver');
    if (volver) volver.addEventListener('click', e => {
      if (App.pila.length > 1) { e.preventDefault(); history.back(); }
    });

    if (opciones.mantenerScroll) {
      window.scrollTo(0, scroll);
    } else {
      window.scrollTo(0, 0);
      const h1 = raiz.querySelector('h1[tabindex]');
      if (h1 && App._yaPintado) h1.focus({ preventScroll: true });
    }
    App._yaPintado = true;
  },

  /* Comprueba cada segundo si algún profesional simulado ha respondido */
  vigilar() {
    setInterval(() => {
      const cambiadas = Store.avanzar();
      if (!cambiadas.length) return;
      const sol = cambiadas[0];
      const { ruta } = App.leerHash();
      const destino = sol.estado === 'recibido' ? `/solicitudes/${sol.id}/presupuestos` : `/solicitudes/${sol.id}/cita`;
      if (ruta === destino || ruta === `/solicitudes/${sol.id}` || ruta === '/' || ruta === '/solicitudes') {
        App.pintar({ mantenerScroll: true });
      }
      if (ruta !== destino) {
        const texto = sol.estado === 'recibido'
          ? (sol.presupuestos.length > 1 ? `Has recibido ${sol.presupuestos.length} presupuestos` : `${Datos.profesional(sol.pros[0]).nombre} te ha enviado su presupuesto`)
          : `${Datos.profesional(sol.pros[0]).nombre} ha propuesto una cita`;
        UI.aviso(texto, { accion: 'Ver', href: destino, ms: 10000 });
      }
    }, 1000);
  }
};

/* Pila de pantallas visitadas para que «Volver» vaya a la anterior real */
App.pila = [location.hash || '#/acceso'];
App.reemplazar = ruta => {
  history.replaceState(null, '', '#' + ruta);
  App.pila[App.pila.length - 1] = '#' + ruta;
};
App.navegaciones = 0;
window.addEventListener('hashchange', () => {
  App.navegaciones++;
  const h = location.hash;
  if (App.pila.length > 1 && App.pila[App.pila.length - 2] === h) App.pila.pop();
  else if (App.pila[App.pila.length - 1] !== h) App.pila.push(h);
  UI.limpiarAviso();
  App.pintar();
});
Store.avanzar();
App.pintar();
App.vigilar();
