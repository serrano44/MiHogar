/* Pantallas 22 (historial), 22b (documentos), 23 (ficha de documento), 24 / 24b (reparación en garantía),
   25 / 26 (eliminar y deshacer), 27 (subir documento), 28 (equipos) y 29 (añadir equipo) */

function pestanasVivienda(activa) {
  const p = [['historial', 'Historial', '/mi-vivienda'], ['documentos', 'Documentos', '/mi-vivienda/documentos'], ['equipos', 'Equipos', '/mi-vivienda/equipos']];
  return `<nav class="pestanas mb-3" aria-label="Mi vivienda">
    ${p.map(([id, t, r]) => `<a href="#${r}" class="pestana ${id === activa ? 'activa' : ''}" ${id === activa ? 'aria-current="page"' : ''}>${t}</a>`).join('')}
  </nav>`;
}

function botonSubir() {
  return `<a class="btn-flotante" href="#/mi-vivienda/documentos/subir" aria-label="Subir documento"><i class="bi bi-plus-lg"></i></a>`;
}

function nombreEquipo(id) {
  const e = Datos.equipo(id);
  return e ? `${e.nombre} ${e.marca}`.trim() : '';
}

/* Chips de filtro Facturas / Garantías. Se guardan en la dirección para mantenerlos al volver */
function filtrosDocs(base, f) {
  return `<div class="chips mb-3" role="group" aria-label="Filtrar">
    <span class="pequeno texto-gris">Filtrar:</span>
    <a class="chip ${f === 'facturas' ? 'activo' : ''}" href="#${base}${f === 'facturas' ? '' : '?f=facturas'}" aria-pressed="${f === 'facturas'}">Facturas</a>
    <a class="chip ${f === 'garantias' ? 'activo' : ''}" href="#${base}${f === 'garantias' ? '' : '?f=garantias'}" aria-pressed="${f === 'garantias'}">Garantías</a>
  </div>`;
}

function pasaFiltro(doc, f) {
  if (f === 'facturas') return doc.tipo.includes('Factura');
  if (f === 'garantias') return !!doc.garantiaHasta;
  return true;
}

/* Búsqueda en vivo sobre las tarjetas con data-texto */
function activarBusqueda(raiz, input, vacio) {
  const filtrar = () => {
    const t = Datos.normalizar(input.value.trim());
    let n = 0;
    raiz.querySelectorAll('[data-texto]').forEach(el => {
      const ver = !t || el.dataset.texto.includes(t);
      el.classList.toggle('d-none', !ver);
      if (ver) n++;
    });
    raiz.querySelector(vacio).classList.toggle('d-none', n > 0);
  };
  input.addEventListener('input', filtrar);
}

/* 22 · Mi vivienda: historial */
Pantallas.vivienda = ({ params }) => {
  const s = Store.get();
  const f = params.get('f');
  const items = s.historial.slice().sort((a, b) => b.orden - a.orden).filter(h => {
    if (!f) return true;
    return h.docs.map(Datos.documento).some(d => d && !d.eliminado && pasaFiltro(d, f));
  });

  const tarjeta = h => {
    const docs = h.docs.map(Datos.documento).filter(Boolean);
    const activos = docs.filter(d => !d.eliminado);
    const borrados = docs.filter(d => d.eliminado);
    const texto = Datos.normalizar(`${h.titulo} ${h.pro} ${h.fecha} ${docs.map(d => d.tipo).join(' ')}`);
    const cuerpo = `
      <h2 class="h6 fw-bold mb-1">${UI.esc(h.titulo)}</h2>
      <div class="pequeno">${h.fecha} · ${h.importe ? UI.euros(h.importe) + ' · ' : ''}${UI.esc(h.pro)} · ${h.estado}</div>
      <div class="mt-2">
        ${activos.map(d => `<span class="etiqueta-doc"><i class="bi bi-file-earmark-text" aria-hidden="true"></i> ${d.tipo}${d.garantiaHasta ? ` (hasta ${d.garantiaHasta.slice(3)})` : ''}</span>`).join(' ')}
        ${!activos.length && borrados.length ? `<span class="pequeno texto-gris">Sin documentos · ${borrados.length} eliminado (recuperable 30 días)</span>
          <button type="button" class="btn btn-link btn-sm p-0 ms-1 recuperar" data-id="${borrados[0].id}">Recuperar</button>` : ''}
        ${!docs.length ? '<span class="pequeno texto-gris">Sin documentos</span>' : ''}
      </div>`;
    /* Con documento: toda la tarjeta es un enlace a su ficha (23) */
    return activos.length
      ? `<a class="tarjeta" href="#/mi-vivienda/documentos/${activos[0].id}" data-texto="${texto}">${cuerpo}</a>`
      : `<article class="tarjeta" data-texto="${texto}">${cuerpo}</article>`;
  };

  return {
    titulo: 'Mi vivienda',
    nav: 'vivienda',
    html: `
      ${pestanasVivienda('historial')}
      <label for="buscar-h" class="visually-hidden">Buscar en el historial</label>
      <input id="buscar-h" type="search" class="form-control mb-2" placeholder="Buscar: lavavajillas, caldera, 2025…">
      ${filtrosDocs('/mi-vivienda', f)}
      ${items.map(tarjeta).join('')}
      <p id="sin-res" class="texto-gris ${items.length ? 'd-none' : ''}">No hay trabajos que coincidan.</p>
      ${botonSubir()}`,
    montar(raiz) {
      activarBusqueda(raiz, raiz.querySelector('#buscar-h'), '#sin-res');
      raiz.querySelectorAll('.recuperar').forEach(b => b.addEventListener('click', () => {
        Store.cambiar(st => { st.documentos.find(d => d.id === b.dataset.id).eliminado = false; });
        UI.aviso('Documento recuperado.');
        App.pintar({ mantenerScroll: true });
      }));
    }
  };
};

