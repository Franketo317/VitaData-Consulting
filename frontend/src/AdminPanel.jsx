import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Database, Plus, RefreshCw } from 'lucide-react';

const FORMULARIOS = {
  'red-salud': {
    titulo: 'Red de salud',
    campos: [
      { nombre: 'nombreRed', etiqueta: 'Nombre de la red' },
      { nombre: 'region', etiqueta: 'Región' },
    ],
  },
  establecimiento: {
    titulo: 'Establecimiento de salud',
    campos: [
      { nombre: 'redSaludID', etiqueta: 'Red de salud', tipo: 'select', fuente: 'redes' },
      { nombre: 'codigoRenaes', etiqueta: 'Código RENAES' },
      { nombre: 'nombreEstablecimiento', etiqueta: 'Nombre del establecimiento' },
      {
        nombre: 'nivelAtencion',
        etiqueta: 'Nivel de atención',
        tipo: 'select',
        opciones: ['I-1', 'I-2', 'I-3', 'I-4', 'II-1', 'II-2', 'III-1', 'III-2']
          .map(value => ({ value, label: value })),
      },
      { nombre: 'direccion', etiqueta: 'Dirección' },
    ],
  },
  consultorio: {
    titulo: 'Consultorio',
    campos: [
      { nombre: 'establecimientoID', etiqueta: 'Establecimiento', tipo: 'select', fuente: 'establecimientos' },
      { nombre: 'numeroConsultorio', etiqueta: 'Número de consultorio' },
      { nombre: 'pisoSector', etiqueta: 'Piso o sector' },
    ],
  },
  especialidad: {
    titulo: 'Especialidad',
    campos: [{ nombre: 'nombreEspecialidad', etiqueta: 'Nombre de la especialidad' }],
  },
  medico: {
    titulo: 'Médico',
    campos: [
      { nombre: 'colegiaturaCMP', etiqueta: 'Número CMP' },
      { nombre: 'nombres', etiqueta: 'Nombres' },
      { nombre: 'apellidos', etiqueta: 'Apellidos' },
    ],
  },
  'medico-especialidad': {
    titulo: 'Asociar médico y especialidad',
    campos: [
      { nombre: 'medicoID', etiqueta: 'Médico', tipo: 'select', fuente: 'medicos' },
      { nombre: 'especialidadID', etiqueta: 'Especialidad', tipo: 'select', fuente: 'especialidades' },
      { nombre: 'registroRNE', etiqueta: 'Registro RNE (opcional)', requerido: false },
    ],
  },
  programacion: {
    titulo: 'Programación médica',
    campos: [
      { nombre: 'asociacion', etiqueta: 'Médico y especialidad', tipo: 'select', fuente: 'medicoEspecialidades' },
      { nombre: 'consultorioID', etiqueta: 'Consultorio', tipo: 'select', fuente: 'consultorios' },
      { nombre: 'fechaProgramacion', etiqueta: 'Fecha', tipo: 'date' },
      {
        nombre: 'turno',
        etiqueta: 'Turno',
        tipo: 'select',
        opciones: ['Mañana', 'Tarde'].map(value => ({ value, label: value })),
      },
      { nombre: 'horaInicio', etiqueta: 'Hora de inicio', tipo: 'time' },
      { nombre: 'horaFin', etiqueta: 'Hora de fin', tipo: 'time' },
      {
        nombre: 'duracionBloqueMin',
        etiqueta: 'Duración del bloque',
        tipo: 'select',
        opciones: ['15', '20'].map(value => ({ value, label: `${value} minutos` })),
      },
    ],
  },
};

