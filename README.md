# VitaData-Consulting

Proyecto final del curso de Diseño de Base de Datos — **HealthSync**, una red integrada de salud para gestión de citas, triaje dinámico y trazabilidad clínica.

## Descripción

El proyecto incluye una landing pública y un portal clínico con cuatro módulos conectados por el Número Único de Historia Clínica (NUHC):

1. **Oferta y reserva de citas** — disponibilidad en red, reserva y cancelación con reglas de negocio.
2. **Triaje dinámico y consulta** — signos vitales, prioridad Manchester/ESI y atención integral.
3. **Padrón de pacientes y NUHC** — alta de pacientes y generación automática del identificador.
4. **Trazabilidad clínica** — historial unificado por NUHC con diagnósticos y referencias.

## Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS 4, Lucide Icons.
- **Backend:** Node.js, Express y PostgreSQL (Neon).


## Estructura del frontend

```text
frontend/src/
├── App.jsx                 # Landing ↔ portal y notificaciones
├── index.css               # Tokens y estilos base del sistema de diseño
├── lib/
│   ├── api.js              # Cliente de la API
│   └── prioridad.js        # Cálculo de prioridad clínica (RN-14)
└── components/
    ├── LandingPage.jsx     # Hero, servicios, pasos, testimonios, CTA y footer
    ├── PortalPage.jsx      # Shell del portal y estado de datos
    ├── ui.jsx              # Componentes base (botones, tarjetas, campos…)
    └── modules/            # Módulos del portal clínico
```