/* 22b · Mi vivienda: documentos */
Pantallas.documentos = ({ params }) => {
  const s = Store.get();
  const f = params.get('f');
  const docs = s.documentos.filter(d => !d.eliminado && pasaFiltro(d, f)).sort((a, b) => b.orden - a.orden);
  const borrados = s.documentos.filter(d => d.eliminado);

  return {
    titulo: 'Mi vivienda',
    nav: 'vivienda',
    html: `
      ${pestanasVivienda('documentos')}
      <label for="buscar-d" class="visually-hidden">Buscar documento</label>
      <input id="buscar-d" type="search" class="form-control mb-2" placeholder="Buscar documento: factura, garantía…">
      ${filtrosDocs('/mi-vivienda/documentos', f)}
      <p class="pequeno texto-gris">${docs.length} documento${docs.length === 1 ? '' : 's'} · más recientes primero</p>
      ${docs.map(d => `
        <a class="tarjeta" href="#/mi-vivienda/documentos/${d.id}" data-texto="${Datos.normalizar(`${d.titulo} ${d.pro} ${d.fecha} ${nombreEquipo(d.equipo)}`)}">
          <div class="tarjeta-titulo">${UI.esc(d.titulo)}</div>
          <div class="pequeno">${d.fecha} · ${UI.esc(d.pro)}</div>
          ${d.garantiaHasta ? `<span class="estado ok">Garantía hasta ${d.garantiaHasta}</span>` : ''}
        </a>`).join('')}
      <p id="sin-docs" class="texto-gris ${docs.length ? 'd-none' : ''}">No hay documentos que coincidan.</p>
      ${borrados.length ? `
        <details class="mt-3">
          <summary class="fw-semibold">Eliminados (${borrados.length}) · se pueden recuperar durante 30 días</summary>
          ${borrados.map(d => `<div class="tarjeta mt-2 d-flex justify-content-between align-items-center">
            <span>${UI.esc(d.titulo)}</span>
            <button type="button" class="btn btn-outline-primary btn-sm recuperar" data-id="${d.id}">Recuperar</button></div>`).join('')}
        </details>` : ''}
      <p class="pequeno texto-gris mt-3">Pulsa <strong>+</strong> para subir un documento.</p>
      ${botonSubir()}`,
    montar(raiz) {
      activarBusqueda(raiz, raiz.querySelector('#buscar-d'), '#sin-docs');
      raiz.querySelectorAll('.recuperar').forEach(b => b.addEventListener('click', () => {
        Store.cambiar(st => { st.documentos.find(d => d.id === b.dataset.id).eliminado = false; });
        UI.aviso('Documento recuperado.');
        App.pintar({ mantenerScroll: true });
      }));
    }
  };
};

/* Datos que se muestran en la vista previa y en el PDF de un documento */
function filasDocumento(d) {
  const e = Datos.equipo(d.equipo);
  return [
    ['Tipo', d.tipo], ['Fecha', d.fechaLarga], ['Profesional', d.pro],
    ...(e ? [['Equipo', `${e.nombre} ${e.marca}${e.ubicacion ? ' · ' + e.ubicacion : ''}`]] : []),
    ['---'],
    ...(d.importe ? [['Importe (IVA incl.)', UI.euros(d.importe), true]] : []),
    ...(d.garantiaHasta ? [['Garantía hasta', d.garantiaHasta, true]] : [])
  ];
}

