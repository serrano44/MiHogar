# MiHogar · Entrega 3 (DCU, UPV 2026-27)

Interfaz web de MiHogar implementada a partir del boceto de la Entrega 2.
HTML + CSS + JavaScript puro con Bootstrap 5.3 e iconos de Bootstrap (incluidos en `vendor/`, funciona sin internet).

## Cómo abrirla
- Doble clic en `index.html`, o mejor con un servidor local:
  `python3 -m http.server 8000` y abrir http://localhost:8000
- Contraseña de demostración: `mihogar1` (ya viene escrita en el campo).
- **Reiniciar los datos entre participantes:** abrir `index.html#/reiniciar`.

## Estructura
- `index.html` · página única
- `css/estilos.css` · paleta y componentes del boceto (azul #1F6FB2, verde, naranja, rojo)
- `js/datos.js` · datos de ejemplo y estado simulado (se guarda en `localStorage`)
- `js/ui.js` · utilidades: avisos breves, diálogos de confirmación, formato de euros
- `js/app.js` · enrutado por hash, cabecera, barra inferior y simulación de respuestas
- `js/pantallas/*.js` · una función por pantalla del boceto

## Pantallas implementadas
Las 45 pantallas del boceto (01–33 con sus variantes b y c).
Página interna para moderar los tests: `index.html#/demo` (reiniciar, entrar como Marta, terminar la campana para el E3).

## Simulación
No hay servidor. Todo se guarda en el navegador (`localStorage`, clave `mihogar-v3`).
- Solicitud **urgente** a un profesional (E1): a los 4 s propone cita con coste orientativo (12).
- Solicitud **no urgente** a un profesional: a los 4 s envía su presupuesto con fecha propuesta; se acepta en 16 → 17 → 17b.
- Solicitud a **varios** profesionales (E2): a los 8 s llegan los presupuestos para compararlos (14, 15).
- Descargar y Compartir generan un PDF real en el propio navegador y abren el menú de compartir del móvil.
- Las fotos de los locales y de los trabajos anteriores son dibujos simulados, no fotos reales.
