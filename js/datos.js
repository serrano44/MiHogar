/* MiHogar · datos de ejemplo y estado simulado (sin servidor)
   El estado se guarda en localStorage para que las acciones se mantengan al recargar.
   Para volver al estado inicial entre participantes: abrir #/reiniciar (o #/demo) */

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/* Días que se pueden elegir: de hoy (martes 15 dic 2026) a unos 6 meses vista, sin domingos.
   Los 5 primeros son la semana que se ve al entrar; el resto se ven con «Más días» (10).
   Se mantienen los ids antiguos (hoy, mie… lun, mar, mie2) porque los usan los datos de ejemplo */
const DIAS = (() => {
  const nombres = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const cortos = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const fijos = { 0: 'hoy', 1: 'mie', 2: 'jue', 3: 'vie', 4: 'sab', 6: 'lun', 7: 'mar', 8: 'mie2' };
  const lista = [];
  for (let i = 0; i < 182; i++) {
    const f = new Date(2026, 11, 15 + i);
    if (f.getDay() === 0) continue;
    const otroMes = !(f.getMonth() === 11 && f.getFullYear() === 2026);
    const num = f.getDate();
    const corto = i === 0 ? 'Hoy' : cortos[f.getDay()];
    lista.push({
      id: fijos[i] || `d${i}`, i, corto, num, mes: MESES[f.getMonth()], anio: f.getFullYear(),
      fecha: `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(num).padStart(2, '0')}`,
      mesLargo: `${MESES_LARGOS[f.getMonth()]} ${f.getFullYear()}`,
      largo: i === 0 ? 'Hoy' : `${nombres[f.getDay()]} ${num}${otroMes ? ' de ' + MESES_LARGOS[f.getMonth()] : ''}`,
      etq: i === 0 ? 'Hoy' : `${corto} ${num}${otroMes ? ' ' + MESES[f.getMonth()] : ''}`,
      extra: i > 4
    });
  }
  return lista;
})();

const ESPECIALIDADES = [
  { id: 'fontaneria', nombre: 'Fontanería', icono: 'bi-droplet', claves: ['font', 'fuga', 'agua', 'grifo', 'tuber', 'desag'] },
  { id: 'electricidad', nombre: 'Electricidad', icono: 'bi-lightbulb', claves: ['electricis', 'electricid', 'enchuf', 'luz', 'campana'] },
  { id: 'climatizacion', nombre: 'Climatización', icono: 'bi-snow', claves: ['clima', 'aire', 'calefac', 'caldera'] },
  { id: 'pintura', nombre: 'Pintura', icono: 'bi-brush', claves: ['pint'] },
  { id: 'electrodomesticos', nombre: 'Electrodomésticos', icono: 'bi-plug', claves: ['electrodom', 'lavav', 'lavador', 'nevera', 'horno'] },
  { id: 'limpieza', nombre: 'Limpieza', icono: 'bi-stars', claves: ['limp'] },
  { id: 'reformas', nombre: 'Reformas', icono: 'bi-bricks', claves: ['reform', 'obra', 'baño', 'cocina'] },
  { id: 'cerrajeria', nombre: 'Cerrajería', icono: 'bi-key', claves: ['cerraj', 'llave', 'cerradura', 'puerta'] }
];

/* Catálogo de servicios (06, 07) */
const CATEGORIAS = [
  { id: 'reparaciones', nombre: 'Reparaciones', icono: 'bi-tools', sub: 'Fugas, averías eléctricas…' },
  { id: 'mantenimiento', nombre: 'Mantenimiento', icono: 'bi-gear', sub: 'Revisión de caldera, aire acondicionado…' },
  { id: 'instalaciones', nombre: 'Instalaciones', icono: 'bi-plug', sub: 'Grifería, enchufes, climatización…' },
  { id: 'limpieza', nombre: 'Limpieza', icono: 'bi-stars', sub: 'Hogar, cristales, fin de obra…' },
  { id: 'reformas', nombre: 'Reformas', icono: 'bi-bricks', sub: 'Pintura, baños, cocinas…' }
];