/* 23 · Ficha de documento (con 25 · confirmar eliminación y 26 · deshacer) */
Pantallas.documento = ({ m }) => {
  const d = Datos.documento(m[1]);
  if (!d || d.eliminado) return UI.pendiente('23', 'Documento no encontrado', '/mi-vivienda/documentos');
  const eq = nombreEquipo(d.equipo);
  const e = Datos.equipo(d.equipo);
  const fila = (a, b) => b ? `<tr><td>${a}</td><td>${b}</td></tr>` : '';

  return {
    titulo: UI.esc(eq || d.tipo),
    volver: '/mi-vivienda/documentos',
    nav: 'vivienda',
    html: `
      <button type="button" class="vista-previa" id="abrir-doc" aria-label="Ver el documento completo">
        <div class="hoja">
          <div class="hoja-cab">MiHogar</div>
          <div class="hoja-titulo">${UI.esc(d.tipo)}</div>
          <div class="hoja-sub">${UI.esc(d.pro)} · ${d.fechaLarga}</div>
          ${filasDocumento(d).filter(f => f[0] !== '---').map(([a, b, fuerte]) => `<div class="hoja-fila${fuerte ? ' fw-bold' : ''}"><span>${UI.esc(a)}</span><span>${UI.esc(b)}</span></div>`).join('')}
        </div>
      </button>
      ${d.garantiaHasta ? `<div class="caja ok fw-semibold"><i class="bi bi-shield-check texto-ok"></i> En garantía hasta el ${d.garantiaHasta}</div>` : ''}
      <table class="tarifas mb-3"><tbody>
        ${fila('Tipo', d.tipo)}
        ${fila('Fecha', d.fechaLarga)}
        ${fila('Profesional', UI.esc(d.pro))}
        ${fila('Importe', d.importe ? UI.euros(d.importe) + ' (IVA incl.)' : '')}
        ${fila('Equipo', e ? `${e.nombre} · ${e.ubicacion}` : '')}
      </tbody></table>
      <div class="d-flex gap-2">
        <button type="button" id="descargar" class="btn btn-outline-primary flex-fill"><i class="bi bi-download"></i> Descargar</button>
        <button type="button" id="compartir" class="btn btn-outline-primary flex-fill"><i class="bi bi-share"></i> Compartir</button>
      </div>
      ${d.garantiaHasta ? `<div class="d-grid mt-2"><a class="btn btn-primary" href="#/mi-vivienda/reparacion?doc=${d.id}">Pedir reparación con este documento</a></div>` : ''}
      <div class="d-grid mt-4"><button type="button" id="eliminar" class="btn btn-outline-danger">Eliminar documento</button></div>`,
    montar(raiz) {
      const pdf = () => UI.pdf(d.tipo, `${d.pro} · ${d.fechaLarga}`, filasDocumento(d), 'Documento guardado en Mi vivienda · MiHogar');
      const nombre = `${d.titulo.replace(/[·+]/g, '').replace(/\s+/g, ' ').trim()}.pdf`;
      raiz.querySelector('#descargar').addEventListener('click', () => UI.descargar(pdf(), nombre));
      raiz.querySelector('#abrir-doc').addEventListener('click', () => window.open(URL.createObjectURL(pdf()), '_blank'));
      raiz.querySelector('#compartir').addEventListener('click', () => UI.compartir({
        titulo: d.titulo,
        texto: `${d.titulo} (${d.pro}, ${d.fechaLarga})${d.garantiaHasta ? `. En garantía hasta el ${d.garantiaHasta}` : ''}.`,
        archivo: pdf(), nombre
      }));
      raiz.querySelector('#eliminar').addEventListener('click', async () => {
        const ok = await UI.confirmar({
          titulo: '¿Eliminar este documento?',
          texto: `<p class="fw-semibold mb-1">${UI.esc(d.titulo)}</p>
            <p class="mb-0">${d.garantiaHasta ? `<strong>Sigue en garantía hasta el ${d.garantiaHasta}.</strong> ` : ''}Si lo eliminas podrás recuperarlo durante 30 días desde Documentos › Eliminados. La actuación seguirá en el historial.</p>`,
          si: 'Sí, eliminar', no: 'No, conservarlo', peligro: true
        });
        if (!ok) return;
        Store.cambiar(s => { s.documentos.find(x => x.id === d.id).eliminado = true; });
        UI.ir('/mi-vivienda');
        UI.aviso('Documento eliminado', {
          accion: 'Deshacer', ms: 10000,
          alPulsar: () => {
            Store.cambiar(s => { s.documentos.find(x => x.id === d.id).eliminado = false; });
            UI.aviso('Documento recuperado.');
            App.pintar();
          }
        });
      });
    }
  };
};

