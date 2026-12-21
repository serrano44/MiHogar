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

  /* ---------- Teléfonos con prefijo (02, 08, 32, 33) ---------- */
  PREFIJOS: [
    { p: '+34', pais: 'España', min: 9, max: 9, empieza: /^[6789]/ },
    { p: '+351', pais: 'Portugal', min: 9, max: 9 },
    { p: '+33', pais: 'Francia', min: 9, max: 9 },
    { p: '+39', pais: 'Italia', min: 9, max: 10 },
    { p: '+44', pais: 'Reino Unido', min: 10, max: 10 },
    { p: '+49', pais: 'Alemania', min: 10, max: 11 }
  ],

  /* Desplegable de prefijo + campo. Si conEmail, el campo admite también un email */
  campoTelefono({ id, etiqueta, valor = '', prefijo = '+34', obligatorio = true, conEmail = false, nota = '' }) {
    return `
      <label class="form-label" for="${id}">${etiqueta}${obligatorio ? ' <span class="obligatorio">*</span>' : ''}</label>
      <div class="input-group has-validation">
        <label class="visually-hidden" for="${id}-pref">Prefijo</label>
        <select id="${id}-pref" class="form-select prefijo" aria-label="Prefijo del teléfono">
          ${UI.PREFIJOS.map(x => `<option value="${x.p}" ${x.p === prefijo ? 'selected' : ''}>${x.p}</option>`).join('')}
        </select>
        <input id="${id}" class="form-control" ${conEmail ? 'type="text"' : 'type="tel" inputmode="tel" autocomplete="tel"'}
          value="${UI.esc(valor)}" ${obligatorio ? 'required' : ''} aria-describedby="${id}-ayuda">
        <div class="invalid-feedback" id="${id}-error"></div>
      </div>
      <div class="form-text" id="${id}-ayuda">${nota || (conEmail ? 'Si es un teléfono, elige el prefijo. Si es un email, no hace falta.' : 'Elige el prefijo de tu país.')}</div>`;
  },

  /* Comprueba el campo y deja el mensaje de error preparado para Bootstrap. Devuelve true si es válido */
  validarTelefono(raiz, id, conEmail = false) {
    const input = raiz.querySelector('#' + id);
    const pref = raiz.querySelector('#' + id + '-pref').value;
    const v = input.value.trim();
    let error = '';
    if (!v) error = input.required ? (conEmail ? 'Escribe un teléfono o un email.' : 'Escribe tu teléfono.') : '';
    else if (conEmail && v.includes('@')) {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) error = 'El email no es válido. Ejemplo: nombre@email.com';
    } else {
      const cifras = v.replace(/[\s.-]/g, '');
      const regla = UI.PREFIJOS.find(x => x.p === pref);
      if (!/^\d+$/.test(cifras)) error = 'El teléfono solo puede llevar números.';
      else if (cifras.length < regla.min || cifras.length > regla.max) {
        error = `Un teléfono de ${regla.pais} tiene ${regla.min === regla.max ? regla.min : regla.min + ' o ' + regla.max} cifras (has escrito ${cifras.length}).`;
      } else if (regla.empieza && !regla.empieza.test(cifras)) error = `Un teléfono de ${regla.pais} empieza por 6, 7, 8 o 9.`;
    }
    input.setCustomValidity(error);
    raiz.querySelector('#' + id + '-error').textContent = error;
    return !error;
  },

  /* Texto para guardar un campo «Teléfono o email»: el email tal cual o el teléfono con prefijo si no es español */
  contacto(raiz, id) {
    const v = raiz.querySelector('#' + id).value.trim();
    if (v.includes('@')) return v;
    const pref = raiz.querySelector('#' + id + '-pref').value;
    return (pref === '+34' ? '' : pref + ' ') + UI.formatoTelefono(v);
  },

  /* «600111222» → «600 111 222» */
  formatoTelefono(v) {
    const c = String(v).replace(/\D/g, '');
    return c.length === 9 ? c.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3') : String(v).trim();
  },

  /* ---------- PDF real generado en el navegador (sin servidor) ---------- */
  pdf(titulo, subtitulo, filas, pie = '') {
    const bytes = t => {
      const out = [];
      for (const ch of t) {
        const c = ch.codePointAt(0);
        if (c < 128 || (c >= 160 && c <= 255)) out.push(c);
        else out.push({ '€': 0x80, '–': 0x96, '—': 0x97, '…': 0x85, '’': 0x92, '“': 0x93, '”': 0x94 }[ch] || 63);
      }
      return out;
    };
    const txt = t => bytes(t).map(b => (b === 0x28 || b === 0x29 || b === 0x5C ? [0x5C, b] : [b])).flat();
    const enc = s => [...s].map(c => c.charCodeAt(0));
    let cs = [];
    const linea = (fuente, tam, x, y, t, color = '0 0 0') => {
      cs = cs.concat(enc(`BT ${color} rg /${fuente} ${tam} Tf ${x} ${y} Td (`), txt(t), enc(') Tj ET\n'));
    };
    cs = cs.concat(enc('0.122 0.435 0.698 rg 0 782 595 60 re f\n'));
    linea('F2', 22, 50, 802, 'MiHogar', '1 1 1');
    linea('F2', 16, 50, 740, titulo);
    if (subtitulo) linea('F1', 11, 50, 720, subtitulo, '0.37 0.39 0.41');
    let y = 685;
    filas.forEach(([etq, val, fuerte]) => {
      if (etq === '---') { cs = cs.concat(enc(`0.8 0.8 0.8 RG 50 ${y + 8} m 545 ${y + 8} l S\n`)); y -= 10; return; }
      linea(fuerte ? 'F2' : 'F1', 11, 50, y, etq);
      linea(fuerte ? 'F2' : 'F1', 11, 300, y, String(val));
      y -= 20;
    });
    if (pie) linea('F1', 9, 50, 60, pie, '0.37 0.39 0.41');
    const objs = [
      enc('<< /Type /Catalog /Pages 2 0 R >>'),
      enc('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'),
      enc('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>'),
      enc('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'),
      enc('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'),
      enc(`<< /Length ${cs.length} >>\nstream\n`).concat(cs, enc('endstream'))
    ];
    let salida = enc('%PDF-1.4\n');
    const pos = [];
    objs.forEach((o, i) => { pos.push(salida.length); salida = salida.concat(enc(`${i + 1} 0 obj\n`), o, enc('\nendobj\n')); });
    const xref = salida.length;
    salida = salida.concat(enc(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`));
    pos.forEach(p => { salida = salida.concat(enc(String(p).padStart(10, '0') + ' 00000 n \n')); });
    salida = salida.concat(enc(`trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`));
    return new Blob([new Uint8Array(salida)], { type: 'application/pdf' });
  },

  /* Descarga un Blob con el nombre indicado */
  descargar(blob, nombre) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    UI.aviso(`Descargado «${nombre}». Lo tienes en la carpeta de descargas.`);
  },

  /* Abre el menú de compartir del móvil (WhatsApp, email…). Si no existe, copia el texto */
  async compartir({ titulo, texto, archivo, nombre }) {
    try {
      if (archivo && navigator.canShare) {
        const f = new File([archivo], nombre, { type: archivo.type });
        if (navigator.canShare({ files: [f] })) { await navigator.share({ title: titulo, text: texto, files: [f] }); return; }
      }
      if (navigator.share) { await navigator.share({ title: titulo, text: texto }); return; }
      await navigator.clipboard.writeText(texto);
      UI.aviso('Texto copiado. Pégalo en WhatsApp o en un email para compartirlo.');
    } catch (e) {
      if (e && e.name === 'AbortError') return; /* el usuario cerró el menú */
      UI.aviso('No se ha podido abrir el menú de compartir en este navegador.');
    }
  },

  /* ---------- Fotos simuladas (dibujos, no fotos reales) ---------- */
  COLORES_ESP: {
    fontaneria: '#1F6FB2', electricidad: '#C98A00', climatizacion: '#2A8C82', pintura: '#B0306A',
    electrodomesticos: '#6D4C41', limpieza: '#00897B', reformas: '#8D6E63', cerrajeria: '#546E7A'
  },

  /* Fachada del local del profesional (04, 05) */
  fotoLocal(p, tam = 56) {
    const c = UI.COLORES_ESP[p.esp] || '#1F6FB2';
    const ini = UI.iniciales(p.nombre);
    const franjas = [0, 1, 2, 3, 4, 5].map(i => `<rect x="${4 + i * 8}" y="18" width="8" height="8" fill="${i % 2 ? '#fff' : c}"/>`).join('');
    return `<svg class="foto-local" width="${tam}" height="${tam}" viewBox="0 0 56 56" role="img" aria-label="Foto del local de ${UI.esc(p.nombre)}">
      <rect width="56" height="56" rx="10" fill="#DCEBF7"/>
      <rect x="0" y="44" width="56" height="12" fill="#B8C2CC"/>
      <rect x="6" y="14" width="44" height="34" fill="#F4F1EA" stroke="#9AA5B1" stroke-width="1"/>
      <rect x="6" y="6" width="44" height="10" rx="2" fill="${c}"/>
      <text x="28" y="14" font-family="Arial" font-size="7" font-weight="700" fill="#fff" text-anchor="middle">${ini}</text>
      <g transform="translate(2 0)">${franjas}</g>
      <rect x="10" y="30" width="18" height="12" fill="#BFD9EE" stroke="#9AA5B1"/>
      <rect x="33" y="29" width="12" height="19" fill="${c}" opacity=".85"/>
      <circle cx="42" cy="39" r="1" fill="#fff"/>
    </svg>`;
  },

  /* Miniatura de un trabajo anterior (05) */
  fotoTrabajo(esp, i) {
    const iconos = {
      fontaneria: ['bi-droplet-half', 'bi-water', 'bi-wrench-adjustable', 'bi-house-check'],
      electricidad: ['bi-lightbulb', 'bi-plug', 'bi-lightning-charge', 'bi-toggle-on'],
      climatizacion: ['bi-snow', 'bi-thermometer-half', 'bi-fan', 'bi-wind'],
      pintura: ['bi-brush', 'bi-palette', 'bi-paint-bucket', 'bi-house-heart'],
      electrodomesticos: ['bi-plug', 'bi-gear', 'bi-tools', 'bi-check2-circle'],
      limpieza: ['bi-stars', 'bi-bucket', 'bi-house-check', 'bi-wind'],
      reformas: ['bi-bricks', 'bi-rulers', 'bi-hammer', 'bi-house-gear'],
      cerrajeria: ['bi-key', 'bi-lock', 'bi-door-closed', 'bi-shield-lock']
    }[esp] || ['bi-tools'];
    const lugares = ['Cocina', 'Baño', 'Salón', 'Terraza'];
    const c = UI.COLORES_ESP[esp] || '#1F6FB2';
    return `<figure class="foto-trabajo" style="--c:${c}">
      <div class="foto-trabajo-img" role="img" aria-label="Foto de un trabajo anterior en ${lugares[i % 4].toLowerCase()}"><i class="bi ${iconos[i % iconos.length]}" aria-hidden="true"></i></div>
      <figcaption>${lugares[i % 4]}</figcaption>
    </figure>`;
  },

  /* Texto escrito por el usuario: se parte en varias líneas y, si es muy largo, se recorta con «Ver todo» */
  textoLargo(t, max = 160) {
    const e = UI.esc(t);
    if (t.length <= max) return `<span class="texto-usuario">${e}</span>`;
    return `<span class="texto-usuario recortado">${e}</span> <button type="button" class="btn btn-link btn-sm p-0 ver-todo" onclick="const s=this.previousElementSibling;const r=s.classList.toggle('recortado');this.textContent=r?'Ver todo':'Ver menos';">Ver todo</button>`;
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