const SERVICIOS = [
  {
    id: 'reparacion-calderas', nombre: 'Revisión y reparación de calderas', corto: 'Reparación de calderas', cat: 'mantenimiento', esp: 'climatizacion',
    desde: 60, duracion: '1–2 horas',
    desc: 'Revisión y reparación de calderas de gas: localizar la avería y dejar la caldera funcionando con seguridad.',
    incluye: ['Diagnóstico de la avería', 'Ajuste de presión y del quemador', 'Limpieza básica', 'Certificado de la revisión'],
    noIncluye: ['Piezas de recambio (te las presupuestan antes)'],
    requisito: 'Solo técnicos con certificación de instalador de gas.',
    claves: ['caldera', 'calefac', 'agua caliente', 'radiador', 'ruido']
  },
  {
    id: 'reparacion-fugas', nombre: 'Reparación de fugas de agua', corto: 'Reparación de fugas', cat: 'reparaciones', esp: 'fontaneria',
    desde: 50, duracion: '1 hora',
    desc: 'Localizar y reparar fugas en tuberías, grifos, cisternas y desagües.',
    incluye: ['Localización de la fuga', 'Reparación o sustitución de juntas', 'Comprobación final sin pérdidas'],
    noIncluye: ['Tuberías empotradas o rotura de pared (se presupuesta aparte)'],
    requisito: 'Profesionales con seguro de responsabilidad civil.',
    claves: ['fuga', 'gotea', 'agua', 'grifo', 'tuberia', 'cisterna', 'desague', 'atasco']
  },
  {
    id: 'averias-electricas', nombre: 'Averías eléctricas', corto: 'Averías eléctricas', cat: 'reparaciones', esp: 'electricidad',
    desde: 45, duracion: '1 hora',
    desc: 'Diagnóstico y reparación de enchufes, interruptores, diferenciales que saltan y puntos de luz.',
    incluye: ['Diagnóstico de la avería', 'Reparación de la instalación afectada', 'Comprobación de seguridad'],
    noIncluye: ['Material eléctrico (se presupuesta antes)'],
    requisito: 'Solo instaladores electricistas autorizados.',
    claves: ['luz', 'enchufe', 'salta', 'diferencial', 'apagon', 'interruptor', 'electric', 'campana']
  },
  {
    id: 'reparacion-electrodomesticos', nombre: 'Reparación de electrodomésticos', corto: 'Electrodomésticos', cat: 'reparaciones', esp: 'electrodomesticos',
    desde: 40, duracion: '1 hora',
    desc: 'Reparación de lavadoras, lavavajillas, frigoríficos y hornos de cualquier marca.',
    incluye: ['Diagnóstico en tu casa', 'Mano de obra de la reparación'],
    noIncluye: ['Piezas de recambio (te las presupuestan antes)'],
    requisito: 'Si el aparato está en garantía, puedes pedir la reparación desde Mi vivienda.',
    claves: ['lavadora', 'lavavajillas', 'nevera', 'frigorifico', 'horno', 'no arranca', 'no enfria']
  },
  {
    id: 'apertura-puertas', nombre: 'Apertura de puertas y cerraduras', corto: 'Cerrajería', cat: 'reparaciones', esp: 'cerrajeria',
    desde: 70, duracion: '30 minutos',
    desc: 'Apertura de puertas sin romper, cambio de bombín y reparación de cerraduras.',
    incluye: ['Apertura sin daños siempre que sea posible', 'Revisión de la cerradura'],
    noIncluye: ['Bombín o cerradura nuevos'],
    requisito: 'Te pediremos acreditar que vives en la vivienda.',
    claves: ['llave', 'cerradura', 'puerta', 'bombin', 'cerrajer']
  },
  {
    id: 'mantenimiento-aire', nombre: 'Mantenimiento de aire acondicionado', corto: 'Aire acondicionado', cat: 'mantenimiento', esp: 'climatizacion',
    desde: 55, duracion: '1 hora',
    desc: 'Limpieza de filtros, revisión de gas y comprobación del funcionamiento del aire acondicionado.',
    incluye: ['Limpieza de filtros', 'Revisión de presión de gas', 'Comprobación de desagüe'],
    noIncluye: ['Recarga de gas (se presupuesta aparte)'],
    requisito: 'Técnicos con certificado de manipulación de gases fluorados.',
    claves: ['aire', 'clima', 'split', 'no enfria', 'filtro']
  },
  {
    id: 'instalacion-griferia', nombre: 'Instalación de grifería', corto: 'Grifería', cat: 'instalaciones', esp: 'fontaneria',
    desde: 40, duracion: '1 hora',
    desc: 'Cambio o instalación de grifos de cocina, lavabo y ducha.',
    incluye: ['Retirada del grifo antiguo', 'Instalación y prueba'],
    noIncluye: ['El grifo nuevo'],
    requisito: '',
    claves: ['grifo nuevo', 'cambiar grifo', 'griferia']
  },
  {
    id: 'instalacion-enchufes', nombre: 'Instalación de enchufes y puntos de luz', corto: 'Enchufes y luz', cat: 'instalaciones', esp: 'electricidad',
    desde: 35, duracion: '1 hora',
    desc: 'Nuevos enchufes, puntos de luz, lámparas y mecanismos.',
    incluye: ['Instalación', 'Comprobación de seguridad'],
    noIncluye: ['Material (se presupuesta antes)'],
    requisito: 'Solo instaladores electricistas autorizados.',
    claves: ['enchufe nuevo', 'lampara', 'punto de luz']
  },
  {
    id: 'limpieza-hogar', nombre: 'Limpieza a fondo del hogar', corto: 'Limpieza a fondo', cat: 'limpieza', esp: 'limpieza',
    desde: 60, duracion: '3–4 horas',
    desc: 'Limpieza completa de la vivienda, incluidos cristales y cocina.',
    incluye: ['Productos de limpieza', 'Cristales interiores', 'Cocina y baños'],
    noIncluye: ['Cristales exteriores en altura'],
    requisito: '',
    claves: ['limpieza', 'limpiar', 'cristales']
  },
  {
    id: 'limpieza-fin-obra', nombre: 'Limpieza de fin de obra', corto: 'Fin de obra', cat: 'limpieza', esp: 'limpieza',
    desde: 120, duracion: '1 día',
    desc: 'Retirada de polvo y restos tras una reforma o pintura.',
    incluye: ['Productos y maquinaria', 'Retirada de restos pequeños'],
    noIncluye: ['Escombros de obra'],
    requisito: '',
    claves: ['fin de obra', 'polvo', 'escombro']
  },
  {
    id: 'pintura-interior', nombre: 'Pintura de interiores', corto: 'Pintura', cat: 'reformas', esp: 'pintura',
    desde: 18, duracion: 'Según m²',
    desc: 'Pintura de paredes y techos de salones, dormitorios y pasillos.',
    incluye: ['Protección de suelos y muebles', 'Dos manos de pintura'],
    noIncluye: ['Alisado de gotelé (se presupuesta aparte)'],
    requisito: '',
    claves: ['pint', 'pared', 'techo', 'gotele']
  },
  {
    id: 'reforma-bano', nombre: 'Reforma de baño o cocina', corto: 'Reforma', cat: 'reformas', esp: 'reformas',
    desde: 2500, duracion: '1–3 semanas',
    desc: 'Reforma parcial o completa de baños y cocinas, con proyecto y presupuesto cerrado.',
    incluye: ['Visita y medición', 'Presupuesto detallado por partidas'],
    noIncluye: ['Licencias municipales'],
    requisito: '',
    claves: ['reforma', 'baño', 'cocina', 'azulejo', 'plato de ducha']
  }
];