/* 24 · Pedir reparación en garantía */
Pantallas.reparacion = ({ params }) => {
  const d = Datos.documento(params.get('doc') || 'd-lavavajillas');
  if (!d || !d.garantiaHasta) return UI.pendiente('24', 'Este documento no tiene garantía', '/mi-vivienda/documentos');
  const e = Datos.equipo(d.equipo);
  const titulo = e ? `${e.nombre} ${e.marca} · ${e.ubicacion}` : d.titulo;
  const u = Store.get().usuario;
  /* La reparación va siempre a quien cubre la garantía del documento: no se puede cambiar */
  const destino = Datos.profesional(d.garantiaCon) || PROFESIONALES.find(p => p.nombre === d.pro) || PROFESIONALES.find(p => p.id === 'sat-bosch');
  const franjas = ['lun', 'mar', 'mie2'].map(id => ({ dia: id, hora: '16:00–18:00' }));

  return {
    titulo: 'Pedir reparación',
    volver: `/mi-vivienda/documentos/${d.id}`,
    nav: 'vivienda',
    html: `
      <p class="fw-semibold mb-1">${UI.esc(titulo)}</p>
      <div class="caja ok"><i class="bi bi-shield-check texto-ok"></i> En garantía hasta el ${d.garantiaHasta}</div>
      <form id="f-rep" novalidate>
        <div class="mb-3">
          <div class="fila-etiqueta"><span class="form-label">Se enviará a</span><span class="nota-obligatorio">* Campo obligatorio</span></div>
          <div class="campo-fijo"><i class="bi bi-shield-check texto-ok" aria-hidden="true"></i> ${destino.nombre}</div>
          <div class="form-text">Es quien cubre la garantía de este aparato.</div>
        </div>
        <p class="mb-1 form-label">Se adjunta automáticamente</p>
        <p><span class="estado ok"><i class="bi bi-check-lg"></i> Factura de compra</span> <span class="estado ok"><i class="bi bi-check-lg"></i> Garantía</span></p>
        <div class="mb-3">
          <label class="form-label" for="r-desc">¿Qué le pasa? <span class="obligatorio">*</span></label>
          <textarea id="r-desc" class="form-control" rows="3" required placeholder="Por ejemplo: no arranca, se enciende la luz pero no empieza ningún programa"></textarea>
          <div class="invalid-feedback">Cuéntanos qué le pasa al aparato.</div>
        </div>
        <fieldset class="mb-3">
          <legend class="form-label fs-6">¿Cuándo te viene bien? (tus franjas habituales) <span class="obligatorio">*</span></legend>
          ${franjas.map((fr, i) => `<label class="opcion-check"><input type="checkbox" class="r-franja" value="${i}" ${i < 2 ? 'checked' : ''}>
            <span>${Datos.dia(fr.dia).largo} · 16–18 h</span></label>`).join('')}
          <div id="err-rf" class="text-danger pequeno d-none">Elige al menos una franja.</div>
        </fieldset>
        <div class="d-flex justify-content-between align-items-center mb-2">
          <span class="pequeno texto-gris">Recibe: <span id="txt-recibe">Marta</span> · Avisos por WhatsApp y email</span>
          <button type="button" id="cambiar-recibe" class="btn btn-link btn-sm p-0" aria-expanded="false" aria-controls="zona-recibe">Cambiar</button>
        </div>
        <div id="zona-recibe" class="mb-2 d-none">
          <label class="form-label" for="r-recibe">Quién recibe al técnico</label>
          <select id="r-recibe" class="form-select">${CONTACTOS.map(c => `<option value="${c.id}">${c.texto}</option>`).join('')}</select>
        </div>
        <p class="pequeno mb-1">Dirección: ${UI.esc(u.vivienda)}</p>
        <p class="pequeno">Teléfono de contacto: ${UI.esc(u.telefono)}</p>
        <div class="caja info pequeno">Javier verá el estado de la solicitud de reparación en su cuenta.</div>
        <div class="d-grid"><button class="btn btn-primary">Enviar solicitud de reparación</button></div>
        <p class="pequeno texto-gris mt-2 text-center">Una sola gestión: no tienes que buscar ni adjuntar nada.</p>
      </form>`,
    montar(raiz) {
      const zona = raiz.querySelector('#zona-recibe');
      const sel = raiz.querySelector('#r-recibe');
      raiz.querySelector('#cambiar-recibe').addEventListener('click', e => {
        const abrir = zona.classList.toggle('d-none') === false;
        e.currentTarget.setAttribute('aria-expanded', abrir);
        if (abrir) sel.focus();
      });
      sel.addEventListener('change', () => { raiz.querySelector('#txt-recibe').textContent = Datos.contacto(sel.value).corto.split(' ·')[0]; });
      const f = raiz.querySelector('#f-rep');
      f.addEventListener('submit', ev => {
        ev.preventDefault();
        f.classList.add('was-validated');
        const elegidas = [...raiz.querySelectorAll('.r-franja:checked')].map(c => franjas[+c.value]);
        raiz.querySelector('#err-rf').classList.toggle('d-none', elegidas.length > 0);
        if (!f.checkValidity()) { f.querySelector(':invalid').focus(); return; }
        if (!elegidas.length) return;
        const proId = destino.id;
        const pro = destino;
        const id = 'rep-' + Date.now().toString(36);
        Store.cambiar(s => {
          s.solicitudes.unshift({
            id, titulo: `${e ? e.nombre + ' ' + e.marca : 'Aparato'} · Reparación en garantía`, esp: 'electrodomesticos',
            descripcion: raiz.querySelector('#r-desc').value.trim(), pros: [proId], franjas: elegidas,
            recibe: Datos.contacto(raiz.querySelector('#r-recibe').value).corto, urgente: false, coste: 0, garantia: true,
            estado: 'enviada', enviadaEl: 'hoy', respuestaEn: Date.now() + SEGUNDOS_RESPUESTA * 1000, documento: d.id
          });
          s.historial.unshift({
            id: 'h-' + id, titulo: `${e ? e.nombre + ' ' + e.marca : 'Aparato'} · Reparación en garantía`, fecha: 'Dic 2026', importe: 0,
            pro: pro.nombre, estado: 'Solicitada', docs: [d.id], orden: 20261215
          });
        });
        UI.ir(`/mi-vivienda/reparacion/enviada?id=${id}`);
      });
    }
  };
};

