# VitaData Consulting — Frontend de citas y triaje

Mockup visual completamente navegable para la gestión de citas, triaje y
trazabilidad médica. **No consume una API real ni una base de datos**: todos los
datos viven en memoria y se reinician al recargar la página.

El objetivo de esta capa es dejar cerrada la experiencia de usuario (diseño,
componentes, estados, formularios, validaciones y reglas de negocio visibles)
para que el backend pueda conectarse después cambiando únicamente la capa de
datos.

---

## 1. Stack

| Pieza | Versión / decisión |
| --- | --- |
| React | 19 |
| Vite | 8 |
| Tailwind CSS | 4 (`@tailwindcss/vite`) |
| Iconos | `lucide-react` |
| Routing | Hash router propio (`src/lib/useHashRoute.js`), sin dependencia externa |
| Datos | Mock API asíncrona en memoria (`src/data/mockApi.js`) |
| Tipografías | Plus Jakarta Sans + Inter |

Requisitos: Node.js 20+ y npm.

---

## 2. Puesta en marcha

```bash
cd frontend
npm install
npm run dev
```

La app queda disponible en `http://localhost:5173`.

```bash
npm run build     # build de producción en frontend/dist
npm run preview   # sirve el build
npm run lint      # oxlint
```

> En Windows con PowerShell puede ser necesario ejecutar los scripts con
> `cmd /c "npm run dev"` si la política de ejecución bloquea `npm.ps1`.

---

## 3. Estructura del proyecto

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

## 4. Arquitectura y flujo de datos

```text
Página / componente
      │  useAsync(...)
      ▼
src/data/mockApi.js  ──►  src/data/mockData.js (semilla en memoria)
      │                         │
      │                         └── structuredClone al iniciar / reset
      ▼
Promesa con latencia simulada
      │
      ▼
Estado local de la página + toasts + refresh global
```

### Piezas clave

- **`mockApi.js`** es el único punto de acceso a datos. Cada método simula un
  endpoint REST, aplica validaciones y muta una copia en memoria de la semilla.
  Para conectar el backend real solo se reemplaza este archivo (o sus métodos)
  por llamadas `fetch`/`axios`.
- **`mockData.js`** contiene las 15 tablas del esquema con los mismos nombres de
  columnas y tipos lógicos. Las fechas se generan relativas a hoy para que la
  demo no quede desactualizada.
- **`AppProvider`** carga catálogos una vez, expone `toast`, `refresh`,
  `resetDemo` y un contador `revision`. Las páginas incluyen `revision` en las
  dependencias de `useAsync`, de modo que una mutación refresca toda la app.
- **`useAsync`** estandariza `loading`, `error`, `data` y `refetch`.
- **`useHashRoute`** evita agregar un router: `#/dashboard`, `#/citas`, etc.
- **`triage.js`** replica la función SQL de prioridad y los rangos del `CHECK`;
  se usa tanto en el formulario (cálculo en vivo) como en la API mock.

### Persistencia

No hay persistencia. Al recargar el navegador se vuelve a la semilla. El botón
**Restablecer datos** del sidebar reemplaza la base en memoria por una copia
limpia de `seed` y recarga los catálogos.

---

## 5. Rutas y páginas

| Hash | Página | Contenido principal |
| --- | --- | --- |
| `#/dashboard` | Panel general | KPIs, cola P1–P4, próximas citas, alertas, ocupación por especialidad, distribución por estado |
| `#/citas` | Citas | Agenda por fecha, filtros por estado/especialidad/búsqueda, confirmar, cancelar con penalización, inasistencia |
| `#/triaje` | Triaje | Pendientes del día, formulario de signos vitales, prioridad calculada, cola ordenada |
| `#/consultas` | Consultas | Historial de atenciones, cierre de consulta con plan, receta y diagnósticos CIE-10 |
| `#/pacientes` | Pacientes | Padrón, filtros, ficha con historia, citas, consultas e infracciones |
| `#/programacion` | Programación | Cupos por médico/turno/consultorio, slots libres/ocupados, acceso a reserva |
| `#/referencias` | Referencias | Solicitudes entre establecimientos, aceptar, rechazar, completar |
| `#/infracciones` | Infracciones | Cancelaciones tardías, inasistencias, bloqueos activos y trazabilidad |

Rutas desconocidas caen en el dashboard.

---

## 6. Modelo de datos

### Entidades (15)

`red_prestacional`, `establecimiento_salud`, `consultorio`, `paciente`,
`historia_clinica`, `medico`, `especialidad`, `medico_especialidad`,
`programacion_medica`, `cita_medica`, `registro_infraccion`, `triaje`,
`consulta_medica`, `diagnostico`, `referencia_medica`.

### Vistas SQL representadas por joiners

- `vista_disponibilidad_cupos` → `joinProgramacion()`
- `vista_cola_triaje` → `getColaTriaje()`
- `vista_historial_paciente` → `getPacienteDetalle()`