const PROFESIONALES = [
  {
    id: 'fontaneria-ruiz', nombre: 'Fontanería Ruiz', esp: 'fontaneria',
    nota: 4.7, opiniones: 32, precioHora: 35, desplazamiento: 15, urgencia: 20,
    puntualidad: 95, responde: '< 1 h', proxHueco: 'Hoy 13:00–15:00',
    certificaciones: 'Instalador autorizado · Valencia y área metrop.',
    contacto: 'Luis Ruiz · 600 333 444',
    opinion: { autor: 'Ana', texto: 'Vino el mismo día y explicó el presupuesto.' },
    libres: { hoy: ['11:00–13:00', '13:00–15:00', '17:00–19:00', '19:00–21:00'], mie: ['09:00–11:00', '11:00–13:00', '17:00–19:00'], jue: ['11:00–13:00'], vie: ['09:00–11:00', '13:00–15:00'], sab: [] }
  },
  {
    id: 'aquaserv', nombre: 'AquaServ', esp: 'fontaneria',
    nota: 4.5, opiniones: 18, precioHora: 40, desplazamiento: 20, urgencia: 25,
    puntualidad: 88, responde: '< 2 h', proxHueco: 'Hoy 17:00–19:00',
    contacto: 'Marta Soler · 600 555 111',
    opinion: { autor: 'Jorge', texto: 'Rápidos y limpios, aunque algo caros.' },
    libres: { hoy: ['17:00–19:00'], mie: ['11:00–13:00', '13:00–15:00'], jue: ['09:00–11:00'], vie: ['17:00–19:00'], sab: ['09:00–11:00'] }
  },
  {
    id: 'j-martinez', nombre: 'J. Martínez', esp: 'fontaneria',
    nota: 4.9, opiniones: 9, precioHora: 30, desplazamiento: 10, urgencia: 15,
    puntualidad: 92, responde: '< 3 h', proxHueco: 'Hoy 19:00–21:00',
    contacto: 'Javier Martínez · 600 777 222',
    opinion: { autor: 'Lucía', texto: 'Muy amable, me explicó qué había fallado.' },
    libres: { hoy: ['19:00–21:00'], mie: ['17:00–19:00'], jue: [], vie: ['11:00–13:00'], sab: [] }
  },
  {
    id: 'r-lopez', nombre: 'R. López', esp: 'electricidad',
    nota: 4.6, opiniones: 27, precioHora: 38, desplazamiento: 15, urgencia: 20,
    puntualidad: 90, responde: '< 2 h', proxHueco: 'Jue 17 18:00–19:00',
    libres: { hoy: [], mie: ['09:00–11:00'], jue: ['18:00–19:00'], vie: ['11:00–13:00', '17:00–19:00'], sab: [] }
  },
  {
    id: 'electro-turia', nombre: 'Electro Turia', esp: 'electricidad',
    nota: 4.4, opiniones: 14, precioHora: 34, desplazamiento: 15, urgencia: 20,
    puntualidad: 89, responde: '< 2 h', proxHueco: 'Hoy 17:00–19:00',
    libres: { hoy: ['17:00–19:00'], mie: ['11:00–13:00'], jue: [], vie: ['09:00–11:00'], sab: [] }
  },
  {
    id: 'clima-levante', nombre: 'Clima Levante', esp: 'climatizacion',
    nota: 4.5, opiniones: 22, precioHora: 42, desplazamiento: 20, urgencia: 25,
    puntualidad: 91, responde: '< 4 h', proxHueco: 'Mié 16 09:00–11:00',
    libres: { hoy: [], mie: ['09:00–11:00'], jue: ['13:00–15:00'], vie: [], sab: [] }
  },
  {
    id: 'calderas-turia', nombre: 'Calderas Turia', esp: 'climatizacion',
    nota: 4.7, opiniones: 31, precioHora: 40, desplazamiento: 15, urgencia: 25,
    puntualidad: 94, responde: '< 2 h', proxHueco: 'Jue 17 09:00–11:00',
    certificaciones: 'Instalador de gas autorizado · Valencia',
    libres: { hoy: [], mie: [], jue: ['09:00–11:00'], vie: ['11:00–13:00'], sab: [] }
  },
  {
    id: 'pinturas-levante', nombre: 'Pinturas Levante', esp: 'pintura',
    nota: 4.6, opiniones: 21, precioHora: 22, desplazamiento: 20, urgencia: 0,
    puntualidad: 94, responde: '< 1 día', proxHueco: 'Lun 21',
    libres: { hoy: [], mie: [], jue: ['09:00–11:00'], vie: ['09:00–11:00'], sab: [] }
  },
  {
    id: 'pintura-marti', nombre: 'Pintura Martí', esp: 'pintura',
    nota: 4.3, opiniones: 12, precioHora: 20, desplazamiento: 12, urgencia: 0,
    puntualidad: 90, responde: '< 1 día', proxHueco: 'Mar 22',
    libres: { hoy: [], mie: [], jue: [], vie: ['11:00–13:00'], sab: [] }
  },
  {
    id: 'pinta-y-listo', nombre: 'Pinta y Listo', esp: 'pintura',
    nota: 4.1, opiniones: 15, precioHora: 18, desplazamiento: 15, urgencia: 0,
    puntualidad: 85, responde: '< 1 día', proxHueco: 'Jue 17',
    libres: { hoy: [], mie: [], jue: ['17:00–19:00'], vie: ['09:00–11:00'], sab: ['09:00–11:00'] }
  },
  /* Profesional recomendado (fuera del directorio): aparece al añadirlo en la pantalla 08 */
  {
    id: 'juan-perez', nombre: 'Juan Pérez', esp: 'pintura', recomendadoPor: 'Lola',
    nota: null, opiniones: 0, precioHora: 20, desplazamiento: 20, urgencia: 0,
    puntualidad: null, responde: '< 1 día', proxHueco: 'Mié 16',
    contacto: 'Juan Pérez · 600 222 333',
    libres: { hoy: [], mie: ['09:00–11:00'], jue: ['09:00–11:00'], vie: ['17:00–19:00'], sab: [] }
  },
  {
    id: 'electrohogar', nombre: 'ElectroHogar Valencia', esp: 'electrodomesticos',
    nota: 4.4, opiniones: 40, precioHora: 32, desplazamiento: 18, urgencia: 20,
    puntualidad: 87, responde: '< 4 h', proxHueco: 'Mié 16 11:00–13:00',
    libres: { hoy: [], mie: ['11:00–13:00'], jue: ['17:00–19:00'], vie: [], sab: [], lun: ['16:00–18:00'], mar: ['16:00–18:00'], mie2: ['16:00–18:00'] }
  },
  /* Servicio técnico oficial: solo para reparaciones en garantía (24) */
  {
    id: 'sat-bosch', nombre: 'Servicio técnico oficial Bosch', esp: 'electrodomesticos', oficial: true,
    nota: 4.3, opiniones: 120, precioHora: 0, desplazamiento: 0, urgencia: 0,
    puntualidad: 90, responde: '< 1 día', proxHueco: 'Lun 21',
    libres: { lun: ['16:00–18:00'], mar: ['16:00–18:00'], mie2: ['16:00–18:00'] }
  },
  {
    id: 'limpiezas-turia', nombre: 'Limpiezas Turia', esp: 'limpieza',
    nota: 4.8, opiniones: 55, precioHora: 15, desplazamiento: 10, urgencia: 10,
    puntualidad: 97, responde: '< 1 h', proxHueco: 'Hoy 17:00–19:00',
    libres: { hoy: ['17:00–19:00'], mie: ['09:00–11:00', '11:00–13:00'], jue: ['09:00–11:00'], vie: ['09:00–11:00'], sab: ['09:00–11:00'] }
  },
  {
    id: 'reformas-albufera', nombre: 'Reformas Albufera', esp: 'reformas',
    nota: 4.2, opiniones: 11, precioHora: 30, desplazamiento: 20, urgencia: 0,
    puntualidad: 84, responde: '< 1 día', proxHueco: 'Vie 18',
    libres: { hoy: [], mie: [], jue: [], vie: ['09:00–11:00'], sab: [] }
  },
  {
    id: 'cerrajeria-centro', nombre: 'Cerrajería Centro', esp: 'cerrajeria',
    nota: 4.6, opiniones: 19, precioHora: 40, desplazamiento: 20, urgencia: 30,
    puntualidad: 93, responde: '< 1 h', proxHueco: 'Mié 16 09:00–11:00',
    libres: { hoy: [], mie: ['09:00–11:00', '11:00–13:00'], jue: ['11:00–13:00'], vie: [], sab: [] }
  }
];