/* 24b · Reparación solicitada */
Pantallas.reparacionEnviada = ({ params }) => {
  const sol = Store.solicitud(params.get('id'));
  if (!sol) return Pantallas.vivienda({ params: new URLSearchParams() });
  const pro = Datos.profesional(sol.pros[0]);
  return {
    titulo: 'Reparación en garantía',
    nav: 'vivienda',
    html: `
      <div class="exito">
        <div class="circulo"><i class="bi bi-check-lg" aria-hidden="true"></i></div>
        <h2 class="h4 fw-bold">¡Reparación solicitada!</h2>
        <p>${pro.nombre} ya la ha recibido. Te avisaremos en cuanto confirme una de tus franjas.</p>
      </div>
      <div class="tarjeta">
        <div class="d-flex justify-content-between"><strong>Resumen de tu solicitud</strong>${UI.estadoSolicitud('enviada')}</div>
        <div class="mt-2">${UI.esc(sol.titulo.replace(' · Reparación en garantía', ''))} · ${UI.esc(sol.descripcion)}</div>
        <div>${sol.franjas.map(f => `${Datos.dia(f.dia).corto} ${Datos.dia(f.dia).num} · 16–18 h`).join(' · ')}</div>
        <div class="pequeno texto-gris">Factura y garantía adjuntas · Avisos por WhatsApp y email</div>
      </div>
      <h2>¿Qué pasa ahora?</h2>
      <ol class="pasos-siguientes">
        <li>El servicio técnico confirma una de tus franjas o te propone otra.</li>
        <li>Te llega el aviso por WhatsApp y email.</li>
        <li>Javier también verá el estado en su cuenta.</li>
      </ol>
      <div class="caja info pequeno">La reparación quedará guardada en el historial de Mi vivienda.</div>
      <div class="d-grid gap-2">
        <a class="btn btn-primary" href="#/solicitudes/${sol.id}/cita">Ver mi solicitud</a>
        <a class="btn btn-outline-primary" href="#/mi-vivienda">Volver a Mi vivienda</a>
      </div>`
  };
};