### Procedimientos almacenados equivalentes

- `sp_registrar_paciente_nuhc` → `createPaciente()` (genera HC-AAAAMMDD-000NN)
- `sp_reservar_cita` → `createCita()`
- `sp_gestionar_cancelacion_inasistencia` → `updateCitaEstado()`

Los nombres de columnas usados por la UI son los del esquema (`snake_case`):
`id_cita`, `hora_cita`, `estado_cita`, `canal_origen`, `nivel_prioridad`,
`orden_cola`, `codigo_cie`, `estado_referencia`, etc.

---

## 7. Reglas de negocio implementadas

Las validaciones se aplican en dos niveles: formulario (feedback inmediato) y
mock API (simulación de la respuesta del backend). Los errores de API se
muestran con código y mensaje, por ejemplo `VALIDACIÓN RN-13`.

| Regla | Dónde se aplica | Comportamiento |
| --- | --- | --- |
| RN-01 | Alta de paciente | Documento único por tipo y número |
| RN-02 | Reserva | La programación debe existir |
| RN-03 | Reserva | La hora debe estar dentro del bloque del médico |
| RN-05 | Triaje | Una cita no puede tener dos triajes |
| RN-06 | Reserva | Una cita activa por especialidad y mes |
| RN-07 | Reserva | Sin solapamiento de horarios del mismo paciente |
| RN-08 | Reserva | El bloque exacto debe estar libre |
| RN-09 | Reserva | La programación debe tener cupos disponibles |
| RN-11 | Cancelación | Menos de 24 h genera infracción y bloqueo de 15 días |
| RN-12 | Inasistencia | Genera infracción y bloqueo de 15 días |
| RN-13 | Reserva | Paciente bloqueado solo puede reservar en ventanilla |
| CHECK | Triaje | Rangos de PAS, PAD, FC, T°, FR, SpO₂ y glucosa |

### Prioridad de triaje

`src/lib/triage.js` replica `funcion_prioridad_triaje`: se calcula el nivel de
cada signo y **el peor signo domina** la prioridad final.

- P1 Resucitación → atención inmediata
- P2 Emergencia → ≤ 10 min
- P3 Urgencia → ≤ 30 min
- P4 No urgente → ≤ 120 min

La cola ordena por `nivel_prioridad` y luego por `orden_cola`/hora de llegada.

---

## 8. Contrato del mock API

Todos los métodos devuelven promesas con una latencia simulada (200–560 ms).
Los errores de negocio lanzan `ApiError` con `code`, `message` y `field`
opcional.

| Método mock | Endpoint REST sugerido | Entrada | Salida |
| --- | --- | --- | --- |
| `getCatalogos()` | `GET /api/catalogos` | — | redes, establecimientos, consultorios, especialidades, médicos, pacientes, programaciones |
| `getCitas(filtros)` | `GET /api/citas` | `fecha`, `estado`, `id_especialidad`, `q` | citas con joins de paciente, médico, especialidad, consultorio y triaje |
| `getAgenda(fecha)` | `GET /api/agenda` | `fecha` | `programaciones`, `citas`, `resumen` de cupos |
| `createCita(payload)` | `POST /api/citas` | `id_paciente`, `id_programacion`, `hora_cita`, `canal_origen` | cita creada |
| `updateCitaEstado(id, estado)` | `PATCH /api/citas/:id/estado` | `estado_cita` | `{ cita, penalizacion }` |
| `getPacientes(filtros)` | `GET /api/pacientes` | `q`, `tipo_seguro`, `bloqueado` | pacientes con edad, NUHC, última cita |
| `getPacienteDetalle(id)` | `GET /api/pacientes/:id` | `id_paciente` | paciente, historia, citas, consultas, infracciones |
| `createPaciente(payload)` | `POST /api/pacientes` | datos personales + seguro | paciente con historia generada |
| `getProgramaciones(filtros)` | `GET /api/programaciones` | `fecha`, `id_especialidad` | programaciones con `slots[]` |
| `getPendientesTriaje(fecha)` | `GET /api/triaje/pendientes` | `fecha` | citas sin triaje |
| `getColaTriaje()` | `GET /api/triaje/cola` | — | cola priorizada |
| `createTriaje(payload)` | `POST /api/triaje` | `id_cita` + 6 signos obligatorios + glucosa opcional | `{ triaje, cita }` |
| `getCitasParaConsulta()` | `GET /api/consultas/pendientes` | — | citas en triaje sin consulta |
| `getConsultas(filtros)` | `GET /api/consultas` | `q` | consultas con diagnósticos y referencia |
| `createConsulta(payload)` | `POST /api/consultas` | `id_cita`, `plan_tratamiento`, `receta_medica`, `diagnosticos[]` | consulta creada; cita pasa a Atendida |
| `getReferencias(filtros)` | `GET /api/referencias` | `estado` | referencias con origen/destino, diagnósticos |
| `updateReferenciaEstado(id, estado)` | `PATCH /api/referencias/:id` | `estado_referencia` | referencia actualizada |
| `getInfracciones()` | `GET /api/infracciones` | — | infracciones con paciente y cita |
| `getDashboard()` | `GET /api/dashboard` | — | `kpis`, `por_estado`, `cola`, `proximas`, `ocupacion`, `alertas` |
| `resetDemo()` | `POST /api/demo/reset` (solo demo) | — | `{ ok: true }` |