/* Personas que pueden recibir al profesional (pantallas 10 y 24) */
const CONTACTOS = [
  { id: 'marta', texto: 'Yo (Marta) · 600 000 000', corto: 'Marta' },
  { id: 'pablo', texto: 'Mi hijo (Pablo) · 600 111 222', corto: 'Pablo (hijo) · 600 111 222' },
  { id: 'javier', texto: 'Mi pareja (Javier) · 600 444 555', corto: 'Javier (pareja) · 600 444 555' }
];

const ESTADOS = {
  enviada: { texto: 'Solicitud enviada', clase: '' },
  propuesta: { texto: 'Cita propuesta', clase: 'aviso' },
  pendiente: { texto: 'Pendiente de presupuesto', clase: 'aviso' },
  recibido: { texto: 'Presupuesto recibido', clase: 'aviso' },
  cita: { texto: 'Cita concertada', clase: '' },
  curso: { texto: 'Trabajo en curso', clase: '' },
  finalizado: { texto: 'Finalizado', clase: 'ok' },
  cancelado: { texto: 'Cancelado', clase: 'gris' }
};

/* Permisos de las personas con acceso (32) */
const PERMISOS = [
  { id: 'ver', texto: 'Ver solicitudes y presupuestos', corto: 've' },
  { id: 'aceptar', texto: 'Aceptar presupuestos', corto: 'acepta' },
  { id: 'avisos', texto: 'Recibir avisos de citas', corto: 'recibe avisos' },
  { id: 'comentar', texto: 'Comentar presupuestos', corto: 'comenta' },
  { id: 'historial', texto: 'Ver historial y documentos de la vivienda', corto: 've el historial' }
];

