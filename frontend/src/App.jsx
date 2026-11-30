import { useState, useEffect } from 'react';
import {
  Activity, Calendar, UserPlus, FileText, AlertCircle,
  CheckCircle2, RefreshCw, ShieldAlert, Clock, Search, Database
} from 'lucide-react';
import AdminPanel from './AdminPanel.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/+$/, '');

async function apiRequest(path, options) {
  const response = await fetch(`${API_URL}${path}`, options);
  const data = await response.json();

  if (!response.ok || data.ok === false) {
    throw new Error(data.error || `Error de API (${response.status})`);
  }

  return data;
}

const PRIORIDAD_STYLES = {
  P1: 'bg-red-600 text-white border-red-700',
  P2: 'bg-orange-500 text-white border-orange-600',
  P3: 'bg-amber-400 text-slate-900 border-amber-500',
  P4: 'bg-emerald-600 text-white border-emerald-700',
};

export default function App() {
  const [tab, setTab] = useState('citas');
  const [apiOnline, setApiOnline] = useState(false);
  const [alerta, setAlerta] = useState(null);

  // Datos de tablas
  const [disponibilidad, setDisponibilidad] = useState([]);
  const [colaTriaje, setColaTriaje] = useState([]);
  const [historial, setHistorial] = useState([]);

  // Formularios
  const [reserva, setReserva] = useState({ pacienteID: '', programacionID: '', horaCita: '', canalReserva: 'Web' });
  const [cancelacion, setCancelacion] = useState({ citaID: '', nuevoEstado: 'CANCELADA' });
  const [paciente, setPaciente] = useState({
    tipoDoc: 'DNI', numDoc: '', nombres: '', apellidos: '',
    fechaNac: '', tipoSeguro: 'SIS', direccion: ''
  });
  const [atencion, setAtencion] = useState({
    citaID: '', presionSistolica: 120, presionDiastolica: 80, frecCardiaca: 78,
    temperatura: 36.8, frecRespiratoria: 16, saturacionO2: 98, glucosa: 95,
    motivoConsulta: '', codigoCie: '', descDiagnostico: '', tipoDiagnostico: 'DEFINITIVO',
    receta: '', requiereReferencia: false, estabDestinoID: '', motivoReferencia: ''
  });
  const [nuhcBusqueda, setNuhcBusqueda] = useState('');

  const notificar = (mensaje, esError = false) => {
    setAlerta({ mensaje, esError });
    setTimeout(() => setAlerta(null), 7000);
  };

  // Cálculo en tiempo real de Prioridad Clínica (Regla RN-14)
  const calcularPrioridadEstimada = () => {
    const { frecCardiaca: fc, presionSistolica: pas, temperatura: temp, saturacionO2: spo2, glucosa: glu } = atencion;
    if (fc < 40 || fc > 130 || pas < 80 || pas > 200 || temp > 40 || temp < 35 || spo2 < 90 || glu < 50 || glu > 400) return 'P1';
    if ((fc >= 40 && fc <= 49) || (fc >= 111 && fc <= 130) || (pas >= 80 && pas <= 89) || (pas >= 171 && pas <= 200) || (spo2 >= 90 && spo2 <= 92)) return 'P2';
    if ((fc >= 50 && fc <= 59) || (fc >= 101 && fc <= 110) || (pas >= 90 && pas <= 99) || (pas >= 140 && pas <= 170) || (spo2 >= 93 && spo2 <= 94)) return 'P3';
    return 'P4';
  };

  const cargarDatos = async () => {
    try {
      const [health, disp, cola] = await Promise.all([
        apiRequest('/health'),
        apiRequest('/disponibilidad'),
        apiRequest('/cola-triaje'),
      ]);
      setApiOnline(health.ok);
      setDisponibilidad(disp.data);
      setColaTriaje(cola.data);
    } catch (error) {
      setApiOnline(false);
      notificar(`No se pudieron cargar los datos: ${error.message}`, true);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // Handlers de envío
  const handleReservar = async (e) => {
    e.preventDefault();
    try {
      const json = await apiRequest('/citas/reservar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reserva),
      });
      notificar(`Cita reservada exitosamente (ID Cita: ${json.citaID})`);
      setReserva({ ...reserva, programacionID: '', horaCita: '' });
      cargarDatos();
    } catch (error) {
      notificar(`No se pudo reservar la cita: ${error.message}`, true);
    }
  };

  const handleEstadoCita = async (e) => {
    e.preventDefault();
    try {
      const json = await apiRequest('/citas/estado', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cancelacion),
      });
      notificar(json.message);
      cargarDatos();
    } catch (error) {
      notificar(`No se pudo actualizar la cita: ${error.message}`, true);
    }
  };

  const handleRegistrarPaciente = async (e) => {
    e.preventDefault();
    try {
      const json = await apiRequest('/pacientes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paciente),
      });
      notificar(`Paciente registrado. ID para reservar: ${json.pacienteID}. NUHC: ${json.nuhc}`);
      setReserva(current => ({ ...current, pacienteID: String(json.pacienteID) }));
      setPaciente({
        tipoDoc: 'DNI', numDoc: '', nombres: '', apellidos: '',
        fechaNac: '', tipoSeguro: 'SIS', direccion: ''
      });
    } catch (error) {
      notificar(`No se pudo registrar el paciente: ${error.message}`, true);
    }
  };

  const handleAtencionIntegral = async (e) => {
    e.preventDefault();
    try {
      const json = await apiRequest('/atencion-integral', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...atencion,
          anamnesis: 'Evaluación ambulatoria registrada en sistema',
          planTratamiento: atencion.receta
        }),
      });
      notificar(json.message);
      cargarDatos();
    } catch (error) {
      notificar(`No se pudo guardar la atención: ${error.message}`, true);
    }
  };

  const handleBuscarHistorial = async (e) => {
    e.preventDefault();
    if (!nuhcBusqueda.trim()) return;
    try {
      const json = await apiRequest(`/historial/${encodeURIComponent(nuhcBusqueda.trim())}`);
      setHistorial(json.data);
    } catch (error) {
      notificar(`No se pudo consultar el historial: ${error.message}`, true);
    }
  };

  const prioActual = calcularPrioridadEstimada();
  const programacionesDisponibles = disponibilidad.filter(item => Number(item.cuposdisponibles) > 0);
  const programacionSeleccionada = disponibilidad.find(
    item => String(item.programacionid) === reserva.programacionID
  );

  return (
    <div className="app-shell min-h-screen bg-slate-100 text-slate-800">
      <header className="app-header">
        <div className="app-header-inner">
          <a className="brand" href="#inicio" aria-label="VitaData, inicio">
            <span className="brand-mark"><Activity aria-hidden="true" /></span>
            <div>
              <h1>VitaData</h1>
              <p>RED INTEGRADA DE SALUD</p>
            </div>
          </a>
          <span className={`connection-status ${apiOnline ? 'is-online' : 'is-offline'}`}>
            <span className={`status-dot ${apiOnline ? 'is-online' : 'is-offline'}`} />
            {apiOnline ? 'NEON · CONECTADO' : 'BACKEND · DESCONECTADO'}
          </span>
        </div>
      </header>

      <main id="inicio" className="app-main">
        {/* Resumen de actividad */}
        {/*
        <section className="overview-stats" aria-label="Resumen de actividad">
          <div className="overview-stat">
            <strong>{String(programacionesDisponibles.length).padStart(2, '0')}</strong>
            <span>HORARIOS<br />DISPONIBLES</span>
          </div>
          <div className="overview-stat">
            <strong>{String(colaTriaje.length).padStart(2, '0')}</strong>
            <span>PACIENTES EN<br />TRIAJE</span>
          </div>
          <div className="overview-stat">
            <strong className="stat-connection">{apiOnline ? 'ON' : '—'}</strong>
            <span>ESTADO DE<br />LA RED</span>
          </div>
        </section> */}

        {/* Alerta Global */}
        {alerta && (
          <div className={`mb-5 p-4 rounded-xl border flex items-start gap-3 shadow-sm ${
            alerta.esError ? 'bg-red-50 border-red-300 text-red-800' : 'bg-emerald-50 border-emerald-300 text-emerald-800'
          }`}>
            {alerta.esError ? <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-red-600" /> : <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />}
            <div className="text-sm font-medium">{alerta.mensaje}</div>
          </div>
        )}

        {/* Navegación por Módulos */}
        <nav id="modulos" aria-label="Módulos de la plataforma" className="module-nav flex flex-wrap gap-2 bg-white p-2 rounded-xl shadow-sm border border-slate-200 mb-6">
          {[
            { id: 'citas', label: '1. Oferta y Reserva de Citas', icon: Calendar },
            { id: 'triaje', label: '2. Triaje Dinámico y Consulta', icon: Activity },
            { id: 'pacientes', label: '3. Padrón y NUHC', icon: UserPlus },
            { id: 'historial', label: '4. Trazabilidad Clínica', icon: FileText },
            { id: 'admin', label: '5. Administración Neon', icon: Database },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-current={tab === id ? 'page' : undefined}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition ${
                tab === id ? 'bg-blue-700 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>

        {/* MÓDULO 1: OFERTA Y RESERVA DE CITAS */}
        {tab === 'citas' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600" /> Reservar Cupo (RN-06 / RN-07)
                </h2>
                <form onSubmit={handleReservar} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">ID Paciente</label>
                    <input type="number" required placeholder="Ej: 1" value={reserva.pacienteID}
                      onChange={e => setReserva({ ...reserva, pacienteID: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Programación disponible</label>
                    <select required value={reserva.programacionID}
                      onChange={e => setReserva({ ...reserva, programacionID: e.target.value, horaCita: '' })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                      <option value="">Selecciona un horario con cupos</option>
                      {programacionesDisponibles.map(item => (
                        <option key={item.programacionid} value={item.programacionid}>
                          ID {item.programacionid} · {item.nombreespecialidad} · {item.fechaprogramacion} · {item.horainicio}
                        </option>
                      ))}
                    </select>
                    {apiOnline && programacionesDisponibles.length === 0 && (
                      <p className="mt-1 text-xs text-amber-700">
                        Neon no tiene programaciones médicas con cupos. Deben registrarse horarios antes de reservar.
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Hora de la cita</label>
                    <input
                      type="time"
                      required
                      min={programacionSeleccionada?.horainicio}
                      max={programacionSeleccionada?.horafin}
                      step={Number(programacionSeleccionada?.duracionbloquemin || 1) * 60}
                      value={reserva.horaCita}
                      onChange={e => setReserva({ ...reserva, horaCita: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                    <p className="mt-1 text-xs text-slate-500">
                      {programacionSeleccionada
                        ? `Turno ${programacionSeleccionada.horainicio}–${programacionSeleccionada.horafin}; bloque de ${programacionSeleccionada.duracionbloquemin} min.`
                        : 'Selecciona primero una programación disponible.'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Canal de Reserva</label>
                    <select value={reserva.canalReserva} onChange={e => setReserva({ ...reserva, canalReserva: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
                      <option value="Web">Portal Web</option>
                      <option value="Call Center">Call Center</option>
                      <option value="Ventanilla">Ventanilla Presencial</option>
                    </select>
                  </div>
                  <button type="submit" disabled={programacionesDisponibles.length === 0}
                    className="w-full bg-blue-700 hover:bg-blue-800 disabled:bg-slate-400 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg text-sm transition">
                    Confirmar Reserva
                  </button>
                </form>
              </div>

              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-red-700 text-sm mb-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> Cancelación / Inasistencia (RN-11)
                </h3>
                <form onSubmit={handleEstadoCita} className="space-y-3">
                  <div className="flex gap-2">
                    <input type="number" required placeholder="ID Cita" value={cancelacion.citaID}
                      onChange={e => setCancelacion({ ...cancelacion, citaID: e.target.value })}
                      className="w-1/2 px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                    <select value={cancelacion.nuevoEstado} onChange={e => setCancelacion({ ...cancelacion, nuevoEstado: e.target.value })}
                      className="w-1/2 px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
                      <option value="CANCELADA">Cancelar</option>
                      <option value="NO_ASISTIO">Inasistencia</option>
                    </select>
                  </div>
                  <button type="submit" className="w-full border border-red-600 text-red-700 hover:bg-red-50 font-semibold py-2 rounded-lg text-xs transition">
                    Ejecutar y Evaluar Sanción
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-8 bg-white p-5 rounded-xl shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-slate-800">Disponibilidad de Cupos en Red</h2>
                <button onClick={cargarDatos} className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200">
                  <RefreshCw className="w-3.5 h-3.5" /> Actualizar
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b">
                    <tr>
                      <th className="py-3 px-3">ID Prog.</th>
                      <th className="py-3 px-3">Establecimiento</th>
                      <th className="py-3 px-3">Especialidad</th>
                      <th className="py-3 px-3">Médico</th>
                      <th className="py-3 px-3">Fecha / Hora</th>
                      <th className="py-3 px-3">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {disponibilidad.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-bold text-blue-700">{item.programacionid}</td>
                        <td className="py-2.5 px-3">{item.nombreestablecimiento || '-'}</td>
                        <td className="py-2.5 px-3 font-medium">{item.nombreespecialidad || '-'}</td>
                        <td className="py-2.5 px-3">{item.medico || '-'}</td>
                        <td className="py-2.5 px-3 text-slate-500">{item.fechaprogramacion || ''} {item.horainicio || ''}</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                            {item.cuposdisponibles} cupos
                          </span>
                        </td>
                      </tr>
                    ))}
                    {disponibilidad.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-slate-500">
                          No hay programaciones cargadas en Neon.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* MÓDULO 2: TRIAJE DINÁMICO Y CONSULTA */}
        {tab === 'triaje' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white p-5 rounded-xl shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-slate-800 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-600" /> Cola Repriorizada (Manchester / ESI)
                </h2>
                <button onClick={cargarDatos} className="text-xs font-semibold text-blue-700 hover:underline">Refrescar</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b">
                    <tr>
                      <th className="py-2.5 px-3">Prioridad</th>
                      <th className="py-2.5 px-3">Cita</th>
                      <th className="py-2.5 px-3">Paciente</th>
                      <th className="py-2.5 px-3">Especialidad</th>
                      <th className="py-2.5 px-3">Hora</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {colaTriaje.map((c, idx) => {
                      const prio = c.prioridad || 'P4';
                      return (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3">
                            <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold border ${PRIORIDAD_STYLES[prio] || PRIORIDAD_STYLES.P4}`}>
                              {prio}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-semibold">{c.citaID || c.id_cita}</td>
                          <td className="py-2.5 px-3">{c.paciente || '-'}</td>
                          <td className="py-2.5 px-3">{c.especialidad || '-'}</td>
                          <td className="py-2.5 px-3 text-slate-500">{c.horaCita || '-'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-6 bg-white p-5 rounded-xl shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-slate-800">Registro de Triaje y Atención</h2>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${PRIORIDAD_STYLES[prioActual]}`}>
                  Prioridad Calculada: {prioActual}
                </span>
              </div>
              <form onSubmit={handleAtencionIntegral} className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">ID Cita</label>
                    <input type="number" required value={atencion.citaID} onChange={e => setAtencion({ ...atencion, citaID: e.target.value })}
                      className="w-full px-2.5 py-1.5 border rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">PA Sistólica</label>
                    <input type="number" required value={atencion.presionSistolica} onChange={e => setAtencion({ ...atencion, presionSistolica: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 border rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">PA Diastólica</label>
                    <input type="number" required value={atencion.presionDiastolica} onChange={e => setAtencion({ ...atencion, presionDiastolica: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 border rounded-lg text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">FC (lpm)</label>
                    <input type="number" required value={atencion.frecCardiaca} onChange={e => setAtencion({ ...atencion, frecCardiaca: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 border rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">Temp (°C)</label>
                    <input type="number" step="0.1" required value={atencion.temperatura} onChange={e => setAtencion({ ...atencion, temperatura: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 border rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">SpO2 (%)</label>
                    <input type="number" required value={atencion.saturacionO2} onChange={e => setAtencion({ ...atencion, saturacionO2: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 border rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">Glucosa</label>
                    <input type="number" required value={atencion.glucosa} onChange={e => setAtencion({ ...atencion, glucosa: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 border rounded-lg text-sm" />
                  </div>
                </div>

                <input type="text" required placeholder="Motivo de consulta" value={atencion.motivoConsulta}
                  onChange={e => setAtencion({ ...atencion, motivoConsulta: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />

                <div className="grid grid-cols-3 gap-2">
                  <input type="text" required placeholder="CIE-10 (Ej: I10)" value={atencion.codigoCie}
                    onChange={e => setAtencion({ ...atencion, codigoCie: e.target.value })}
                    className="px-3 py-2 border rounded-lg text-sm" />
                  <input type="text" required placeholder="Descripción del diagnóstico" value={atencion.descDiagnostico}
                    onChange={e => setAtencion({ ...atencion, descDiagnostico: e.target.value })}
                    className="col-span-2 px-3 py-2 border rounded-lg text-sm" />
                </div>

                <input type="text" required placeholder="Plan de tratamiento y receta electrónica" value={atencion.receta}
                  onChange={e => setAtencion({ ...atencion, receta: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 pt-1">
                  <input type="checkbox" checked={atencion.requiereReferencia}
                    onChange={e => setAtencion({ ...atencion, requiereReferencia: e.target.checked })}
                    className="rounded text-blue-600" />
                  Generar Solicitud de Referencia a Mayor Nivel Resolutivo
                </label>

                {atencion.requiereReferencia && (
                  <div className="grid grid-cols-3 gap-2 bg-blue-50 p-3 rounded-lg border border-blue-200">
                    <input type="number" placeholder="ID Estab. Destino" value={atencion.estabDestinoID}
                      onChange={e => setAtencion({ ...atencion, estabDestinoID: e.target.value })}
                      className="px-2.5 py-1.5 border rounded bg-white text-sm" />
                    <input type="text" placeholder="Motivo clínico de referencia" value={atencion.motivoReferencia}
                      onChange={e => setAtencion({ ...atencion, motivoReferencia: e.target.value })}
                      className="col-span-2 px-2.5 py-1.5 border rounded bg-white text-sm" />
                  </div>
                )}

                <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg text-sm transition">
                  Guardar Triaje y Finalizar Atención
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MÓDULO 3: PADRÓN Y NUHC */}
        {tab === 'pacientes' && (
          <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-blue-600" /> Alta de Paciente y Generación de NUHC (RN-01 / RN-02)
            </h2>
            <form onSubmit={handleRegistrarPaciente} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tipo Documento</label>
                <select value={paciente.tipoDoc} onChange={e => setPaciente({ ...paciente, tipoDoc: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
                  <option value="DNI">DNI (8 dígitos)</option>
                  <option value="CE">Carnet de extranjería (8-12 caracteres alfanuméricos)</option>
                  <option value="Pasaporte">Pasaporte (6-15 caracteres alfanuméricos)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Número de Documento</label>
                <input
                  type="text"
                  required
                  minLength={paciente.tipoDoc === 'DNI' ? 8 : paciente.tipoDoc === 'CE' ? 8 : 6}
                  maxLength={paciente.tipoDoc === 'DNI' ? 8 : paciente.tipoDoc === 'CE' ? 12 : 15}
                  pattern={paciente.tipoDoc === 'DNI' ? '[0-9]{8}' : paciente.tipoDoc === 'CE' ? '[A-Za-z0-9]{8,12}' : '[A-Za-z0-9]{6,15}'}
                  value={paciente.numDoc}
                  onChange={e => setPaciente({ ...paciente, numDoc: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nombres</label>
                <input type="text" required value={paciente.nombres}
                  onChange={e => setPaciente({ ...paciente, nombres: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Apellidos</label>
                <input type="text" required value={paciente.apellidos}
                  onChange={e => setPaciente({ ...paciente, apellidos: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Fecha de Nacimiento</label>
                <input type="date" required value={paciente.fechaNac}
                  onChange={e => setPaciente({ ...paciente, fechaNac: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Seguro</label>
                <select value={paciente.tipoSeguro} onChange={e => setPaciente({ ...paciente, tipoSeguro: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
                  <option value="SIS">SIS</option>
                  <option value="EsSalud">EsSalud</option>
                  <option value="PARTICULAR">Particular</option>
                  <option value="Privado">Privado</option>
                  <option value="Ninguno">Ninguno</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Dirección</label>
                <input type="text" required value={paciente.direccion} onChange={e => setPaciente({ ...paciente, direccion: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div className="md:col-span-2 pt-2">
                <button type="submit" className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-lg text-sm transition">
                  Registrar Paciente y Asignar NUHC
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MÓDULO 4: TRAZABILIDAD CLÍNICA */}
        {tab === 'historial' && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="font-bold text-slate-800 mb-4">Trazabilidad Clínica Unificada por NUHC</h2>
            <form onSubmit={handleBuscarHistorial} className="flex gap-2 max-w-md mb-5">
              <input type="text" placeholder="Ej: HC-2026-000001" value={nuhcBusqueda}
                onChange={e => setNuhcBusqueda(e.target.value)}
                className="flex-1 px-3 py-2 border rounded-lg text-sm" />
              <button type="submit" className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5">
                <Search className="w-4 h-4" /> Buscar
              </button>
            </form>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border">
                <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b">
                  <tr>
                    <th className="py-2.5 px-3">Fecha</th>
                    <th className="py-2.5 px-3">Establecimiento</th>
                    <th className="py-2.5 px-3">Especialidad</th>
                    <th className="py-2.5 px-3">Prioridad</th>
                    <th className="py-2.5 px-3">Diagnóstico CIE</th>
                    <th className="py-2.5 px-3">Tratamiento / Referencia</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {historial.length > 0 ? historial.map((h, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-3">{h.fechaAtencion || '-'}</td>
                      <td className="py-2.5 px-3">{h.establecimiento || '-'}</td>
                      <td className="py-2.5 px-3">{h.especialidad || '-'}</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${PRIORIDAD_STYLES[h.prioridad] || PRIORIDAD_STYLES.P4}`}>
                          {h.prioridad || '-'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">{h.codigoCie} — {h.diagnostico}</td>
                      <td className="py-2.5 px-3">{h.planTratamiento || '-'}</td>
                    </tr>
                  )) : (
                    <tr><td colSpan={6} className="py-6 text-center text-slate-400">Ingresa un código NUHC para consultar su historial</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'admin' && (
          <AdminPanel request={apiRequest} onScheduleCreated={cargarDatos} />
        )}
      </main>
    </div>
  );
}