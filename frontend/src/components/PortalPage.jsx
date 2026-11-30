import { useCallback, useEffect, useState } from 'react';
import {
  CalendarCheck2,
  Database,
  FileSearch,
  HeartPulse,
  LayoutDashboard,
  LockKeyhole,
  RefreshCw,
  UserRoundPlus,
} from 'lucide-react';
import Brand from './Brand';
import BookingModule from './modules/BookingModule';
import HistoryModule from './modules/HistoryModule';
import PatientsModule from './modules/PatientsModule';
import TriageModule from './modules/TriageModule';
import { Badge, Button, Card } from './ui';
import { api } from '../lib/api';
import { calcularPrioridad } from '../lib/prioridad';

const MODULES = [
  {
    id: 'citas',
    step: '01',
    nav: 'Citas',
    short: 'Cupos y reservas',
    title: 'Oferta y reserva de citas',
    description:
      'Consulta la disponibilidad de la red, reserva cupos y gestiona cancelaciones con las reglas del negocio.',
    icon: CalendarCheck2,
  },
  {
    id: 'triaje',
    step: '02',
    nav: 'Triaje',
    short: 'Prioridad y atención',
    title: 'Triaje dinámico y consulta',
    description:
      'Registra signos vitales, calcula la prioridad clínica y cierra la atención integral.',
    icon: HeartPulse,
  },
  {
    id: 'pacientes',
    step: '03',
    nav: 'Pacientes',
    short: 'Padrón y NUHC',
    title: 'Padrón de pacientes y NUHC',
    description:
      'Da de alta pacientes y genera su Número Único de Historia Clínica.',
    icon: UserRoundPlus,
  },
  {
    id: 'historial',
    step: '04',
    nav: 'Historial',
    short: 'Historial clínico',
    title: 'Trazabilidad clínica',
    description:
      'Consulta el historial unificado de un paciente a partir de su NUHC.',
    icon: FileSearch,
  },
];

function crearPaciente() {
  return {
    tipoDoc: 'DNI',
    numDoc: '',
    nombres: '',
    apellidos: '',
    fechaNac: '',
    sexo: 'F',
    tipoSeguro: 'SIS',
    telefono: '',
    direccion: '',
  };
}

function crearAtencion() {
  return {
    citaID: '',
    presionSistolica: 120,
    presionDiastolica: 80,
    frecCardiaca: 78,
    temperatura: 36.8,
    frecRespiratoria: 16,
    saturacionO2: 98,
    glucosa: 95,
    motivoConsulta: '',
    codigoCie: '',
    descDiagnostico: '',
    tipoDiagnostico: 'DEFINITIVO',
    receta: '',
    requiereReferencia: false,
    estabDestinoID: '',
    motivoReferencia: '',
  };
}