const ESTADO_INICIAL = {
  sesion: false,
  usuario: {
    nombre: 'Marta Gómez', telefono: '600 000 000', email: 'marta@email.com',
    prefijo: '+34', vivienda: 'C/ Ejemplo 12, 3.º · Valencia', frecuencia: 'momento',
    avisoWhatsapp: true, avisoEmail: true
  },
  favoritos: ['limpiezas-turia', 'r-lopez', 'electrohogar'],
  misProfesionales: [],
  personas: [
    { id: 'javier', nombre: 'Javier', relacion: 'Pareja', contacto: '600 444 555', permisos: { ver: true, aceptar: false, avisos: true, comentar: true, historial: true } }
  ],
  borrador: null,
  comparar: {},
  solicitudes: [
    {
      id: 'pintura-salon', titulo: 'Pintura salón y pasillo', esp: 'pintura', estado: 'recibido', detalle: '3 presupuestos · comparar',
      descripcion: 'Pintar el salón (32 m²) y el pasillo (14 m²), dos manos, pintura plástica blanca lavable.',
      pros: ['pinturas-levante', 'pinta-y-listo', 'juan-perez'], enviadaEl: '8 dic',
      presupuestos: [
        { id: 'pre-levante', pro: 'pinturas-levante', manoObra: 700, materiales: 300, desplazamiento: 20, plazo: 4, garantia: '1 año', muebles: true, pago: '50 % al empezar y 50 % al finalizar', recibido: '10 dic', estado: 'pendiente' },
        { id: 'pre-pintaylisto', pro: 'pinta-y-listo', manoObra: 585, materiales: 210, desplazamiento: 15, plazo: 5, garantia: '6 meses', muebles: false, pago: 'Al finalizar el trabajo', recibido: '10 dic', estado: 'pendiente' },
        { id: 'pre-juan', pro: 'juan-perez', manoObra: 620, materiales: 270, desplazamiento: 20, plazo: 3, garantia: '1 año', muebles: true, pago: 'Al finalizar el trabajo', recibido: '11 dic', estado: 'pendiente' }
      ]
    },
    { id: 'aire-acondicionado', titulo: 'Revisión aire acondicionado', esp: 'climatizacion', estado: 'pendiente', detalle: 'Esperando a 2 profesionales', descripcion: 'Revisión anual y limpieza de filtros del aire acondicionado del salón.', pros: ['clima-levante', 'calderas-turia'], enviadaEl: '12 dic' },
    {
      id: 'campana-extractora', titulo: 'Campana extractora', esp: 'electricidad', estado: 'cita', pros: ['r-lopez'],
      descripcion: 'La campana extractora no enciende.', cita: 'Jueves 17 · 18:00–19:00', detalle: 'Jue 18:00–19:00', coste: 65,
      enviadaEl: '1 dic', aceptado: { fecha: '3 dic', total: 65, pre: 'pre-campana' },
      presupuestos: [{ id: 'pre-campana', pro: 'r-lopez', conIva: true, manoObra: 38, materiales: 12, desplazamiento: 15, plazo: 1, garantia: '6 meses', muebles: false, pago: 'Al finalizar el trabajo', recibido: '2 dic', estado: 'aceptado' }],
      retraso: 'El técnico llegará 20 min tarde (18:20). Aviso enviado por WhatsApp.'
    },
    { id: 'persiana-dormitorio', titulo: 'Persiana dormitorio', esp: 'reformas', estado: 'curso', pros: ['reformas-albufera'], descripcion: 'La persiana del dormitorio no sube.', detalle: 'Técnico en casa desde 9:10', cita: 'Hoy · 09:00–11:00', coste: 85, enviadaEl: '9 dic', aceptado: { fecha: '11 dic', total: 85, pre: 'pre-persiana' },
      presupuestos: [{ id: 'pre-persiana', pro: 'reformas-albufera', conIva: true, manoObra: 45, materiales: 20, desplazamiento: 20, plazo: 1, garantia: '1 año', muebles: false, pago: 'Al finalizar el trabajo', recibido: '10 dic', estado: 'aceptado' }] },
    { id: 'revision-caldera-2026', titulo: 'Revisión caldera 2026', esp: 'climatizacion', estado: 'finalizado', pros: ['calderas-turia'], descripcion: 'Revisión anual de la caldera.', detalle: 'Ene 2026 · Valorado con 5 ★', coste: 80, enviadaEl: '5 ene', aceptado: { fecha: '7 ene', total: 80, pre: 'pre-caldera' },
      presupuestos: [{ id: 'pre-caldera', pro: 'calderas-turia', conIva: true, manoObra: 55, materiales: 10, desplazamiento: 15, plazo: 1, garantia: '1 año', muebles: false, pago: 'Al finalizar el trabajo', recibido: '6 ene', estado: 'aceptado' }], valoracion: { general: 5, puntualidad: 5, calidad: 5, precio: 5, comentario: '' } },
    { id: 'cerradura-trastero', titulo: 'Cerradura trastero', esp: 'cerrajeria', estado: 'cancelado', pros: ['cerrajeria-centro'], descripcion: 'Cambiar la cerradura del trastero.', detalle: 'Cancelada por ti · sin coste', enviadaEl: '20 nov' }
  ],
  historial: [
    { id: 'h-limpieza', titulo: 'Limpieza · Limpieza a fondo', fecha: 'Oct 2026', importe: 95, pro: 'Limpiezas Turia', estado: 'Finalizado', docs: ['d-limpieza'], orden: 20261012 },
    { id: 'h-caldera', titulo: 'Caldera · Revisión anual', fecha: 'Ene 2026', importe: 80, pro: 'Calderas Turia', estado: 'Finalizado', docs: ['d-caldera'], orden: 20260110 },
    { id: 'h-lavavajillas', titulo: 'Lavavajillas Bosch · Instalación', fecha: 'Mar 2025', importe: 120, pro: 'ElectroHogar Valencia', estado: 'Finalizado', docs: ['d-lavavajillas'], orden: 20250314 },
    { id: 'h-aire', titulo: 'Aire acondicionado · Instalación', fecha: 'Jun 2022', importe: 1450, pro: 'Clima Levante', estado: 'Finalizado', docs: ['d-aire'], orden: 20220620 }
  ],
  documentos: [
    { id: 'd-limpieza', tipo: 'Factura', titulo: 'Factura · Limpieza a fondo', fecha: 'Oct 2026', fechaLarga: '12/10/2026', pro: 'Limpiezas Turia', importe: 95, orden: 20261012 },
    { id: 'd-caldera', tipo: 'Certificado de revisión', titulo: 'Certificado de revisión · Caldera', fecha: 'Ene 2026', fechaLarga: '10/01/2026', pro: 'Calderas Turia', importe: 80, equipo: 'caldera', orden: 20260110 },
    { id: 'd-lavavajillas', tipo: 'Factura + garantía', titulo: 'Factura + garantía · Lavavajillas', fecha: 'Mar 2025', fechaLarga: '14/03/2025', pro: 'ElectroHogar Valencia', importe: 120, equipo: 'lavavajillas', garantiaHasta: '14/03/2028', garantiaCon: 'sat-bosch', orden: 20250314 },
    { id: 'd-aire', tipo: 'Factura', titulo: 'Factura · Aire acondicionado', fecha: 'Jun 2022', fechaLarga: '20/06/2022', pro: 'Clima Levante', importe: 1450, equipo: 'aire', orden: 20220620 }
  ],
  equipos: [
    { id: 'caldera', nombre: 'Caldera de gas', marca: 'Junkers', detalle: 'instalada 2019', ubicacion: 'Galería', esp: 'climatizacion', proxima: '2027-01-15', aviso: true },
    { id: 'lavavajillas', nombre: 'Lavavajillas', marca: 'Bosch', detalle: 'garantía hasta 2028', ubicacion: 'Cocina', esp: 'electrodomesticos', proxima: null, aviso: false },
    { id: 'aire', nombre: 'Aire acondicionado', marca: 'Daikin', detalle: 'instalado 2022', ubicacion: 'Salón', esp: 'climatizacion', proxima: '2027-05-12', aviso: false }
  ]
};