/* 27 · Subir documento */
Pantallas.subirDocumento = () => {
  const s = Store.get();
  return {
    titulo: 'Subir documento',
    volver: '/mi-vivienda/documentos',
    nav: 'vivienda',
    html: `
      <form id="f-subir" novalidate>
        <label class="zona-archivo mb-1" for="archivo">
          <i class="bi bi-camera fs-2" aria-hidden="true"></i>
          <span class="fw-semibold">+ Hacer foto o elegir archivo</span>
          <span class="pequeno texto-gris" id="nombre-archivo">PDF, JPG o PNG</span>
        </label>
        <input id="archivo" type="file" accept=".pdf,image/*" class="visually-hidden" required>
        <div id="archivo-elegido" class="archivo-elegido d-none">
          <span id="archivo-icono"></span>
          <span id="archivo-nombre" class="flex-grow-1 texto-usuario"></span>
          <button type="button" id="quitar-archivo" class="btn btn-outline-danger btn-sm">Quitar</button>
        </div>
        <div id="err-archivo" class="text-danger pequeno d-none mb-2" role="alert">Elige un archivo o haz una foto del documento.</div>
        <div class="mb-3 mt-3">
          <label class="form-label" for="d-tipo">Tipo</label>
          <select id="d-tipo" class="form-select">
            ${['Factura', 'Garantía', 'Manual de instrucciones', 'Certificado de revisión', 'Presupuesto', 'Otro'].map(t => `<option>${t}</option>`).join('')}
          </select>
        </div>
        <div class="mb-3">
          <label class="form-label" for="d-equipo">Equipo o trabajo asociado</label>
          <select id="d-equipo" class="form-select">
            <option value="">Ninguno</option>
            ${s.equipos.map(e => `<option value="${e.id}">${e.nombre} · ${e.ubicacion || e.marca}</option>`).join('')}
          </select>
        </div>
        <div class="mb-3">
          <label class="form-label" for="d-fecha">Fecha <span class="obligatorio">*</span></label>
          <input id="d-fecha" type="date" class="form-control" value="2026-12-15" max="2026-12-15" required>
          <div class="invalid-feedback">Indica la fecha del documento.</div>
        </div>
        <div class="form-check mb-2">
          <input class="form-check-input" type="checkbox" id="d-garantia">
          <label class="form-check-label" for="d-garantia">Incluye garantía</label>
        </div>
        <div id="zona-garantia" class="mb-3 d-none">
          <label class="form-label" for="d-hasta">Garantía hasta <span class="obligatorio">*</span></label>
          <input id="d-hasta" type="date" class="form-control" min="2026-12-15">
          <div class="invalid-feedback">Indica hasta cuándo dura la garantía.</div>
        </div>
        <div class="hueco-barra-guardar"></div>
        <div class="barra-guardar d-grid"><button class="btn btn-primary">Guardar documento</button></div>
      </form>`,
    montar(raiz) {
      const archivo = raiz.querySelector('#archivo');
      const zona = raiz.querySelector('.zona-archivo');
      const elegido = raiz.querySelector('#archivo-elegido');
      const mostrar = () => {
        const a = archivo.files[0];
        zona.classList.toggle('d-none', !!a);
        elegido.classList.toggle('d-none', !a);
        if (!a) return;
        raiz.querySelector('#archivo-nombre').textContent = a.name;
        const icono = raiz.querySelector('#archivo-icono');
        if (a.type.startsWith('image/')) icono.innerHTML = `<img src="${URL.createObjectURL(a)}" alt="Vista previa de la foto" class="mini-archivo">`;
        else icono.innerHTML = '<i class="bi bi-file-earmark-pdf text-danger fs-2" aria-hidden="true"></i>';
        raiz.querySelector('#err-archivo').classList.add('d-none');
      };
      archivo.addEventListener('change', mostrar);
      raiz.querySelector('#quitar-archivo').addEventListener('click', () => {
        archivo.value = '';
        mostrar();
        UI.aviso('Archivo quitado. Puedes elegir otro.');
        zona.focus();
      });
      const gar = raiz.querySelector('#d-garantia');
      gar.addEventListener('change', () => {
        raiz.querySelector('#zona-garantia').classList.toggle('d-none', !gar.checked);
        raiz.querySelector('#d-hasta').required = gar.checked;
      });
      const f = raiz.querySelector('#f-subir');
      f.addEventListener('submit', ev => {
        ev.preventDefault();
        f.classList.add('was-validated');
        const sinArchivo = !archivo.files.length;
        raiz.querySelector('#err-archivo').classList.toggle('d-none', !sinArchivo);
        if (sinArchivo) { raiz.querySelector('.zona-archivo').focus(); return; }
        if (!f.checkValidity()) { f.querySelector(':invalid').focus(); return; }
        const tipo = raiz.querySelector('#d-tipo').value;
        const eqId = raiz.querySelector('#d-equipo').value;
        const fecha = raiz.querySelector('#d-fecha').value;
        const tipoFinal = gar.checked && tipo === 'Factura' ? 'Factura + garantía' : tipo;
        const eq = Datos.equipo(eqId);
        Store.cambiar(s => {
          s.documentos.push({
            id: 'd-' + Date.now().toString(36), tipo: tipoFinal,
            titulo: `${tipoFinal} · ${eq ? eq.nombre : archivo.files[0].name.replace(/\.[^.]+$/, '')}`,
            fecha: Datos.mesAnio(fecha).replace(/^./, c => c.toUpperCase()), fechaLarga: Datos.fechaCorta(fecha),
            pro: 'Subido por ti', equipo: eqId || null,
            garantiaHasta: gar.checked ? Datos.fechaCorta(raiz.querySelector('#d-hasta').value) : null,
            orden: +fecha.replace(/-/g, '')
          });
        });
        UI.aviso('Documento guardado en Mi vivienda.');
        UI.ir('/mi-vivienda/documentos');
      });
    }
  };
};