const ETIQUETAS_COLUMNAS = {
  apellidos: 'Apellidos',
  codigonuhc: 'Código NUHC',
  codigorenaes: 'Código RENAES',
  colegiaturacmp: 'CMP',
  consultaid: 'ID consulta',
  consultorioid: 'ID consultorio',
  diagnosticoid: 'ID diagnóstico',
  duracionbloquemin: 'Duración del bloque (min)',
  establecimientoid: 'ID establecimiento',
  especialidadid: 'ID especialidad',
  fechaprogramacion: 'Fecha programada',
  horafin: 'Hora fin',
  horainicio: 'Hora inicio',
  medicoid: 'ID médico',
  nombreestablecimiento: 'Establecimiento',
  nombreespecialidad: 'Especialidad',
  nombrered: 'Red de salud',
  numeroconsultorio: 'Consultorio',
  pacienteid: 'ID paciente',
  programacionid: 'ID programación',
  redsaludid: 'ID red',
  tipodocumento: 'Tipo de documento',
  numerodocumento: 'Número de documento',
};

function opcionesCampo(campo, catalogos) {
  if (campo.opciones) return campo.opciones;
  const opciones = catalogos[campo.fuente] || [];

  if (campo.fuente === 'redes') {
    return opciones.map(item => ({
      value: item.redsaludid,
      label: `${item.nombrered} — ${item.region}`,
    }));
  }
  if (campo.fuente === 'establecimientos') {
    return opciones.map(item => ({
      value: item.establecimientoid,
      label: `${item.nombreestablecimiento} (ID ${item.establecimientoid})`,
    }));
  }
  if (campo.fuente === 'consultorios') {
    const establecimientos = new Map(
      catalogos.establecimientos.map(item => [item.establecimientoid, item.nombreestablecimiento])
    );
    return opciones.map(item => ({
      value: item.consultorioid,
      label: `${item.numeroconsultorio} — ${establecimientos.get(item.establecimientoid) || 'Establecimiento'}`,
    }));
  }
  if (campo.fuente === 'medicos') {
    return opciones.map(item => ({
      value: item.medicoid,
      label: `${item.nombres} ${item.apellidos} (ID ${item.medicoid})`,
    }));
  }
  if (campo.fuente === 'especialidades') {
    return opciones.map(item => ({
      value: item.especialidadid,
      label: item.nombreespecialidad,
    }));
  }
  if (campo.fuente === 'medicoEspecialidades') {
    return opciones.map(item => ({
      value: `${item.medicoid}|${item.especialidadid}`,
      label: `${item.nombres} ${item.apellidos} — ${item.nombreespecialidad}`,
    }));
  }
  return [];
}

function formularioVacio(recurso) {
  return Object.fromEntries(FORMULARIOS[recurso].campos.map(campo => [campo.nombre, '']));
}

function mostrarValor(valor) {
  if (valor == null || valor === '') return '—';
  if (typeof valor === 'boolean') return valor ? 'Sí' : 'No';
  if (typeof valor === 'object') return JSON.stringify(valor);
  return String(valor);
}