/* Opiniones de ejemplo (05): se generan siempre iguales para cada profesional,
   tantas como indica su ficha y con una media igual a su valoración */
const AUTORES = ['Carmen', 'José', 'Laura', 'Miguel', 'Pilar', 'Andrés', 'Lucía', 'Javier', 'Rosa', 'Antonio', 'Elena', 'Pedro', 'Isabel', 'Manuel', 'Sara', 'Vicente'];
const TEXTOS_OPINION = {
  5: ['Muy puntual y dejó todo limpio al terminar.', 'El precio final fue el del presupuesto, sin sorpresas.',
    'Explica las cosas con claridad y da buenos consejos.', 'Resolvió la avería a la primera. Repetiría.',
    'Muy amable y profesional. Totalmente recomendable.', 'Vino el mismo día que lo pedí.'],
  4: ['Buen trabajo, aunque tardó un poco en confirmar la cita.', 'Todo bien, solo que el presupuesto llegó algo tarde.',
    'Trabajo correcto y precio razonable.', 'Cumplió lo acordado. Le faltó avisar de que llegaba.'],
  3: ['Hizo bien el trabajo, pero llegó media hora tarde.', 'Correcto, aunque esperaba que fuera más rápido.']
};

/* Segundos que tarda el profesional simulado en responder */
const SEGUNDOS_RESPUESTA = 4;