### Forma de error sugerida

```json
{
  "code": "RN-13",
  "message": "El paciente cuenta con un bloqueo activo para reservas web o telefónicas.",
  "field": "id_paciente"
}
```

La UI ya interpreta esta forma: muestra el código, el mensaje y, cuando existe
`field`, marca el campo correspondiente.

---

## 9. Cómo conectar el backend real

1. Crear un cliente HTTP, por ejemplo `src/data/httpClient.js`, con `baseURL`
   desde `import.meta.env.VITE_API_URL`.
2. Reemplazar la implementación de `src/data/mockApi.js` por llamadas al
   cliente, conservando **las mismas firmas y formas de respuesta**. Las páginas
   no necesitan cambios.
3. Mantener `ApiError` (o mapear los errores del backend a esa clase) para que
   los formularios sigan mostrando `code`, `message` y `field`.
4. Si el backend pagina, agregar `page`/`pageSize` al contrato y adaptar
   `DataTable`; el mock actual devuelve arreglos completos.
5. Reemplazar `resetDemo()` por un endpoint de demo o eliminarlo del sidebar en
   producción.
6. Mover los cálculos de prioridad y validaciones al backend. El frontend puede
   conservarlos como validación temprana, pero la fuente de verdad debe ser SQL.
7. Añadir manejo de autenticación/roles cuando exista; el mock usa una
   administradora fija solo como referencia visual.

Ejemplo de sustitución:

```js
// src/data/mockApi.js (mock actual)
async getCitas(filtros) {
  await wait(280)
  return db.cita_medica.map(joinCita).filter(/* ... */)
}

// src/data/api.js (backend real)
async getCitas({ fecha, estado, id_especialidad, q } = {}) {
  const params = new URLSearchParams({ fecha, estado, id_especialidad, q })
  return http.get(`/citas?${params}`)
}
```

---

## 10. Guía de desarrollo paso a paso

1. **Base del proyecto**: Vite + React + Tailwind v4, fuentes, tokens de color y
   utilidades base en `index.css`.
2. **Semilla de datos**: trasladar las 15 tablas del esquema a `mockData.js` con
   fechas relativas a hoy y datos clínicamente coherentes.
3. **Capa de datos**: implementar `mockApi.js` con joins, latencia, errores y
   reglas RN. Esta capa debe ser la única que conozca la "base".
4. **Layout**: sidebar, topbar, drawer móvil, navegación por hash, footer y
   bloque de modo demostración.
5. **Kit UI**: botones, badges, cards, campos, modales, tablas, toasts, estados
   vacíos/carga/error y diálogo de confirmación.
6. **Páginas de lectura**: dashboard, citas, pacientes, programación,
   referencias e infracciones con filtros y estados.
7. **Flujos de escritura**: reserva, triaje, alta de paciente, cierre de consulta
   y gestión de referencias, con validaciones y toasts.
8. **Verificación**: build, lint, recorrido de todas las rutas y pruebas de las
   reglas RN (bloqueo, duplicidad, choque, cupo, cancelación tardía).
9. **Integración**: sustituir el mock por HTTP y validar contrato y errores.

---

## 11. Sistema visual

- **Marca**: teal (`brand-*`) sobre tinta oscura (`ink-*`) y fondos claros.
- **Prioridades**: P1 rose, P2 orange, P3 amber, P4 emerald.
- **Estados**: reservada sky, confirmada brand, en triaje amber, atendida
  emerald, cancelada slate, inasistencia rose.
- **Tipografía**: Plus Jakarta Sans para títulos, Inter para texto.
- **Componentes**: bordes suaves, sombras discretas, radios de 12–20 px,
  tablas con hover y foco visible para accesibilidad.

Los tokens y utilidades están en `frontend/src/index.css`. Los colores de
prioridad se centralizan en `src/lib/triage.js` y los de estado en
`src/components/StatusPills.jsx`.

---

## 12. Alcance y limitaciones

Incluido:

- Navegación completa y responsive.
- Datos ficticios realistas y consistentes.
- Todos los estados visuales (carga, vacío, error, éxito).
- Validaciones de formulario y simulación de reglas de negocio.
- Toasts, diálogos de confirmación y feedback de acciones.

Fuera de alcance (a cargo del backend):

- Autenticación, autorización y auditoría real.
- Persistencia, transacciones y concurrencia.
- Envío real de correos/SMS.
- Paginación y optimización de consultas.
- Procesamiento real de respuestas SQL y alertas externas.