/* 28 · Equipos de la vivienda y revisiones */
Pantallas.equipos = () => {
  const s = Store.get();
  return {
    titulo: 'Mi vivienda',
    nav: 'vivienda',
    html: `
      ${pestanasVivienda('equipos')}
      ${s.equipos.map(e => `
        <article class="tarjeta">
          <h2 class="h6 fw-bold mb-0">${UI.esc(e.nombre)}</h2>
          <div class="pequeno texto-gris">${UI.esc([e.marca, e.detalle].filter(Boolean).join(' · '))}</div>
          <div class="mt-1">${e.revision ? UI.esc(e.revision) : '<span class="texto-gris">Sin revisión periódica</span>'}</div>
          ${e.revision ? `<div class="d-flex align-items-center justify-content-between mt-1">
            <span class="pequeno ${e.aviso ? 'texto-ok' : 'texto-gris'}"><i class="bi ${e.aviso ? 'bi-bell-fill' : 'bi-bell-slash'}"></i> Aviso por email ${e.aviso ? 'activado' : 'desactivado'}</span>
            <button type="button" class="btn btn-outline-primary btn-sm aviso" data-id="${e.id}">${e.aviso ? 'Desactivar' : 'Activar'}<span class="visually-hidden"> aviso de ${e.nombre}</span></button>
          </div>` : ''}
          ${(() => {
            const rev = e.revisionSol && Store.solicitud(e.revisionSol);
            if (rev && rev.estado !== 'cancelado' && rev.estado !== 'finalizado') {
              return `<div class="caja info pequeno mt-2 mb-0"><i class="bi bi-calendar-check" aria-hidden="true"></i> Revisión solicitada · ${ESTADOS[rev.estado].texto}${rev.cita ? ' · ' + rev.cita : ''}</div>
                <a href="#${enlaceSolicitud(rev)}" class="d-inline-block mt-2">Ver revisión<span class="visually-hidden"> de ${e.nombre}</span> ›</a>`;
            }
            return `<a href="#/solicitudes/nueva?esp=${e.esp}&equipo=${e.id}" class="d-inline-block mt-2">Programar revisión<span class="visually-hidden"> de ${e.nombre}</span> ›</a>`;
          })()}
        </article>`).join('')}
      <div class="d-grid"><a class="btn btn-outline-primary" href="#/mi-vivienda/equipos/nuevo"><i class="bi bi-plus-lg"></i> Añadir equipo o instalación</a></div>
      <p class="pequeno texto-gris mt-3">Te avisaremos 30 días antes de cada revisión por el canal que elijas en tu perfil.</p>`,
    montar(raiz) {
      raiz.querySelectorAll('.aviso').forEach(b => b.addEventListener('click', () => {
        let activo;
        Store.cambiar(st => { const e = st.equipos.find(x => x.id === b.dataset.id); e.aviso = !e.aviso; activo = e.aviso; });
        UI.aviso(activo ? 'Aviso activado. Te avisaremos 30 días antes.' : 'Aviso desactivado.');
        App.pintar({ mantenerScroll: true });
      }));
    }
  };
};