const Datos = {
  normalizar(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); },
  profesional(id) {
    return PROFESIONALES.find(p => p.id === id) || Store.get().misProfesionales.find(p => p.id === id);
  },
  especialidad(id) { return ESPECIALIDADES.find(e => e.id === id); },
  servicio(id) { return SERVICIOS.find(s => s.id === id); },
  dia(id) { return DIAS.find(d => d.id === id); },
  contacto(id) { return CONTACTOS.find(c => c.id === id); },
  equipo(id) { return Store.get().equipos.find(e => e.id === id); },
  documento(id) { return Store.get().documentos.find(d => d.id === id); },
  /* Directorio de una especialidad. Con conRecomendados añade los que el usuario ha añadido (08) */
  delEsp(esp, conRecomendados = false) {
    const base = PROFESIONALES.filter(p => p.esp === esp && !p.recomendadoPor && !p.oficial);
    if (!conRecomendados) return base;
    const s = Store.get();
    const rec = PROFESIONALES.filter(p => p.esp === esp && p.recomendadoPor && s.favoritos.includes(p.id));
    return [...base, ...rec, ...s.misProfesionales.filter(p => p.esp === esp)];
  },
  libres(pro, dia) {
    if (pro.libres && pro.libres[dia]) return pro.libres[dia];
    /* Días más adelante: se repiten las horas libres de su semana tipo, con algún día completo */
    const d = Datos.dia(dia);
    if (!d || d.i <= 4 || pro.oficial || !pro.libres) return [];
    const claves = ['mie', 'jue', 'vie', 'sab'];
    const h = [...pro.id].reduce((a, c) => a + c.charCodeAt(0), 0);
    if ((d.i + h) % 5 === 0) return [];
    for (let k = 0; k < claves.length; k++) {
      const l = pro.libres[claves[(d.i + h + k) % claves.length]];
      if (l && l.length) return l;
    }
    return [];
  },
  /* Primer día elegible en una fecha o después («2027-01-15» o «2027-05») */
  diaDesde(fecha) {
    const f = fecha.length === 7 ? fecha + '-01' : fecha;
    return (DIAS.find(d => d.fecha >= f) || DIAS[DIAS.length - 1]).id;
  },
  /* Texto de la próxima revisión de un equipo: siempre «Próxima revisión: …» */
  textoRevision(e) {
    if (!e.proxima) return null;
    const [a, m, d] = e.proxima.split('-');
    return `Próxima revisión: ${d ? +d + ' ' : ''}${MESES[+m - 1]} ${a}`;
  },
  libreHoy(pro) { return Datos.libres(pro, 'hoy').length > 0; },
  /* Todas las opiniones de un profesional (tantas como pro.opiniones), de la más reciente a la más antigua */
  opiniones(pro) {
    const n = pro.opiniones || 0;
    if (!n || !pro.nota) return [];
    /* Reparto de estrellas con la misma media que la valoración */
    const total = Math.round(pro.nota * n);
    const base = Math.floor(total / n);
    const altas = total - base * n;
    const notas = Array.from({ length: n }, (_, i) => (i < altas ? base + 1 : base));
    const i4 = notas.indexOf(4), j4 = notas.lastIndexOf(4);
    if (i4 !== -1 && j4 > i4) { notas[i4] = 5; notas[j4] = 3; } /* algo de variedad sin cambiar la media */
    /* Semilla fija por profesional: siempre salen las mismas */
    let semilla = [...pro.id].reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const azar = () => (semilla = (semilla * 9301 + 49297) % 233280) / 233280;
    for (let i = notas.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [notas[i], notas[j]] = [notas[j], notas[i]];
    }
    /* La opinión destacada de la ficha va primera y con 5 estrellas */
    const k = notas.indexOf(5);
    if (pro.opinion && k > 0) [notas[0], notas[k]] = [notas[k], notas[0]];
    return notas.map((nota, i) => {
      if (i === 0 && pro.opinion) return { ...pro.opinion, nota, fecha: 'dic 2026' };
      let m = 11 - Math.floor(i / 3), anio = 2026;
      while (m < 0) { m += 12; anio--; }
      const textos = TEXTOS_OPINION[Math.min(5, Math.max(3, nota))];
      return {
        autor: AUTORES[Math.floor(azar() * AUTORES.length)],
        texto: textos[Math.floor(azar() * textos.length)],
        nota, fecha: `${MESES[m]} ${anio}`
      };
    });
  },
  /* Interpreta lo que se escribe en el buscador de Inicio */
  buscarEsp(texto) {
    const t = Datos.normalizar(texto);
    return ESPECIALIDADES.find(e =>
      e.claves.some(c => t.includes(Datos.normalizar(c))) || t.includes(Datos.normalizar(e.nombre)));
  },
  /* Servicio del catálogo que mejor encaja con lo que describe el usuario (06) */
  buscarServicio(texto) {
    const t = Datos.normalizar(texto);
    let mejor = null, puntos = 0;
    SERVICIOS.forEach(s => {
      const n = s.claves.filter(c => t.includes(Datos.normalizar(c))).length;
      if (n > puntos) { mejor = s; puntos = n; }
    });
    return mejor;
  },
  /* Desglose de un presupuesto con IVA del 21 %.
     conIva: los importes ya llevan IVA (tarifas del perfil); si no, el IVA se suma a la base */
  totales(pre) {
    const suma = pre.manoObra + pre.materiales + pre.desplazamiento + (pre.urgencia || 0);
    if (pre.conIva) {
      const base = Math.round((suma / 1.21) * 100) / 100;
      return { base, iva: Math.round((suma - base) * 100) / 100, total: suma };
    }
    const iva = Math.round(suma * 21) / 100;
    return { base: suma, iva, total: Math.round((suma + iva) * 100) / 100 };
  },
  /* «3 días» / «1 día» */
  dias(n) { return `${n} día${n === 1 ? '' : 's'}`; },
  /* Texto de una franja: «Miércoles 16 · 11:00–13:00» */
  textoCita(f) {
    const d = Datos.dia(f.dia);
    return `${d.id === 'hoy' ? 'Hoy' : d.largo} · ${f.hora}`;
  },
  /* Presupuesto que «envía» un profesional simulado.
     Obras grandes (pintura, reformas): por días. Reparaciones: unas 2 horas, con la fecha propuesta */
  presupuestoSimulado(proId, n, sol) {
    const p = Datos.profesional(proId);
    const grande = ['pintura', 'reformas'].includes(sol.esp);
    return {
      id: `pre-${proId}-${n}`, pro: proId,
      manoObra: (p.precioHora || 20) * (grande ? 8 : 2), materiales: grande ? 150 : 25, desplazamiento: p.desplazamiento || 15,
      plazo: grande ? 2 + (n % 3) : 1, garantia: n % 2 ? '6 meses' : '1 año', muebles: grande && n % 2 === 0,
      pago: 'Al finalizar el trabajo', recibido: 'hoy', estado: 'pendiente',
      propuesta: sol.franjas && sol.franjas.length ? sol.franjas[n % sol.franjas.length] : null
    };
  },
  /* «2024-05» o «2024-05-20» → «may 2024» */
  mesAnio(valor) {
    if (!valor) return '';
    const [a, m] = valor.split('-');
    return `${MESES[+m - 1]} ${a}`;
  },
  /* «2024-05-20» → «20/05/2024» */
  fechaCorta(valor) {
    if (!valor) return '';
    const [a, m, d] = valor.split('-');
    return d ? `${d}/${m}/${a}` : `${m}/${a}`;
  }
};

