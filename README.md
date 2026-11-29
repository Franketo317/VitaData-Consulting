# VitaData Consulting
Proyecto final del curso de Diseño de Base de Datos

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
Pagina navegable para la gestión de citas, triaje y
trazabilidad médica.

##Estructura del proyecto

```text
frontend/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx                 # Punto de entrada
    ├── App.jsx                  # Mapa de rutas → páginas
    ├── index.css                # Tailwind v4 + tema + utilidades visuales
    ├── components/
    │   ├── layout/
    │   │   └── AppShell.jsx     # Sidebar, topbar, drawer móvil, footer
    │   ├── ui/                  # Kit de UI reutilizable
    │   │   ├── Badge.jsx
    │   │   ├── Button.jsx
    │   │   ├── Card.jsx
    │   │   ├── ConfirmDialog.jsx
    │   │   ├── DataTable.jsx
    │   │   ├── Feedback.jsx     # PageHeader, StatCard, Progress, Tabs, EmptyState…
    │   │   ├── Field.jsx        # Field, Input, Select, Textarea, SearchInput
    │   │   ├── Modal.jsx
    │   │   └── Toast.jsx
    │   ├── BookingModal.jsx     # Reserva de cita + RN-06/07/08/09/13
    │   ├── NewPacienteModal.jsx # Alta de paciente + historia clínica
    │   ├── PacienteDetalle.jsx  # Ficha 360° del paciente
    │   ├── RegistrarAtencionModal.jsx # Cierre de consulta + CIE-10
    │   ├── StatusPills.jsx      # Estados, prioridades, seguros, bloqueos
    │   └── TriageForm.jsx       # Signos vitales + prioridad automática
    ├── data/
    │   ├── mockData.js          # Semilla de las 15 entidades SQL
    │   └── mockApi.js           # Endpoints simulados + reglas de negocio
    ├── lib/
    │   ├── format.js            # Fechas, horas, edad, porcentajes, plurales
    │   ├── triage.js            # Espejo de funcion_prioridad_triaje + CHECKs
    │   ├── useAsync.js          # loading / error / refetch
    │   ├── useDebounced.js
    │   └── useHashRoute.js
    ├── pages/
    │   ├── Dashboard.jsx
    │   ├── Citas.jsx
    │   ├── Triaje.jsx
    │   ├── Consultas.jsx
    │   ├── Pacientes.jsx
    │   ├── Programacion.jsx
    │   ├── Referencias.jsx
    │   └── Infracciones.jsx
    └── store/
        ├── context.js
        ├── AppProvider.jsx      # Catálogos, toasts, revisión global, reset
        └── useApp.js
```

---

## Estado actual

- 8 pantallas completamente navegables.
- 15 entidades del esquema SQL representadas con datos ficticios.
- Reglas RN-01, RN-02, RN-03, RN-05 a RN-09 y RN-11 a RN-13, rangos CHECK y
  prioridad P1–P4.
- Flujos de reserva, triaje, alta de paciente, consulta y referencias.
- Diseño responsive con sidebar, drawer móvil, tablas, modales y toasts.
- Botón **Restablecer datos** para volver a la semilla de demostración.

