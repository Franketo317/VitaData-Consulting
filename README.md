# VitaData Consulting

Mockup visual navegable para un sistema de **citas, triaje y trazabilidad
médica**, construido con React 19, Vite y Tailwind CSS 4.

El proyecto usa datos ficticios en memoria: **no realiza llamadas a una API ni a
MySQL**. Está pensado para validar diseño, componentes, estados, formularios y
reglas de negocio antes de conectar el backend real.

## Inicio rápido

```bash
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:5173`.

```bash
npm run build     # build de producción
npm run preview   # previsualizar el build
npm run lint      # oxlint
```

> En Windows con PowerShell puede ser necesario usar `cmd /c "npm run dev"` si
> la política de ejecución bloquea `npm.ps1`.

## Rutas

| Ruta | Pantalla |
| --- | --- |
| `#/dashboard` | Panel general |
| `#/citas` | Agenda y reservas |
| `#/triaje` | Signos vitales y cola priorizada |
| `#/consultas` | Cierre de atención y diagnósticos CIE-10 |
| `#/pacientes` | Padrón e historia clínica |
| `#/programacion` | Cupos por médico, turno y consultorio |
| `#/referencias` | Traslados entre establecimientos |
| `#/infracciones` | Penalizaciones y bloqueos |

## Documentación

La arquitectura, estructura de carpetas, contrato del mock API, reglas RN y la
guía para sustituir los datos simulados por un backend real están en
[`docs/ESTRUCTURA.md`](docs/ESTRUCTURA.md).

## Estado actual

- 8 pantallas completamente navegables.
- 15 entidades del esquema SQL representadas con datos ficticios.
- Reglas RN-01, RN-02, RN-03, RN-05 a RN-09 y RN-11 a RN-13, rangos CHECK y
  prioridad P1–P4.
- Flujos de reserva, triaje, alta de paciente, consulta y referencias.
- Diseño responsive con sidebar, drawer móvil, tablas, modales y toasts.
- Botón **Restablecer datos** para volver a la semilla de demostración.

La semilla se reinicia al recargar el navegador; no hay persistencia.