const Store = {
  clave: 'mihogar-v4',
  _s: null,
  get() {
    if (!this._s) {
      try { this._s = JSON.parse(localStorage.getItem(this.clave)); } catch (e) { this._s = null; }
      if (!this._s) this._s = JSON.parse(JSON.stringify(ESTADO_INICIAL));
    }
    return this._s;
  },
  guardar() {
    try { localStorage.setItem(this.clave, JSON.stringify(this._s)); } catch (e) { /* sin almacenamiento: sigue en memoria */ }
  },
  cambiar(fn) { fn(this.get()); this.guardar(); },
  reiniciar() {
    this._s = JSON.parse(JSON.stringify(ESTADO_INICIAL));
    this.guardar();
  },
  solicitud(id) { return this.get().solicitudes.find(s => s.id === id); },
  /* Simula la respuesta de los profesionales: devuelve las solicitudes que acaban de cambiar */
  avanzar() {
    const ahora = Date.now();
    const cambiadas = [];
    this.get().solicitudes.forEach(s => {
      if (s.estado === 'enviada' && s.respuestaEn && s.respuestaEn <= ahora) {
        if (s.pros.length > 1 || s.flujo === 'presupuesto') {
          /* Varios profesionales, o uno solo sin urgencia: llega presupuesto para aceptar (14–17) */
          s.estado = 'recibido';
          s.presupuestos = s.pros.map((id, i) => Datos.presupuestoSimulado(id, i, s));
          s.detalle = s.pros.length > 1 ? `${s.pros.length} presupuestos · comparar` : 'Presupuesto recibido · revisar';
        } else {
          /* Urgente con un profesional (E1): propone cita directamente con coste orientativo (12) */
          s.estado = 'propuesta';
          s.propuesta = s.franjas[0];
        }
        s.respuestaEn = null;
        cambiadas.push(s);
      }
    });
    if (cambiadas.length) this.guardar();
    return cambiadas;
  },
  /* Pasa una solicitud a finalizada y guarda su factura y garantía en Mi vivienda (RF20) */
  finalizar(id) {
    this.cambiar(s => {
      const sol = s.solicitudes.find(x => x.id === id);
      if (!sol || sol.estado === 'finalizado') return;
      const pro = Datos.profesional(sol.pros[0]);
      sol.estado = 'finalizado';
      sol.finalizadoEl = 'jueves 17';
      sol.detalle = 'Finalizado · pendiente de valorar';
      const docId = 'd-' + id;
      s.documentos.unshift({
        id: docId, tipo: 'Factura + garantía', titulo: `Factura + garantía · ${sol.titulo}`,
        fecha: 'Dic 2026', fechaLarga: '17/12/2026', pro: pro.nombre, importe: sol.coste || 0,
        garantiaHasta: '17/12/2027', orden: 20261217
      });
      s.historial.unshift({
        id: 'h-' + id, titulo: `${sol.titulo} · Reparación`, fecha: 'Dic 2026', importe: sol.coste || 0,
        pro: pro.nombre, estado: 'Finalizado', docs: [docId], orden: 20261217
      });
    });
  }
};
