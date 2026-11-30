# VitaData-Consulting
Proyecto final del curso de Diseño de Base de Datos

## Ejecutar la aplicación

1. Configura `backend/.env` con la variable `DATABASE_URL` y la cadena de conexión de Neon. No compartas ni subas ese archivo al repositorio.
2. En `backend`, instala dependencias (`npm install`) e inicia la API (`npm run dev`).
3. En otra terminal, dentro de `frontend`, instala dependencias (`npm install`) e inicia Vite (`npm run dev`).

En desarrollo, Vite reenvía `/api` al backend en `http://localhost:3000`. Para otros entornos, configura `VITE_API_URL` con la URL base de la API, incluyendo `/api`.

La pestaña Administración Neon permite ver las tablas de la aplicación y crear los catálogos y horarios necesarios. Por decisión del proyecto, esas rutas no requieren login y muestran datos personales y clínicos: mantén el backend accesible solo desde el equipo o una red privada; no lo publiques abiertamente.
