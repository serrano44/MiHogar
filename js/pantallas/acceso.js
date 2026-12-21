/* Pantallas 01, 01b (acceso) y 02 (crear cuenta) */
const Pantallas = window.Pantallas || {};
window.Pantallas = Pantallas;

/* Contraseña de demostración (ya viene escrita en el campo) */
const CLAVE_DEMO = 'mihogar1';

/* Resumen sencillo de la contraseña para no guardarla tal cual (es una demostración) */
function huella(t) {
  let h = 5381;
  for (const c of t) h = ((h << 5) + h + c.charCodeAt(0)) | 0;
  return String(h);
}

/* ¿Coincide lo escrito con el email o el teléfono de la cuenta? */
function esUsuario(texto) {
  const u = Store.get().usuario;
  const t = texto.trim().toLowerCase();
  const cifras = t.replace(/[\s+]/g, '').replace(/^34(?=\d{9}$)/, '');
  return t === u.email.toLowerCase() || (cifras.length >= 9 && cifras === u.telefono.replace(/\D/g, ''));
}

Pantallas.acceso = () => {
  return {
    nav: false,
    tituloDoc: 'Acceso',
    cabecera: `<header class="portada">
        <div class="logo"><i class="bi bi-house-heart"></i> MiHogar</div>
        <p class="mb-0 mt-1">Encuentra profesionales de confianza y gestiona tu casa</p>
      </header>`,
    html: `
      <h1 class="visually-hidden">Acceso a MiHogar</h1>
      <form id="f-acceso" novalidate>
        <div id="error-acceso" class="alert alert-danger d-flex gap-2 d-none" role="alert">
          <i class="bi bi-x-circle-fill"></i><span id="texto-error"></span></div>
        <div class="mb-3">
          <label class="form-label" for="usuario">Email o teléfono</label>
          <input id="usuario" class="form-control" autocomplete="username" value="${UI.esc(Store.get().usuario.email)}" required>
        </div>
        <div class="mb-1">
          <label class="form-label" for="clave">Contraseña</label>
          <div class="input-group">
            <input id="clave" type="password" class="form-control" autocomplete="current-password" value="${CLAVE_DEMO}">
            <button type="button" class="btn btn-outline-secondary" id="ver-clave" aria-controls="clave">Mostrar</button>
          </div>
        </div>
        <a href="#" id="olvido" class="d-inline-block mb-3 pequeno">¿Has olvidado la contraseña?</a>
        <div class="d-grid gap-2">
          <button type="submit" class="btn btn-primary">Iniciar sesión</button>
          <a class="btn btn-outline-primary" href="#/registro">Crear cuenta</a>
        </div>
        <div class="separador">o</div>
        <div class="d-grid"><button type="button" id="invitado" class="btn btn-outline-primary">Entrar sin registrarme</button></div>
        <p class="pequeno texto-gris mt-2 text-center">Podrás buscar y ver profesionales y servicios. Te pediremos cuenta solo al pedir un presupuesto.</p>
      </form>`,
    montar(raiz) {
      const usuario = raiz.querySelector('#usuario');
      const clave = raiz.querySelector('#clave');
      raiz.querySelector('#ver-clave').addEventListener('click', e => {
        const ver = clave.type === 'password';
        clave.type = ver ? 'text' : 'password';
        e.currentTarget.textContent = ver ? 'Ocultar' : 'Mostrar';
      });
      raiz.querySelector('#olvido').addEventListener('click', e => {
        e.preventDefault();
        UI.aviso('Te hemos enviado un enlace para crear una contraseña nueva.');
      });
      raiz.querySelector('#invitado').addEventListener('click', () => {
        Store.cambiar(s => { s.sesion = false; });
        UI.ir('/');
      });
      /* 01b · Se comprueban usuario y contraseña. Lo escrito se mantiene para poder corregirlo */
      const mostrarError = (texto, campo) => {
        raiz.querySelector('#texto-error').textContent = texto;
        raiz.querySelector('#error-acceso').classList.remove('d-none');
        usuario.classList.toggle('is-invalid', campo === usuario);
        clave.classList.toggle('is-invalid', campo === clave);
        campo.focus();
      };
      raiz.querySelector('#f-acceso').addEventListener('submit', e => {
        e.preventDefault();
        const u = Store.get().usuario;
        if (!usuario.value.trim()) { mostrarError('Escribe tu email o tu teléfono.', usuario); return; }
        if (!esUsuario(usuario.value)) { mostrarError('No hay ninguna cuenta con ese email o teléfono. Revísalo o crea una cuenta.', usuario); return; }
        const valida = clave.value === CLAVE_DEMO || (u.clave && huella(clave.value) === u.clave);
        if (!valida) { mostrarError('Contraseña incorrecta. Revísala o recupérala.', clave); return; }
        Store.cambiar(s => { s.sesion = true; });
        UI.ir('/');
      });
    }
  };
};

