/* MiHogar · utilidades de interfaz comunes */
const UI = {
  esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  },

  euros(n) {
    const dec = Number.isInteger(n) ? 0 : 2;
    return n.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €';
  },

  nota(n) { return n.toLocaleString('es-ES', { minimumFractionDigits: 1 }); },

  iniciales(nombre) {
    return nombre.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ ]/g, '').split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase();
  },

  ir(ruta) { location.hash = '#' + ruta; },

  /* Al cambiar de pantalla se quita el aviso anterior, salvo el que acaba de crearse */
  limpiarAviso() {
    if (Date.now() - (UI._creado || 0) > 800) document.getElementById('avisos').innerHTML = '';
  },

  /* Aviso breve en la parte inferior (snackbar) con acción opcional */
  aviso(texto, opciones = {}) {
    const zona = document.getElementById('avisos');
    const accion = opciones.href
      ? `<a href="#${opciones.href}">${UI.esc(opciones.accion)}</a>`
      : (opciones.accion ? `<button type="button">${UI.esc(opciones.accion)}</button>` : '');
    zona.innerHTML = `<div class="aviso-breve" role="status"><span>${texto}</span>${accion}</div>`;
    const btn = zona.querySelector('button');
    if (btn && opciones.alPulsar) btn.addEventListener('click', () => { zona.innerHTML = ''; opciones.alPulsar(); });
    const a = zona.querySelector('a');
    if (a) a.addEventListener('click', () => { zona.innerHTML = ''; });
    UI._creado = Date.now();
    clearTimeout(UI._t);
    UI._t = setTimeout(() => { zona.innerHTML = ''; }, opciones.ms || 5000);
  },

  /* Diálogo de confirmación antes de acciones críticas (RNF10). Devuelve una promesa con true/false */
  confirmar({ titulo, texto = '', si, no = 'Volver', peligro = false, alAbrir }) {
    return new Promise(resolver => {
      const el = document.createElement('div');
      el.className = 'modal fade';
      el.tabIndex = -1;
      el.setAttribute('aria-labelledby', 'dialogo-titulo');
      el.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-body">
              <h2 id="dialogo-titulo" class="h5 fw-bold">${titulo}</h2>
              ${texto}
            </div>
            <div class="modal-footer border-0 pt-0"><div class="d-grid gap-2 w-100">
              <button type="button" class="btn ${peligro ? 'btn-danger' : 'btn-primary'}" data-si>${si}</button>
              <button type="button" class="btn btn-outline-primary" data-bs-dismiss="modal">${no}</button>
            </div></div>
          </div>
        </div>`;
      document.body.appendChild(el);
      const modal = new bootstrap.Modal(el);
      let resultado = false;
      el.querySelector('[data-si]').addEventListener('click', () => {
        if (alAbrir && alAbrir.validar && !alAbrir.validar(el)) return;
        resultado = alAbrir && alAbrir.valor ? alAbrir.valor(el) : true;
        modal.hide();
      });
      el.addEventListener('hidden.bs.modal', () => { el.remove(); resolver(resultado); });
      modal.show();
    });
  },

  estadoSolicitud(estado) {
    const e = ESTADOS[estado] || { texto: estado, clase: '' };
    return `<span class="estado ${e.clase}">${e.texto}</span>`;
  },

  /* Pantalla provisional para las rutas que se implementan en pasos siguientes */
  pendiente(id, titulo, volver = '/') {
    return {
      titulo, volver, nav: null,
      html: `<div class="pendiente"><i class="bi bi-cone-striped fs-1"></i>
        <p class="mt-2">Pantalla ${id} · ${titulo}<br>Se implementa en el siguiente paso.</p>
        <a class="btn btn-outline-primary" href="#${volver}">Volver</a></div>`
    };
  }
};