export default function AdminPanel({ request, onScheduleCreated }) {
  const [modo, setModo] = useState('crear');
  const [recurso, setRecurso] = useState('red-salud');
  const [formulario, setFormulario] = useState(formularioVacio('red-salud'));
  const [catalogos, setCatalogos] = useState({
    redes: [],
    establecimientos: [],
    consultorios: [],
    especialidades: [],
    medicos: [],
    medicoEspecialidades: [],
  });
  const [tablas, setTablas] = useState([]);
  const [tablaSeleccionada, setTablaSeleccionada] = useState('paciente');
  const [columnas, setColumnas] = useState([]);
  const [registros, setRegistros] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [tamanoPagina, setTamanoPagina] = useState(50);
  const [total, setTotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    let activo = true;
    Promise.all([request('/admin/catalogos'), request('/admin/tablas')])
      .then(([catalogosResult, tablasResult]) => {
        if (!activo) return;
        setCatalogos(catalogosResult.data);
        setTablas(tablasResult.data);
      })
      .catch(loadError => {
        if (activo) setError(`No se pudo cargar la administración: ${loadError.message}`);
      });
    return () => {
      activo = false;
    };
  }, [request]);

  useEffect(() => {
    let activo = true;
    request(`/admin/tablas/${encodeURIComponent(tablaSeleccionada)}?page=${pagina}`)
      .then(result => {
        if (!activo) return;
        setColumnas(result.columnas);
        setRegistros(result.data);
        setPagina(result.page);
        setTamanoPagina(result.pageSize);
        setTotal(Number(result.total));
      })
      .catch(loadError => {
        if (activo) setError(`No se pudieron leer los datos: ${loadError.message}`);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [request, tablaSeleccionada, pagina]);

  const actualizarCatalogos = async () => {
    try {
      const result = await request('/admin/catalogos');
      setCatalogos(result.data);
    } catch (loadError) {
      setError(`No se pudieron actualizar los catálogos: ${loadError.message}`);
    }
  };

  const actualizarTabla = async () => {
    setCargando(true);
    try {
      const result = await request(
        `/admin/tablas/${encodeURIComponent(tablaSeleccionada)}?page=${pagina}`
      );
      setColumnas(result.columnas);
      setRegistros(result.data);
      setTamanoPagina(result.pageSize);
      setTotal(Number(result.total));
    } catch (loadError) {
      setError(`No se pudieron actualizar los datos: ${loadError.message}`);
    } finally {
      setCargando(false);
    }
  };

  const handleCrear = async (event) => {
    event.preventDefault();
    setGuardando(true);
    setError('');
    setMensaje('');
    try {
      const datos = { ...formulario };
      if (recurso === 'programacion') {
        const [medicoID, especialidadID] = datos.asociacion.split('|').map(Number);
        delete datos.asociacion;
        datos.medicoID = medicoID;
        datos.especialidadID = especialidadID;
      }

      const result = await request(`/admin/catalogos/${recurso}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos),
      });
      setMensaje(result.message);
      setFormulario(formularioVacio(recurso));
      await actualizarCatalogos();
      await actualizarTabla();
      if (recurso === 'programacion') await onScheduleCreated();
    } catch (saveError) {
      setError(`No se pudo crear el registro: ${saveError.message}`);
    } finally {
      setGuardando(false);
    }
  };

  const campos = FORMULARIOS[recurso].campos;
  const faltanOpciones = campos.some(campo => (
    campo.tipo === 'select' && campo.requerido !== false && opcionesCampo(campo, catalogos).length === 0
  ));
  const paginas = Math.max(1, Math.ceil(total / tamanoPagina));

  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
        Esta administración no tiene inicio de sesión y permite leer datos personales y clínicos.
        Mantén el backend limitado a tu equipo o a una red privada; no lo publiques abiertamente.
      </div>

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
        <button type="button" onClick={() => setModo('crear')}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${modo === 'crear' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
          Crear catálogos y horarios
        </button>
        <button type="button" onClick={() => setModo('ver')}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${modo === 'ver' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
          Ver datos de Neon
        </button>
      </div>

      {error && <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
      {mensaje && <div role="status" className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800">{mensaje}</div>}

      {modo === 'crear' ? (
        <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <Database className="h-6 w-6 text-blue-700" />
            <div>
              <h2 className="font-bold text-slate-800">Crear registros para Neon</h2>
              <p className="text-sm text-slate-500">Los IDs se asignan automáticamente. Crea primero las redes y sus dependencias.</p>
            </div>
          </div>

          <label className="mb-1 block text-xs font-semibold text-slate-600">Tipo de registro</label>
          <select value={recurso} onChange={event => {
            setRecurso(event.target.value);
            setFormulario(formularioVacio(event.target.value));
            setError('');
            setMensaje('');
          }} className="mb-5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
            {Object.entries(FORMULARIOS).map(([id, config]) => (
              <option key={id} value={id}>{config.titulo}</option>
            ))}
          </select>

          <form onSubmit={handleCrear} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {campos.map(campo => {
              const esSelect = campo.tipo === 'select';
              const opciones = esSelect ? opcionesCampo(campo, catalogos) : [];
              const tipo = campo.tipo || 'text';
              return (
                <div key={campo.nombre}>
                  <label htmlFor={`campo-${campo.nombre}`} className="mb-1 block text-xs font-semibold text-slate-600">
                    {campo.etiqueta}
                  </label>
                  {esSelect ? (
                    <select id={`campo-${campo.nombre}`} required={campo.requerido !== false}
                      disabled={opciones.length === 0}
                      value={formulario[campo.nombre] || ''}
                      onChange={event => setFormulario(current => ({ ...current, [campo.nombre]: event.target.value }))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100">
                      <option value="">
                        {opciones.length > 0 ? 'Selecciona una opción' : 'Crea primero los registros relacionados'}
                      </option>
                      {opciones.map(opcion => (
                        <option key={opcion.value} value={opcion.value}>{opcion.label}</option>
                      ))}
                    </select>
                  ) : (
                    <input id={`campo-${campo.nombre}`} type={tipo}
                      required={campo.requerido !== false}
                      min={campo.nombre === 'duracionBloqueMin' ? 15 : undefined}
                      max={campo.nombre === 'duracionBloqueMin' ? 20 : undefined}
                      step={campo.nombre === 'duracionBloqueMin' ? 5 : undefined}
                      value={formulario[campo.nombre] || ''}
                      onChange={event => setFormulario(current => ({ ...current, [campo.nombre]: event.target.value }))}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  )}
                </div>
              );
            })}
            <div className="pt-2 md:col-span-2">
              <button type="submit" disabled={guardando || faltanOpciones}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-400">
                <Plus className="h-4 w-4" />
                {guardando ? 'Guardando…' : `Crear ${FORMULARIOS[recurso].titulo}`}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <label htmlFor="tabla-neon" className="mb-1 block text-xs font-semibold text-slate-600">Tabla de Neon</label>
              <select id="tabla-neon" value={tablaSeleccionada} onChange={event => {
                setTablaSeleccionada(event.target.value);
                setPagina(1);
                setError('');
              }} className="min-w-64 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                {tablas.map(tabla => <option key={tabla.id} value={tabla.id}>{tabla.label}</option>)}
              </select>
            </div>
            <button type="button" onClick={actualizarTabla}
              className="flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50">
              <RefreshCw className="h-4 w-4" /> Actualizar
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>{columnas.map(columna => (
                  <th key={columna} className="whitespace-nowrap border-b px-3 py-2 font-semibold">
                    {ETIQUETAS_COLUMNAS[columna] || columna.replace(/_/g, ' ')}
                  </th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {registros.map((registro, index) => (
                  <tr key={`${tablaSeleccionada}-${index}`} className="hover:bg-slate-50">
                    {columnas.map(columna => (
                      <td key={columna} className="max-w-80 px-3 py-2 align-top text-slate-700">
                        {mostrarValor(registro[columna])}
                      </td>
                    ))}
                  </tr>
                ))}
                {!cargando && registros.length === 0 && (
                  <tr><td colSpan={Math.max(columnas.length, 1)} className="py-8 text-center text-slate-500">Esta tabla no tiene registros.</td></tr>
                )}
              </tbody>
            </table>
            {cargando && <p className="py-4 text-center text-sm text-slate-500">Cargando datos…</p>}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
            <span>{total} registros · Página {pagina} de {paginas} · 50 por página</span>
            <div className="flex gap-2">
              <button type="button" disabled={pagina <= 1 || cargando} onClick={() => setPagina(current => current - 1)}
                className="rounded border border-slate-300 p-1.5 disabled:opacity-40">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" disabled={pagina >= paginas || cargando} onClick={() => setPagina(current => current + 1)}
                className="rounded border border-slate-300 p-1.5 disabled:opacity-40">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
