# Agenda — iOS clean

Esta edición está construida como un único `index.html` autocontenido: CSS y JavaScript están embebidos. Así evitamos que la interfaz quede sin estilos por rutas relativas incorrectas o por subir solo algunos archivos.

## Publicar
1. Descomprimí el ZIP.
2. Subí `index.html`, `manifest.webmanifest`, `sw.js` y la carpeta `assets` a la raíz del repositorio GitHub.
3. GitHub → Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
4. Abrí la URL HTTPS desde Safari y elegí Compartir → Agregar a pantalla de inicio.

## Incluye
- Diseño inspirado en iOS, claro/oscuro y responsive.
- Crear, editar y eliminar turnos.
- Servicio, patente, cliente, celular, fecha, hora, valor y estado.
- Recordatorio y contacto por WhatsApp con mensaje editable.
- Llamada directa.
- Compartir fotos con la hoja nativa de iOS cuando el navegador lo permite; alternativa para adjuntarlas manualmente.
- Búsqueda, filtros, resumen y respaldo JSON.

## Datos
Los datos se guardan localmente en el navegador. No hay sincronización en la nube entre dispositivos.
