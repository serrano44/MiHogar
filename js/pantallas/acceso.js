/* Pantallas 01, 01b (acceso) y 02 (crear cuenta) */
const Pantallas = window.Pantallas || {};
window.Pantallas = Pantallas;

/* Contraseña de demostración (ya viene escrita en el campo) */
const CLAVE_DEMO = 'mihogar1';

Pantallas.acceso = ({ params }) => {
  const error = params.has('error');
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
        ${error ? `<div class="alert alert-danger d-flex gap-2" role="alert">
          <i class="bi bi-x-circle-fill"></i><span>Contraseña incorrecta. Revísala o recupérala.</span></div>` : ''}
        <div class="mb-3">
          <label class="form-label" for="usuario">Email o teléfono</label>
          <input id="usuario" class="form-control" autocomplete="username" value="marta@email.com" required>
        </div>
        <div class="mb-1">
          <label class="form-label" for="clave">Contraseña</label>
          <div class="input-group">
            <input id="clave" type="password" class="form-control ${error ? 'is-invalid' : ''}"
              autocomplete="current-password" value="${error ? '' : CLAVE_DEMO}" aria-describedby="${error ? 'err-clave' : ''}">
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
        <p class="pequeno texto-gris mt-2">Podrás buscar y ver profesionales y servicios. Te pediremos cuenta solo al pedir un presupuesto.</p>
      </form>`,
    montar(raiz) {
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
      raiz.querySelector('#f-acceso').addEventListener('submit', e => {
        e.preventDefault();
        if (clave.value === CLAVE_DEMO) {
          Store.cambiar(s => { s.sesion = true; });
          UI.ir('/');
        } else {
          UI.ir('/acceso?error=1');
        }
      });
      if (error) clave.focus();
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
      <p>Solo te pedimos lo necesario para avisarte.
        ${desdeSolicitud ? '<strong>Lo que ya has escrito se guarda</strong> y la solicitud seguirá al crear la cuenta.' : ''}</p>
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
          <label class="form-label" for="r-tel">Teléfono móvil <span class="obligatorio">*</span></label>
          <input id="r-tel" type="tel" inputmode="tel" class="form-control" autocomplete="tel" required pattern="[0-9 ]{9,}">
          <div class="invalid-feedback">Escribe un móvil de 9 cifras.</div>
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
      f.addEventListener('submit', e => {
        e.preventDefault();
        f.classList.add('was-validated');
        if (!f.checkValidity()) {
          f.querySelector(':invalid').focus();
          return;
        }
        Store.cambiar(s => { s.sesion = true; });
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