function ApiStatus({ online }) {
  const estado = online === null ? 'checking' : online ? 'online' : 'offline';

  const styles = {
    checking: 'border-line bg-canvas text-muted',
    online: 'border-brand-200 bg-brand-50 text-brand-800',
    offline: 'border-danger/25 bg-danger-soft text-danger',
  };

  const labels = {
    checking: 'Verificando API',
    online: 'API conectada',
    offline: 'API sin conexión',
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[0.65rem] font-semibold ${styles[estado]}`}
    >
      <span className="relative flex size-1.5">
        {estado === 'online' ? (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-500 opacity-60" />
        ) : null}
        <span
          className={`relative inline-flex size-1.5 rounded-full ${
            estado === 'online'
              ? 'bg-brand-500'
              : estado === 'offline'
                ? 'bg-danger'
                : 'bg-muted'
          }`}
        />
      </span>
      <span className="hidden sm:inline">{labels[estado]}</span>
    </span>
  );
}

export default function PortalPage({ initialTab = 'citas', notificar }) {
  const [tab, setTab] = useState(initialTab);
  const [apiOnline, setApiOnline] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(null);

  const [disponibilidad, setDisponibilidad] = useState([]);
  const [colaTriaje, setColaTriaje] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [historialBuscado, setHistorialBuscado] = useState('');
  const [buscando, setBuscando] = useState(false);

  const [reserva, setReserva] = useState({
    pacienteID: '',
    programacionID: '',
    canalReserva: 'WEB',
  });
  const [cancelacion, setCancelacion] = useState({
    citaID: '',
    nuevoEstado: 'CANCELADA',
  });
  const [paciente, setPaciente] = useState(crearPaciente);
  const [atencion, setAtencion] = useState(crearAtencion);
  const [nuhcBusqueda, setNuhcBusqueda] = useState('');

  const prioridad = calcularPrioridad(atencion);
  const moduloActivo = MODULES.find((modulo) => modulo.id === tab) ?? MODULES[0];

  const cargarDatos = useCallback(
    async ({ silencioso = false } = {}) => {
      if (!silencioso) setCargando(true);

      const [salud, disponibilidadRes, colaRes] = await Promise.all([
        api.health(),
        api.disponibilidad(),
        api.colaTriaje(),
      ]);

      setApiOnline(Boolean(salud.ok));

      if (disponibilidadRes.ok) {
        setDisponibilidad(
          Array.isArray(disponibilidadRes.data) ? disponibilidadRes.data : [],
        );
      }
      if (colaRes.ok) {
        setColaTriaje(Array.isArray(colaRes.data) ? colaRes.data : []);
      }

      if (!disponibilidadRes.ok || !colaRes.ok) {
        notificar(
          disponibilidadRes.error ??
            colaRes.error ??
            'No se pudieron cargar los datos del portal.',
          true,
        );
      }

      setCargando(false);
    },
    [notificar],
  );

  useEffect(() => {
    const timeout = window.setTimeout(() => cargarDatos(), 0);
    return () => window.clearTimeout(timeout);
  }, [cargarDatos]);

  const handleReservar = async (event) => {
    event.preventDefault();
    setEnviando('reserva');
    try {
      const json = await api.reservarCita(reserva);
      if (json.ok) {
        notificar(
          `Cita reservada con éxito. Código de cita: ${json.citaID ?? 'asignado'}.`,
        );
        setReserva((actual) => ({ ...actual, programacionID: '' }));
        cargarDatos({ silencioso: true });
      } else {
        notificar(json.error ?? 'No se pudo reservar la cita.', true);
      }
    } finally {
      setEnviando(null);
    }
  };

  const handleEstadoCita = async (event) => {
    event.preventDefault();
    setEnviando('estado');
    try {
      const json = await api.gestionarEstadoCita(cancelacion);
      if (json.ok) {
        notificar(json.message ?? 'Estado de la cita actualizado.');
      } else {
        notificar(
          json.error ?? 'No se pudo actualizar el estado de la cita.',
          true,
        );
      }
      cargarDatos({ silencioso: true });
    } finally {
      setEnviando(null);
    }
  };

  const handleRegistrarPaciente = async (event) => {
    event.preventDefault();
    setEnviando('paciente');
    try {
      const json = await api.registrarPaciente(paciente);
      if (json.ok) {
        notificar(`Paciente registrado. NUHC generado: ${json.nuhc}.`);
        setPaciente(crearPaciente());
      } else {
        notificar(json.error ?? 'No se pudo registrar al paciente.', true);
      }
    } finally {
      setEnviando(null);
    }
  };

  const handleAtencion = async (event) => {
    event.preventDefault();
    setEnviando('atencion');
    try {
      const json = await api.registrarAtencion({
        ...atencion,
        anamnesis: 'Evaluación ambulatoria registrada en sistema',
        planTratamiento: atencion.receta,
      });
      if (json.ok) {
        notificar(json.message ?? 'Triaje y atención registrados.');
        setAtencion(crearAtencion());
        cargarDatos({ silencioso: true });
      } else {
        notificar(json.error ?? 'No se pudo registrar la atención.', true);
      }
    } finally {
      setEnviando(null);
    }
  };

  const handleBuscarHistorial = async (event) => {
    event.preventDefault();
    const nuhc = nuhcBusqueda.trim().toUpperCase();

    if (!nuhc) {
      notificar('Ingresa un NUHC para consultar el historial.', true);
      return;
    }

    setNuhcBusqueda(nuhc);
    setBuscando(true);
    try {
      const json = await api.historial(nuhc);
      if (json.ok) {
        setHistorial(Array.isArray(json.data) ? json.data : []);
        setHistorialBuscado(nuhc);
      } else {
        notificar(json.error ?? 'No se pudo consultar el historial.', true);
      }
    } finally {
      setBuscando(false);
    }
  };

  const limpiarHistorial = () => {
    setHistorial([]);
    setHistorialBuscado('');
    setNuhcBusqueda('');
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-canvas">
      <header className="sticky top-0 z-[100] border-b border-line bg-white/90 backdrop-blur-xl">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Brand compact />
            <span className="hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
            <span className="hidden items-center gap-1.5 text-xs font-medium text-muted sm:flex">
              <LayoutDashboard className="size-3.5" aria-hidden="true" />
              Portal clínico
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ApiStatus online={apiOnline} />
          </div>
        </div>
      </header>

      <main className="container-page flex-1 py-6 lg:py-8">
        <div className="grid gap-6 lg:grid-cols-[17rem_1fr] xl:gap-8">
          <aside className="space-y-4">
            <nav
              className="flex gap-2 overflow-x-auto pb-1 lg:hidden"
              aria-label="Módulos del portal"
            >
              {MODULES.map((modulo) => {
                const Icon = modulo.icon;
                const activo = tab === modulo.id;
                return (
                  <button
                    key={modulo.id}
                    type="button"
                    onClick={() => setTab(modulo.id)}
                    aria-current={activo ? 'page' : undefined}
                    className={`flex shrink-0 items-center gap-2 rounded-card border px-3 py-2 text-xs font-semibold transition ${
                      activo
                        ? 'border-brand-700 bg-brand-700 text-white'
                        : 'border-line bg-white text-ink-soft hover:border-brand-200 hover:bg-brand-50'
                    }`}
                  >
                    <Icon className="size-3.5" aria-hidden="true" />
                    {modulo.nav}
                  </button>
                );
              })}
            </nav>

            <Card className="hidden p-2 lg:block">
              <p className="px-3 pb-2 pt-3 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-muted">
                Módulos
              </p>
              <nav className="space-y-1" aria-label="Módulos del portal">
                {MODULES.map((modulo) => {
                  const Icon = modulo.icon;
                  const activo = tab === modulo.id;
                  return (
                    <button
                      key={modulo.id}
                      type="button"
                      onClick={() => setTab(modulo.id)}
                      aria-current={activo ? 'page' : undefined}
                      className={`group flex w-full items-start gap-3 rounded-[10px] px-3 py-2.5 text-left transition ${
                        activo
                          ? 'bg-brand-50 text-brand-900'
                          : 'text-ink-soft hover:bg-canvas'
                      }`}
                    >
                      <span
                        className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-[9px] transition ${
                          activo
                            ? 'bg-brand-700 text-white'
                            : 'bg-canvas text-muted group-hover:text-brand-700'
                        }`}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 text-sm font-semibold">
                          {modulo.nav}
                          {activo ? (
                            <span className="size-1.5 rounded-full bg-brand-500" />
                          ) : null}
                        </span>
                        <span className="mt-0.5 block text-[0.65rem] leading-snug text-muted">
                          {modulo.step} · {modulo.short}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </nav>
            </Card>

            <Card className="hidden p-4 lg:block">
              <p className="flex items-center gap-2 text-xs font-semibold text-ink">
                <Database className="size-4 text-brand-600" aria-hidden="true" />
                Estado del sistema
              </p>
              <dl className="mt-3 space-y-2 text-[0.68rem]">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">API</dt>
                  <dd className="font-semibold text-ink-soft">
                    {apiOnline === null
                      ? 'Verificando'
                      : apiOnline
                        ? 'Conectada'
                        : 'Sin conexión'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Base de datos</dt>
                  <dd className="font-semibold text-ink-soft">PostgreSQL / Neon</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Acceso</dt>
                  <dd className="font-semibold text-ink-soft">Auditado</dd>
                </div>
              </dl>
              <Button
                variant="secondary"
                size="sm"
                className="mt-4 w-full"
                onClick={() => cargarDatos()}
              >
                <RefreshCw
                  className={`size-3.5 ${cargando ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                Actualizar datos
              </Button>
              <p className="mt-3 flex items-start gap-1.5 text-[0.62rem] leading-relaxed text-muted">
                <LockKeyhole className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
                Sesión de demostración del Grupo 05.
              </p>
            </Card>
          </aside>

          <div className="min-w-0">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Módulo {moduloActivo.step}</p>
                <h1 className="mt-2 text-2xl font-bold leading-[1.1] tracking-tight text-ink sm:text-[2.25rem]">
                  {moduloActivo.title}
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft">
                  {moduloActivo.description}
                </p>
              </div>
              <Badge variant="success" className="mb-1">
                <span className="size-1.5 rounded-full bg-brand-500" />
                {moduloActivo.nav}
              </Badge>
            </div>

            {tab === 'citas' ? (
              <BookingModule
                disponibilidad={disponibilidad}
                cargando={cargando}
                onRefresh={() => cargarDatos()}
                reserva={reserva}
                setReserva={setReserva}
                cancelacion={cancelacion}
                setCancelacion={setCancelacion}
                onReservar={handleReservar}
                onEstadoCita={handleEstadoCita}
                enviando={enviando}
              />
            ) : null}

            {tab === 'triaje' ? (
              <TriageModule
                colaTriaje={colaTriaje}
                cargando={cargando}
                onRefresh={() => cargarDatos()}
                atencion={atencion}
                setAtencion={setAtencion}
                onAtencion={handleAtencion}
                enviando={enviando}
                prioridad={prioridad}
              />
            ) : null}

            {tab === 'pacientes' ? (
              <PatientsModule
                paciente={paciente}
                setPaciente={setPaciente}
                onRegistrar={handleRegistrarPaciente}
                enviando={enviando}
              />
            ) : null}

            {tab === 'historial' ? (
              <HistoryModule
                nuhcBusqueda={nuhcBusqueda}
                setNuhcBusqueda={setNuhcBusqueda}
                onBuscar={handleBuscarHistorial}
                buscando={buscando}
                historial={historial}
                buscado={historialBuscado}
                onLimpiar={limpiarHistorial}
              />
            ) : null}
          </div>
        </div>
      </main>

      <footer className="border-t border-line bg-white/60 py-5">
        <div className="container-page flex flex-col gap-2 text-[0.68rem] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>HealthSync · Grupo 05 · Proyecto de Diseño de Base de Datos</p>
          <p className="flex items-center gap-1.5">
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            Acceso auditado · Ley N.º 29733
          </p>
        </div>
      </footer>
    </div>
  );
}