Pantallas.registro = ({ params }) => {
  const desdeSolicitud = params.get('desde') === 'solicitud';
  return {
    titulo: 'Crea tu cuenta',
    volver: desdeSolicitud ? '/solicitudes/nueva' : '/acceso',
    nav: false,
    html: `
      <div class="caja info pequeno mt-0">Solo te pedimos lo necesario para avisarte. Si vienes de «Pedir presupuesto», lo que ya has escrito se guarda y la solicitud se enviará al crear la cuenta.</div>
      <form id="f-registro" novalidate>
        <div class="mb-3">
          <div class="fila-etiqueta"><label class="form-label" for="r-nombre">Nombre <span class="obligatorio">*</span></label><span class="nota-obligatorio">* Campo obligatorio</span></div>
          <input id="r-nombre" class="form-control" autocomplete="name" required>
          <div class="invalid-feedback">Escribe tu nombre.</div>
        </div>
        <div class="mb-3">
          <label class="form-label" for="r-email">Email <span class="obligatorio">*</span></label>
          <input id="r-email" type="email" class="form-control" autocomplete="email" required>
          <div class="invalid-feedback">Escribe un email válido, por ejemplo nombre@email.com.</div>
        </div>
        <div class="mb-3">
          ${UI.campoTelefono({ id: 'r-tel', etiqueta: 'Teléfono móvil' })}
        </div>
        <div class="mb-3">
          <label class="form-label" for="r-clave">Contraseña <span class="obligatorio">*</span></label>
          <input id="r-clave" type="password" class="form-control" autocomplete="new-password" required
            pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,}" aria-describedby="ayuda-clave">
          <div id="ayuda-clave" class="form-text">Mínimo 8 caracteres, con letras y números</div>
          <div class="invalid-feedback">La contraseña necesita al menos 8 caracteres, con letras y números.</div>
        </div>
        <div class="form-check mb-1">
          <input class="form-check-input" type="checkbox" id="r-priv" required>
          <label class="form-check-label" for="r-priv">Acepto la <a href="#" id="ver-priv">política de privacidad</a></label>
          <div class="invalid-feedback">Necesitamos que aceptes la política de privacidad.</div>
        </div>
        <p class="pequeno texto-gris">Solo compartimos tu dirección con el profesional al confirmar la cita.</p>
        <div class="d-grid"><button type="submit" class="btn btn-primary">Crear cuenta</button></div>
        <p class="text-center mt-3">¿Ya tienes cuenta? <a href="#/acceso">Inicia sesión</a></p>
      </form>`,
    montar(raiz) {
      raiz.querySelector('#ver-priv').addEventListener('click', e => {
        e.preventDefault();
        UI.aviso('Usamos tus datos solo para gestionar tus servicios y avisos.');
      });
      const f = raiz.querySelector('#f-registro');
      const tel = () => UI.validarTelefono(raiz, 'r-tel');
      raiz.querySelector('#r-tel').addEventListener('input', tel);
      raiz.querySelector('#r-tel-pref').addEventListener('change', tel);
      f.addEventListener('submit', e => {
        e.preventDefault();
        tel();
        f.classList.add('was-validated');
        if (!f.checkValidity()) {
          f.querySelector(':invalid').focus();
          return;
        }
        Store.cambiar(s => {
          s.sesion = true;
          s.usuario.nombre = raiz.querySelector('#r-nombre').value.trim();
          s.usuario.email = raiz.querySelector('#r-email').value.trim();
          s.usuario.prefijo = raiz.querySelector('#r-tel-pref').value;
          s.usuario.telefono = UI.formatoTelefono(raiz.querySelector('#r-tel').value);
          s.usuario.clave = huella(raiz.querySelector('#r-clave').value);
        });
        if (desdeSolicitud) {
          UI.aviso('Cuenta creada. Seguimos con tu solicitud.');
          UI.ir('/solicitudes/nueva/horario');
        } else {
          UI.aviso('Cuenta creada. ¡Bienvenida a MiHogar!');
          UI.ir('/');
        }
      });
    }
  };
};
