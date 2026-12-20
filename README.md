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
No hay servidor. Al enviar una solicitud a un único profesional, este «propone» la primera franja elegida a los 4 segundos (`SEGUNDOS_RESPUESTA` en `datos.js`).