/* 29 · Añadir equipo o instalación */
Pantallas.nuevoEquipo = () => {
  const tipos = [
    ['Caldera de gas', 'climatizacion'], ['Termo eléctrico', 'fontaneria'], ['Aire acondicionado', 'climatizacion'],
    ['Lavadora', 'electrodomesticos'], ['Lavavajillas', 'electrodomesticos'], ['Frigorífico', 'electrodomesticos'],
    ['Horno', 'electrodomesticos'], ['Otro', 'reformas']
  ];
  return {
    titulo: 'Añadir equipo',
    volver: '/mi-vivienda/equipos',
    nav: 'vivienda',
    html: `
      <form id="f-equipo" novalidate>
        <div class="mb-3">
          <div class="fila-etiqueta"><label class="form-label" for="e-tipo">Tipo de equipo <span class="obligatorio">*</span></label><span class="nota-obligatorio">* Campo obligatorio</span></div>
          <select id="e-tipo" class="form-select" required>
            <option value="">Elige el tipo</option>
            ${tipos.map(([t, esp]) => `<option value="${t}" data-esp="${esp}">${t}</option>`).join('')}
          </select>
          <div class="invalid-feedback">Elige qué equipo es.</div>
        </div>
        <div class="mb-3">
          <label class="form-label" for="e-marca">Marca y modelo</label>
          <input id="e-marca" class="form-control" placeholder="Por ejemplo: Thermor Duralis 80 L">
        </div>
        <div class="row g-2 mb-3">
          <div class="col">
            <label class="form-label" for="e-inst">Fecha de instalación <span class="obligatorio">*</span></label>
            <input id="e-inst" type="month" class="form-control" max="2026-12" required>
            <div class="invalid-feedback">Indica cuándo se instaló.</div>
          </div>
          <div class="col">
            <label class="form-label" for="e-gar">Garantía hasta</label>
            <input id="e-gar" type="month" class="form-control">
          </div>
        </div>
        <div class="mb-3">
          <label class="form-label" for="e-rev">Revisión periódica</label>
          <select id="e-rev" class="form-select">
            <option value="0">Sin revisión periódica</option>
            <option value="6">Cada 6 meses</option>
            <option value="12" selected>Cada año</option>
            <option value="24">Cada 2 años</option>
          </select>
          <div id="prox-rev" class="form-text"></div>
        </div>
        <div class="form-check mb-3">
          <input class="form-check-input" type="checkbox" id="e-recordar" checked>
          <label class="form-check-label" for="e-recordar">Recordarme 30 días antes</label>
        </div>
        <label class="btn btn-outline-primary btn-sm mb-1" for="e-doc"><i class="bi bi-paperclip"></i> Adjuntar factura o manual</label>
        <input id="e-doc" type="file" accept=".pdf,image/*" class="visually-hidden">
        <span id="e-doc-nombre" class="pequeno ms-2"></span>
        <div class="d-grid mt-3"><button class="btn btn-primary">Guardar equipo</button></div>
      </form>`,
    montar(raiz) {
      /* Próxima revisión a partir de la instalación y la periodicidad */
      const proxima = () => {
        const inst = raiz.querySelector('#e-inst').value;
        const meses = +raiz.querySelector('#e-rev').value;
        if (!inst || !meses) return null;
        let [a, m] = inst.split('-').map(Number);
        do { m += meses; while (m > 12) { m -= 12; a++; } } while (a < 2026 || (a === 2026 && m <= 12));
        return `${a}-${String(m).padStart(2, '0')}`;
      };
      const pintarProx = () => {
        const p = proxima();
        raiz.querySelector('#prox-rev').textContent = p ? `Próxima revisión: ${Datos.mesAnio(p)}` : '';
      };
      raiz.querySelector('#e-inst').addEventListener('change', pintarProx);
      raiz.querySelector('#e-rev').addEventListener('change', pintarProx);
      const doc = raiz.querySelector('#e-doc');
      doc.addEventListener('change', () => { raiz.querySelector('#e-doc-nombre').textContent = doc.files[0] ? doc.files[0].name : ''; });

      const f = raiz.querySelector('#f-equipo');
      f.addEventListener('submit', ev => {
        ev.preventDefault();
        f.classList.add('was-validated');
        if (!f.checkValidity()) { f.querySelector(':invalid').focus(); return; }
        const sel = raiz.querySelector('#e-tipo');
        const tipo = sel.value;
        const marca = raiz.querySelector('#e-marca').value.trim();
        const inst = raiz.querySelector('#e-inst').value;
        const gar = raiz.querySelector('#e-gar').value;
        const p = proxima();
        const id = 'eq-' + Date.now().toString(36);
        Store.cambiar(s => {
          s.equipos.push({
            id, nombre: tipo, marca, ubicacion: '', esp: sel.selectedOptions[0].dataset.esp,
            detalle: gar ? `garantía hasta ${Datos.mesAnio(gar)}` : `instalado ${inst.slice(0, 4)}`,
            revision: p ? `Próxima revisión: ${Datos.mesAnio(p)}` : null,
            aviso: !!p && raiz.querySelector('#e-recordar').checked
          });
          if (doc.files.length) {
            s.documentos.push({
              id: 'd-' + id, tipo: 'Factura', titulo: `Factura · ${tipo}`, fecha: Datos.mesAnio(inst).replace(/^./, c => c.toUpperCase()),
              fechaLarga: Datos.fechaCorta(inst), pro: 'Subido por ti', equipo: id,
              garantiaHasta: gar ? Datos.fechaCorta(gar) : null, orden: +(inst.replace('-', '') + '01')
            });
          }
        });
        UI.aviso(`${tipo} añadido a tus equipos.`);
        UI.ir('/mi-vivienda/equipos');
      });
    }
  };
};
