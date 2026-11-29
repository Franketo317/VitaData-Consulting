/**
 * Capa de acceso a datos SIMULADA 
 *
 * Cada método representa un endpoint futuro del backend. Ninguno usa fetch/axios
 * ni toca MySQL: mutan una copia en memoria de `mockData` y devuelven promesas,
 * de modo que reemplazar esto por HTTP real sea un cambio de una sola capa.
 *
 * Contrato sugerido (ver docs/ESTRUCTURA.md):
 *   GET    /api/citas?fecha=&estado=&especialidad=&q=
 *   POST   /api/citas
 *   PATCH  /api/citas/:id/estado
 *   GET    /api/pacientes
 *   POST   /api/pacientes
 *   GET    /api/pacientes/:id
 *   GET    /api/programaciones?fecha=
 *   GET    /api/triaje/cola
 *   POST   /api/triaje
 *   GET    /api/consultas
 *   POST   /api/consultas
 *   GET    /api/referencias
 *   PATCH  /api/referencias/:id
 *   GET    /api/infracciones
 *   GET    /api/dashboard
 */
import { seed } from './mockData'
import { evaluarTriaje, validarSignos } from '../lib/triage'
import {
  addDaysISO,
  calcEdad,
  fullName,
  minutesToTime,
  percent,
  pluralize,
  timeToMinutes,
  todayISO,
} from '../lib/format'

export class ApiError extends Error {
  constructor(code, message, field) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.field = field
  }
}

const ESTADOS_ACTIVOS = ['Reservada', 'Confirmada', 'En Triaje', 'Atendida']

let db = structuredClone(seed)

const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

const find = (table, key, value) => db[table].find((row) => row[key] === value)

const nextId = (table, key) =>
  db[table].reduce((max, row) => Math.max(max, Number(row[key]) || 0), 0) + 1

const nowStamp = () => {
  const now = new Date()
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:00`
  return `${todayISO()} ${time}`
}

const horaDeCita = (cita) => {
  const prog = find('programacion_medica', 'id_programacion', cita.id_programacion)
  return prog ? `${prog.fecha_programacion} ${cita.hora_cita}` : null
}

/* -------------------------------------------------------------------------- */
/* Joiners (equivalen a las vistas SQL)                                       */
/* -------------------------------------------------------------------------- */

function joinProgramacion(prog) {
  if (!prog) return null
  const med = find('medico', 'id_medico', prog.id_medico)
  const esp = find('especialidad', 'id_especialidad', prog.id_especialidad)
  const cons = find('consultorio', 'id_consultorio', prog.id_consultorio)
  const est = cons ? find('establecimiento_salud', 'id_establecimiento', cons.id_establecimiento) : null
  const red = est ? find('red_prestacional', 'id_red', est.id_red) : null

  const totalMin = timeToMinutes(prog.hora_fin) - timeToMinutes(prog.hora_inicio)
  const cuposTotales = Math.max(Math.floor(totalMin / prog.duracion_bloque_min), 0)
  const ocupados = db.cita_medica.filter(
    (c) => c.id_programacion === prog.id_programacion && ESTADOS_ACTIVOS.includes(c.estado_cita),
  ).length

  return {
    ...prog,
    medico: fullName(med),
    id_medico: prog.id_medico,
    colegiatura_cmp: med?.colegiatura_cmp ?? null,
    nombre_especialidad: esp?.nombre_especialidad ?? '—',
    numero_consultorio: cons?.numero_consultorio ?? '—',
    piso_sector: cons?.piso_sector ?? '',
    nombre_establecimiento: est?.nombre_establecimiento ?? '—',
    nivel_atencion: est?.nivel_atencion ?? '',
    nombre_red: red?.nombre_red ?? '',
    cupos_totales: cuposTotales,
    cupos_ocupados: ocupados,
    cupos_disponibles: Math.max(cuposTotales - ocupados, 0),
  }
}

function joinCita(cita) {
  if (!cita) return null
  const prog = joinProgramacion(
    find('programacion_medica', 'id_programacion', cita.id_programacion),
  )
  const pac = find('paciente', 'id_paciente', cita.id_paciente)
  const hist = find('historia_clinica', 'id_paciente', cita.id_paciente)
  const tri = find('triaje', 'id_cita', cita.id_cita)

  return {
    ...cita,
    id_paciente: cita.id_paciente,
    paciente: fullName(pac),
    nombres: pac?.nombres ?? '',
    apellidos: pac?.apellidos ?? '',
    tipo_documento: pac?.tipo_documento ?? '',
    numero_documento: pac?.numero_documento ?? '',
    tipo_seguro: pac?.tipo_seguro ?? '',
    fecha_nacimiento: pac?.fecha_nacimiento ?? null,
    edad: pac ? calcEdad(pac.fecha_nacimiento) : null,
    esta_bloqueado: pac?.esta_bloqueado ?? false,
    bloqueado_hasta: pac?.bloqueado_hasta ?? null,
    codigo_nuhc: hist?.codigo_nuhc ?? '—',
    id_historia: hist?.id_historia ?? null,
    fecha_programacion: prog?.fecha_programacion ?? null,
    turno: prog?.turno ?? null,
    hora_inicio: prog?.hora_inicio ?? null,
    hora_fin: prog?.hora_fin ?? null,
    duracion_bloque_min: prog?.duracion_bloque_min ?? 20,
    id_medico: prog?.id_medico ?? null,
    medico: prog?.medico ?? '—',
    colegiatura_cmp: prog?.colegiatura_cmp ?? '',
    id_especialidad: prog?.id_especialidad ?? null,
    nombre_especialidad: prog?.nombre_especialidad ?? '—',
    id_consultorio: prog?.id_consultorio ?? null,
    numero_consultorio: prog?.numero_consultorio ?? '—',
    piso_sector: prog?.piso_sector ?? '',
    id_establecimiento: prog?.id_establecimiento ?? null,
    nombre_establecimiento: prog?.nombre_establecimiento ?? '—',
    nivel_prioridad: tri?.nivel_prioridad ?? null,
    id_triaje: tri?.id_triaje ?? null,
  }
}

function joinPaciente(pac) {
  const hist = find('historia_clinica', 'id_paciente', pac.id_paciente)
  const citas = db.cita_medica.filter((c) => c.id_paciente === pac.id_paciente)
  return {
    ...pac,
    paciente: fullName(pac),
    edad: calcEdad(pac.fecha_nacimiento),
    codigo_nuhc: hist?.codigo_nuhc ?? '—',
    estado_historia: hist?.estado ?? '—',
    fecha_apertura: hist?.fecha_apertura ?? null,
    total_citas: citas.length,
    ultima_cita: citas.length
      ? joinCita(
          [...citas].sort((a, b) => horaDeCita(b).localeCompare(horaDeCita(a)))[0],
        )
      : null,
  }
}

function joinConsulta(consulta) {
  const cita = find('cita_medica', 'id_cita', consulta.id_cita)
  const citaJoin = cita ? joinCita(cita) : null
  const pac = citaJoin
    ? find('paciente', 'id_paciente', citaJoin.id_paciente)
    : null
  const ref = find('referencia_medica', 'id_consulta', consulta.id_consulta)

  return {
    ...consulta,
    paciente: pac ? fullName(pac) : '—',
    numero_documento: pac?.numero_documento ?? '',
    tipo_documento: pac?.tipo_documento ?? '',
    tipo_seguro: pac?.tipo_seguro ?? '',
    edad: pac ? calcEdad(pac.fecha_nacimiento) : null,
    id_paciente: pac?.id_paciente ?? null,
    id_cita: consulta.id_cita,
    id_especialidad: citaJoin?.id_especialidad ?? null,
    nombre_especialidad: citaJoin?.nombre_especialidad ?? '—',
    medico: citaJoin?.medico ?? '—',
    numero_consultorio: citaJoin?.numero_consultorio ?? '—',
    nombre_establecimiento: citaJoin?.nombre_establecimiento ?? '—',
    codigo_nuhc: citaJoin?.codigo_nuhc ?? '—',
    diagnosticos: db.diagnostico.filter((d) => d.id_consulta === consulta.id_consulta),
    referencia: ref ?? null,
  }
}

/* -------------------------------------------------------------------------- */
/* API                                                                        */
/* -------------------------------------------------------------------------- */

export const api = {
  /* ----------------------------- catálogos ------------------------------- */

  async getCatalogos() {
    await wait(220)
    return {
      redes: db.red_prestacional,
      establecimientos: db.establecimiento_salud,
      consultorios: db.consultorio,
      especialidades: db.especialidad,
      medicos: db.medico,
      medicoEspecialidad: db.medico_especialidad,
      pacientes: db.paciente.map(joinPaciente),
      programaciones: db.programacion_medica.map(joinProgramacion),
    }
  },

  /* ------------------------------- citas --------------------------------- */

  async getCitas({ fecha = todayISO(), estado = 'Todos', id_especialidad = 'Todas', q = '' } = {}) {
    await wait(280)
    const term = q.trim().toLowerCase()
    return db.cita_medica
      .map(joinCita)
      .filter((c) => (fecha ? c.fecha_programacion === fecha : true))
      .filter((c) => (estado === 'Todos' ? true : c.estado_cita === estado))
      .filter((c) =>
        id_especialidad === 'Todas' ? true : c.id_especialidad === Number(id_especialidad),
      )
      .filter((c) =>
        term
          ? `${c.paciente} ${c.numero_documento} ${c.medico} ${c.nombre_especialidad}`
              .toLowerCase()
              .includes(term)
          : true,
      )
      .sort((a, b) => a.hora_cita.localeCompare(b.hora_cita))
  },

  async getAgenda({ fecha = todayISO() } = {}) {
    await wait(320)
    const programaciones = db.programacion_medica
      .filter((p) => p.fecha_programacion === fecha)
      .map(joinProgramacion)
      .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio))

    const citas = db.cita_medica
      .filter((c) => {
        const prog = find('programacion_medica', 'id_programacion', c.id_programacion)
        return prog?.fecha_programacion === fecha
      })
      .map(joinCita)
      .sort((a, b) => a.hora_cita.localeCompare(b.hora_cita))

    const cuposTotales = programaciones.reduce((s, p) => s + p.cupos_totales, 0)
    const cuposOcupados = programaciones.reduce((s, p) => s + p.cupos_ocupados, 0)

    return {
      fecha,
      programaciones,
      citas,
      resumen: {
        cupos_totales: cuposTotales,
        cupos_ocupados: cuposOcupados,
        cupos_disponibles: Math.max(cuposTotales - cuposOcupados, 0),
        ocupacion_pct: percent(cuposOcupados, cuposTotales),
      },
    }
  },

  async createCita({ id_paciente, id_programacion, hora_cita, canal_origen = 'Web' }) {
    await wait(480)

    const pac = find('paciente', 'id_paciente', Number(id_paciente))
    const prog = find('programacion_medica', 'id_programacion', Number(id_programacion))

    if (!pac) throw new ApiError('RN-01', 'El paciente seleccionado no existe.', 'id_paciente')
    if (!prog) throw new ApiError('RN-02', 'La programación médica no existe.', 'id_programacion')

    if (!hora_cita) throw new ApiError('VALIDACION', 'Selecciona un horario disponible.', 'hora_cita')

    if (
      timeToMinutes(hora_cita) < timeToMinutes(prog.hora_inicio) ||
      timeToMinutes(hora_cita) >= timeToMinutes(prog.hora_fin)
    ) {
      throw new ApiError('RN-03', 'La hora solicitada está fuera del horario de la programación.', 'hora_cita')
    }

    if (
      pac.esta_bloqueado &&
      (!pac.bloqueado_hasta || new Date(pac.bloqueado_hasta.replace(' ', 'T')) > new Date()) &&
      ['Web', 'Call Center'].includes(canal_origen)
    ) {
      throw new ApiError(
        'RN-13',
        'El paciente cuenta con un bloqueo activo para reservas web o telefónicas. Solo se permite atención en ventanilla.',
      )
    }

    const mismoMes = String(prog.fecha_programacion).slice(0, 7)
    const duplicada = db.cita_medica
      .map(joinCita)
      .find(
        (c) =>
          c.id_paciente === pac.id_paciente &&
          c.id_especialidad === prog.id_especialidad &&
          String(c.fecha_programacion).slice(0, 7) === mismoMes &&
          ['Reservada', 'Confirmada', 'En Triaje'].includes(c.estado_cita),
      )
    if (duplicada) {
      throw new ApiError(
        'RN-06',
        `El paciente ya posee una cita activa de ${duplicada.nombre_especialidad} este mes (cita #${duplicada.id_cita}, ${duplicada.fecha_programacion} ${duplicada.hora_cita.slice(0, 5)}).`,
      )
    }

    const inicioNueva = timeToMinutes(hora_cita)
    const finNueva = inicioNueva + prog.duracion_bloque_min
    const choque = db.cita_medica
      .map(joinCita)
      .find((c) => {
        if (c.id_paciente !== pac.id_paciente) return false
        if (c.fecha_programacion !== prog.fecha_programacion) return false
        if (!['Reservada', 'Confirmada', 'En Triaje'].includes(c.estado_cita)) return false
        const inicio = timeToMinutes(c.hora_cita)
        const fin = inicio + (c.duracion_bloque_min || 20)
        return inicio < finNueva && fin > inicioNueva
      })
    if (choque) {
      throw new ApiError(
        'RN-07',
        `Solapamiento de horario con la cita #${choque.id_cita} (${choque.hora_cita.slice(0, 5)} – ${minutesToTime(timeToMinutes(choque.hora_cita) + (choque.duracion_bloque_min || 20))}).`,
      )
    }

    const vista = joinProgramacion(prog)
    if (vista.cupos_disponibles <= 0) {
      throw new ApiError('RN-09', 'No existen cupos disponibles para esta programación médica.')
    }

    const slotOcupado = db.cita_medica.find(
      (c) =>
        c.id_programacion === prog.id_programacion &&
        c.hora_cita === hora_cita &&
        ESTADOS_ACTIVOS.includes(c.estado_cita),
    )
    if (slotOcupado) {
      throw new ApiError('RN-08', 'El bloque horario seleccionado ya se encuentra reservado.', 'hora_cita')
    }

    const nueva = {
      id_cita: nextId('cita_medica', 'id_cita'),
      id_programacion: prog.id_programacion,
      id_paciente: pac.id_paciente,
      hora_cita,
      fecha_reserva: nowStamp(),
      estado_cita: 'Reservada',
      canal_origen,
    }
    db.cita_medica.push(nueva)
    return joinCita(nueva)
  },

  async updateCitaEstado(id_cita, estado_cita) {
    await wait(360)
    const cita = find('cita_medica', 'id_cita', Number(id_cita))
    if (!cita) throw new ApiError('404', 'La cita no existe.')
    if (!['Reservada', 'Confirmada', 'En Triaje', 'Atendida', 'Cancelada', 'Inasistencia'].includes(estado_cita)) {
      throw new ApiError('VALIDACION', 'Estado de cita inválido.')
    }

    const pac = find('paciente', 'id_paciente', cita.id_paciente)

    if (estado_cita === 'Cancelada' && ['Reservada', 'Confirmada'].includes(cita.estado_cita)) {
      const fechaHora = new Date(horaDeCita(cita).replace(' ', 'T'))
      const minutosRestantes = (fechaHora.getTime() - Date.now()) / 60000
      cita.estado_cita = 'Cancelada'

      // RN-11: cancelación con menos de 24 h genera infracción y bloqueo de 15 días.
      if (minutosRestantes < 1440 && !find('registro_infraccion', 'id_cita', cita.id_cita)) {
        db.registro_infraccion.push({
          id_infraccion: nextId('registro_infraccion', 'id_infraccion'),
          id_paciente: cita.id_paciente,
          id_cita: cita.id_cita,
          tipo_infraccion: 'Cancelación Tardía',
          fecha_infraccion: nowStamp(),
          dias_bloqueo: 15,
        })
        if (pac) {
          pac.esta_bloqueado = true
          const hasta = new Date()
          hasta.setDate(hasta.getDate() + 15)
          pac.bloqueado_hasta = `${hasta.toISOString().slice(0, 10)} 23:59:00`
        }
      }
      return { cita: joinCita(cita), penalizacion: minutosRestantes < 1440 }
    }

    if (estado_cita === 'Inasistencia' && ['Reservada', 'Confirmada'].includes(cita.estado_cita)) {
      cita.estado_cita = 'Inasistencia'
      if (!find('registro_infraccion', 'id_cita', cita.id_cita)) {
        db.registro_infraccion.push({
          id_infraccion: nextId('registro_infraccion', 'id_infraccion'),
          id_paciente: cita.id_paciente,
          id_cita: cita.id_cita,
          tipo_infraccion: 'Inasistencia',
          fecha_infraccion: nowStamp(),
          dias_bloqueo: 15,
        })
        if (pac) {
          pac.esta_bloqueado = true
          const hasta = new Date()
          hasta.setDate(hasta.getDate() + 15)
          pac.bloqueado_hasta = `${hasta.toISOString().slice(0, 10)} 23:59:00`
        }
      }
      return { cita: joinCita(cita), penalizacion: true }
    }

    cita.estado_cita = estado_cita
    return { cita: joinCita(cita), penalizacion: false }
  },

  /* ----------------------------- pacientes ------------------------------- */

  async getPacientes({ q = '', tipo_seguro = 'Todos', bloqueado = 'Todos' } = {}) {
    await wait(300)
    const term = q.trim().toLowerCase()
    return db.paciente
      .map(joinPaciente)
      .filter((p) =>
        term
          ? `${p.paciente} ${p.numero_documento} ${p.codigo_nuhc}`.toLowerCase().includes(term)
          : true,
      )
      .filter((p) => (tipo_seguro === 'Todos' ? true : p.tipo_seguro === tipo_seguro))
      .filter((p) =>
        bloqueado === 'Todos'
          ? true
          : bloqueado === 'Bloqueados'
            ? p.esta_bloqueado
            : !p.esta_bloqueado,
      )
      .sort((a, b) => a.apellidos.localeCompare(b.apellidos))
  },

  async getPacienteDetalle(id_paciente) {
    await wait(340)
    const pac = find('paciente', 'id_paciente', Number(id_paciente))
    if (!pac) throw new ApiError('404', 'Paciente no encontrado.')
    const hist = find('historia_clinica', 'id_paciente', pac.id_paciente)

    const citas = db.cita_medica
      .filter((c) => c.id_paciente === pac.id_paciente)
      .map(joinCita)
      .sort((a, b) => `${b.fecha_programacion} ${b.hora_cita}`.localeCompare(`${a.fecha_programacion} ${a.hora_cita}`))

    const consultas = db.consulta_medica
      .filter((c) => citas.some((ci) => ci.id_cita === c.id_cita))
      .map(joinConsulta)
      .sort((a, b) => b.fecha_consulta.localeCompare(a.fecha_consulta))

    const infracciones = db.registro_infraccion
      .filter((i) => i.id_paciente === pac.id_paciente)
      .map((i) => {
        const cita = find('cita_medica', 'id_cita', i.id_cita)
        return {
          ...i,
          cita: cita ? joinCita(cita) : null,
        }
      })

    return {
      paciente: joinPaciente(pac),
      historia: hist,
      citas,
      consultas,
      infracciones,
    }
  },

  async createPaciente(payload) {
    await wait(520)
    const requeridos = [
      ['tipo_documento', 'Tipo de documento'],
      ['numero_documento', 'Número de documento'],
      ['nombres', 'Nombres'],
      ['apellidos', 'Apellidos'],
      ['tipo_seguro', 'Tipo de seguro'],
      ['direccion', 'Dirección'],
      ['fecha_nacimiento', 'Fecha de nacimiento'],
    ]
    for (const [key, label] of requeridos) {
      if (!payload[key] || String(payload[key]).trim() === '') {
        throw new ApiError('VALIDACION', `${label} es obligatorio.`, key)
      }
    }

    if (!['DNI', 'CE', 'PASAPORTE'].includes(payload.tipo_documento)) {
      throw new ApiError('VALIDACION', 'Tipo de documento inválido.', 'tipo_documento')
    }
    if (!['SIS', 'EsSalud', 'Particular', 'Ninguno'].includes(payload.tipo_seguro)) {
      throw new ApiError('VALIDACION', 'Tipo de seguro inválido.', 'tipo_seguro')
    }
    if (payload.tipo_documento === 'DNI' && !/^\d{8}$/.test(payload.numero_documento)) {
      throw new ApiError('VALIDACION', 'El DNI debe tener exactamente 8 dígitos.', 'numero_documento')
    }
    const duplicado = db.paciente.find(
      (p) =>
        p.tipo_documento === payload.tipo_documento &&
        p.numero_documento === payload.numero_documento,
    )
    if (duplicado) {
      throw new ApiError('RN-01', 'Ya existe un paciente con ese tipo y número de documento.', 'numero_documento')
    }
    if (calcEdad(payload.fecha_nacimiento) < 0) {
      throw new ApiError('VALIDACION', 'La fecha de nacimiento no puede ser futura.', 'fecha_nacimiento')
    }

    const nuevo = {
      id_paciente: nextId('paciente', 'id_paciente'),
      tipo_documento: payload.tipo_documento,
      numero_documento: String(payload.numero_documento).trim(),
      nombres: payload.nombres.trim(),
      apellidos: payload.apellidos.trim(),
      tipo_seguro: payload.tipo_seguro,
      direccion: payload.direccion.trim(),
      fecha_nacimiento: payload.fecha_nacimiento,
      esta_bloqueado: false,
      bloqueado_hasta: null,
    }
    db.paciente.push(nuevo)

    const codigo = `HC-${todayISO().replaceAll('-', '')}-${String(nuevo.id_paciente).padStart(5, '0')}`
    db.historia_clinica.push({
      id_historia: nextId('historia_clinica', 'id_historia'),
      id_paciente: nuevo.id_paciente,
      codigo_nuhc: codigo,
      fecha_apertura: todayISO(),
      estado: 'Activa',
    })

    return joinPaciente(nuevo)
  },

  /* --------------------------- programaciones ---------------------------- */

  async getProgramaciones({ fecha = todayISO(), id_especialidad = 'Todas' } = {}) {
    await wait(300)
    return db.programacion_medica
      .filter((p) => p.fecha_programacion === fecha)
      .map(joinProgramacion)
      .filter((p) =>
        id_especialidad === 'Todas' ? true : p.id_especialidad === Number(id_especialidad),
      )
      .map((p) => {
        const citas = db.cita_medica
          .filter((c) => c.id_programacion === p.id_programacion)
          .map(joinCita)
        const slots = []
        let cursor = timeToMinutes(p.hora_inicio)
        while (cursor < timeToMinutes(p.hora_fin)) {
          const hora = minutesToTime(cursor)
          const cita = citas.find(
            (c) => c.hora_cita === hora && ESTADOS_ACTIVOS.includes(c.estado_cita),
          )
          slots.push({ hora, ocupado: Boolean(cita), id_cita: cita?.id_cita ?? null })
          cursor += p.duracion_bloque_min
        }
        return { ...p, citas, slots }
      })
      .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio))
  },

  /* -------------------------------- triaje ------------------------------- */

  async getPendientesTriaje({ fecha = todayISO() } = {}) {
    await wait(280)
    return db.cita_medica
      .map(joinCita)
      .filter(
        (c) =>
          c.fecha_programacion === fecha &&
          ['Reservada', 'Confirmada'].includes(c.estado_cita) &&
          !find('triaje', 'id_cita', c.id_cita),
      )
      .sort((a, b) => a.hora_cita.localeCompare(b.hora_cita))
  },

  async getColaTriaje() {
    await wait(280)
    const citasEnCola = db.cita_medica.filter(
      (c) =>
        ['Reservada', 'Confirmada', 'En Triaje'].includes(c.estado_cita) &&
        !find('consulta_medica', 'id_cita', c.id_cita),
    )
    return db.triaje
      .filter((t) => citasEnCola.some((c) => c.id_cita === t.id_cita))
      .map((t) => {
        const cita = joinCita(find('cita_medica', 'id_cita', t.id_cita))
        return {
          ...t,
          ...cita,
          id_triaje: t.id_triaje,
          id_cita: t.id_cita,
          nivel_prioridad: t.nivel_prioridad,
          orden_cola: t.orden_cola,
          fecha_hora_triaje: t.fecha_hora_triaje,
          signos: {
            presion_sistolica: t.presion_sistolica,
            presion_diastolica: t.presion_diastolica,
            frecuencia_cardiaca: t.frecuencia_cardiaca,
            temperatura: t.temperatura,
            frecuencia_respiratoria: t.frecuencia_respiratoria,
            saturacion_oxigeno: t.saturacion_oxigeno,
            nivel_glucosa: t.nivel_glucosa,
          },
        }
      })
      .sort(
        (a, b) =>
          Number(a.nivel_prioridad.slice(1)) - Number(b.nivel_prioridad.slice(1)) ||
          a.orden_cola - b.orden_cola ||
          a.hora_cita.localeCompare(b.hora_cita),
      )
  },

  async createTriaje(payload) {
    await wait(560)
    const cita = find('cita_medica', 'id_cita', Number(payload.id_cita))
    if (!cita) throw new ApiError('404', 'La cita no existe.')
    if (!['Reservada', 'Confirmada'].includes(cita.estado_cita)) {
      throw new ApiError('VALIDACION', 'Solo se puede registrar triaje de citas reservadas o confirmadas.')
    }
    if (find('triaje', 'id_cita', cita.id_cita)) {
      throw new ApiError('RN-05', 'Esta cita ya cuenta con un registro de triaje.')
    }

    const errors = validarSignos(payload)
    if (Object.keys(errors).length) {
      throw new ApiError('CHECK', Object.values(errors)[0], Object.keys(errors)[0])
    }

    const { prioridad } = evaluarTriaje(payload)
    const nuevo = {
      id_triaje: nextId('triaje', 'id_triaje'),
      id_cita: cita.id_cita,
      presion_sistolica: Number(payload.presion_sistolica),
      presion_diastolica: Number(payload.presion_diastolica),
      frecuencia_cardiaca: Number(payload.frecuencia_cardiaca),
      temperatura: Number(payload.temperatura),
      frecuencia_respiratoria: Number(payload.frecuencia_respiratoria),
      saturacion_oxigeno: Number(payload.saturacion_oxigeno),
      nivel_glucosa:
        payload.nivel_glucosa === '' || payload.nivel_glucosa == null
          ? null
          : Number(payload.nivel_glucosa),
      nivel_prioridad: prioridad,
      orden_cola:
        db.triaje.reduce((max, t) => Math.max(max, t.orden_cola), 0) + 1,
      fecha_hora_triaje: nowStamp(),
    }
    db.triaje.push(nuevo)
    cita.estado_cita = 'En Triaje'

    return { triaje: nuevo, cita: joinCita(cita) }
  },

  /* ------------------------------ consultas ------------------------------ */

  async getCitasParaConsulta() {
    await wait(260)
    return db.cita_medica
      .map(joinCita)
      .filter(
        (c) =>
          c.estado_cita === 'En Triaje' &&
          !find('consulta_medica', 'id_cita', c.id_cita),
      )
      .sort((a, b) => {
        const pa = Number((a.nivel_prioridad || 'P4').slice(1))
        const pb = Number((b.nivel_prioridad || 'P4').slice(1))
        return pa - pb || a.hora_cita.localeCompare(b.hora_cita)
      })
  },

  async getConsultas({ q = '' } = {}) {
    await wait(320)
    const term = q.trim().toLowerCase()
    return db.consulta_medica
      .map(joinConsulta)
      .filter((c) =>
        term
          ? `${c.paciente} ${c.numero_documento} ${c.nombre_especialidad} ${c.medico}`
              .toLowerCase()
              .includes(term)
          : true,
      )
      .sort((a, b) => b.fecha_consulta.localeCompare(a.fecha_consulta))
  },

  async createConsulta({ id_cita, plan_tratamiento, receta_medica, diagnosticos = [] }) {
    await wait(540)
    const cita = find('cita_medica', 'id_cita', Number(id_cita))
    if (!cita) throw new ApiError('404', 'La cita no existe.')
    if (cita.estado_cita !== 'En Triaje') {
      throw new ApiError('VALIDACION', 'Solo se puede atender una cita que se encuentre en triaje.')
    }
    if (!plan_tratamiento || !plan_tratamiento.trim()) {
      throw new ApiError('VALIDACION', 'El plan de tratamiento es obligatorio.', 'plan_tratamiento')
    }
    const diagnosticosValidos = diagnosticos.filter(
      (d) => d.codigo_cie?.trim() && d.descripcion_cie?.trim(),
    )
    if (!diagnosticosValidos.length) {
      throw new ApiError('VALIDACION', 'Registra al menos un diagnóstico con código CIE.', 'diagnosticos')
    }

    const historia = find('historia_clinica', 'id_paciente', cita.id_paciente)
    if (!historia) throw new ApiError('404', 'El paciente no cuenta con historia clínica.')

    const consulta = {
      id_consulta: nextId('consulta_medica', 'id_consulta'),
      id_historia: historia.id_historia,
      id_cita: cita.id_cita,
      plan_tratamiento: plan_tratamiento.trim(),
      receta_medica: receta_medica?.trim() || null,
      fecha_consulta: nowStamp(),
    }
    db.consulta_medica.push(consulta)

    for (const d of diagnosticosValidos) {
      db.diagnostico.push({
        id_diagnostico: nextId('diagnostico', 'id_diagnostico'),
        id_consulta: consulta.id_consulta,
        codigo_cie: d.codigo_cie.trim().toUpperCase(),
        descripcion_cie: d.descripcion_cie.trim(),
        tipo_diagnostico: d.tipo_diagnostico || 'Presuntivo',
      })
    }

    cita.estado_cita = 'Atendida'
    return joinConsulta(consulta)
  },

  /* ----------------------------- referencias ----------------------------- */

  async getReferencias({ estado = 'Todos' } = {}) {
    await wait(300)
    return db.referencia_medica
      .map((ref) => {
        const consulta = joinConsulta(find('consulta_medica', 'id_consulta', ref.id_consulta))
        const origen = find('establecimiento_salud', 'id_establecimiento', ref.id_establecimiento_origen)
        const destino = find('establecimiento_salud', 'id_establecimiento', ref.id_establecimiento_destino)
        return {
          ...ref,
          paciente: consulta.paciente,
          numero_documento: consulta.numero_documento,
          edad: consulta.edad,
          nombre_especialidad: consulta.nombre_especialidad,
          medico: consulta.medico,
          diagnosticos: consulta.diagnosticos,
          establecimiento_origen: origen?.nombre_establecimiento ?? '—',
          establecimiento_destino: destino?.nombre_establecimiento ?? '—',
          nivel_destino: destino?.nivel_atencion ?? '',
        }
      })
      .filter((r) => (estado === 'Todos' ? true : r.estado_referencia === estado))
      .sort((a, b) => b.fecha_emision.localeCompare(a.fecha_emision))
  },

  async updateReferenciaEstado(id_referencia, estado_referencia) {
    await wait(380)
    const ref = find('referencia_medica', 'id_referencia', Number(id_referencia))
    if (!ref) throw new ApiError('404', 'La referencia no existe.')
    if (!['Solicitada', 'Aceptada', 'Rechazada', 'Completada'].includes(estado_referencia)) {
      throw new ApiError('VALIDACION', 'Estado de referencia inválido.')
    }
    ref.estado_referencia = estado_referencia
    return ref
  },

  /* ---------------------------- infracciones ----------------------------- */

  async getInfracciones() {
    await wait(300)
    return db.registro_infraccion
      .map((i) => {
        const pac = find('paciente', 'id_paciente', i.id_paciente)
        const cita = find('cita_medica', 'id_cita', i.id_cita)
        const citaJoin = cita ? joinCita(cita) : null
        return {
          ...i,
          paciente: pac ? fullName(pac) : '—',
          numero_documento: pac?.numero_documento ?? '',
          tipo_documento: pac?.tipo_documento ?? '',
          tipo_seguro: pac?.tipo_seguro ?? '',
          esta_bloqueado: pac?.esta_bloqueado ?? false,
          bloqueado_hasta: pac?.bloqueado_hasta ?? null,
          fecha_cita: citaJoin?.fecha_programacion ?? null,
          hora_cita: citaJoin?.hora_cita ?? null,
          nombre_especialidad: citaJoin?.nombre_especialidad ?? '—',
          medico: citaJoin?.medico ?? '—',
        }
      })
      .sort((a, b) => b.fecha_infraccion.localeCompare(a.fecha_infraccion))
  },

  /* ------------------------------- dashboard ----------------------------- */

  async getDashboard() {
    await wait(360)
    const hoy = todayISO()
    const ayer = addDaysISO(-1)

    const citasHoy = db.cita_medica
      .map(joinCita)
      .filter((c) => c.fecha_programacion === hoy)
    const citasAyer = db.cita_medica
      .map(joinCita)
      .filter((c) => c.fecha_programacion === ayer)

    const programacionesHoy = db.programacion_medica
      .filter((p) => p.fecha_programacion === hoy)
      .map(joinProgramacion)

    const totalCupos = programacionesHoy.reduce((s, p) => s + p.cupos_totales, 0)
    const totalOcupados = programacionesHoy.reduce((s, p) => s + p.cupos_ocupados, 0)

    const porEstado = ['Reservada', 'Confirmada', 'En Triaje', 'Atendida', 'Cancelada', 'Inasistencia'].reduce(
      (acc, estado) => ({ ...acc, [estado]: citasHoy.filter((c) => c.estado_cita === estado).length }),
      {},
    )

    const cola = await this.getColaTriaje()
    const proximas = citasHoy
      .filter((c) => ['Reservada', 'Confirmada'].includes(c.estado_cita))
      .sort((a, b) => a.hora_cita.localeCompare(b.hora_cita))
      .slice(0, 6)

    const especialidades = [...new Set(programacionesHoy.map((p) => p.nombre_especialidad))]
    const ocupacion = especialidades
      .map((nombre) => {
        const rows = programacionesHoy.filter((p) => p.nombre_especialidad === nombre)
        const total = rows.reduce((s, p) => s + p.cupos_totales, 0)
        const ocupados = rows.reduce((s, p) => s + p.cupos_ocupados, 0)
        return { especialidad: nombre, total, ocupados, pct: percent(ocupados, total) }
      })
      .sort((a, b) => b.ocupados - a.ocupados)

    const bloqueados = db.paciente
      .filter((p) => p.esta_bloqueado && (!p.bloqueado_hasta || new Date(p.bloqueado_hasta.replace(' ', 'T')) > new Date()))
      .map(joinPaciente)

    const referenciasPendientes = db.referencia_medica.filter(
      (r) => r.estado_referencia === 'Solicitada',
    )

    const alertas = []
    if (cola.some((c) => c.nivel_prioridad === 'P1')) {
      const p1 = cola.find((c) => c.nivel_prioridad === 'P1')
      alertas.push({
        id: 'p1',
        tono: 'critico',
        titulo: 'Paciente P1 en sala de espera',
        detalle: `${p1.paciente} · ${p1.nombre_especialidad} · ${p1.hora_cita.slice(0, 5)}`,
        ruta: '#/triaje',
      })
    }
    if (bloqueados.length) {
      alertas.push({
        id: 'bloqueos',
        tono: 'advertencia',
        titulo: `${pluralize(bloqueados.length, 'paciente', 'pacientes')} con bloqueo activo`,
        detalle: 'No pueden reservar por web ni call center (RN-13).',
        ruta: '#/infracciones',
      })
    }
    if (referenciasPendientes.length) {
      alertas.push({
        id: 'refs',
        tono: 'info',
        titulo: `${pluralize(referenciasPendientes.length, 'referencia', 'referencias')} por gestionar`,
        detalle: 'Solicitudes pendientes de aceptación en la red.',
        ruta: '#/referencias',
      })
    }
    if (porEstado.Inasistencia) {
      alertas.push({
        id: 'inasistencias',
        tono: 'advertencia',
        titulo: `${pluralize(porEstado.Inasistencia, 'inasistencia registrada', 'inasistencias registradas')} hoy`,
        detalle: 'Se generó bloqueo automático de 15 días (RN-12).',
        ruta: '#/infracciones',
      })
    }

    const delta = citasAyer.length
      ? Math.round(((citasHoy.length - citasAyer.length) / citasAyer.length) * 100)
      : 0

    return {
      fecha: hoy,
      kpis: {
        citas_hoy: citasHoy.length,
        citas_ayer: citasAyer.length,
        citas_delta: citasHoy.length - citasAyer.length,
        citas_delta_pct: delta,
        atendidas: porEstado.Atendida,
        en_espera: porEstado['En Triaje'],
        confirmadas: porEstado.Confirmada,
        reservadas: porEstado.Reservada,
        canceladas: porEstado.Cancelada,
        inasistencias: porEstado.Inasistencia,
        bloqueados: bloqueados.length,
        ocupacion_pct: percent(totalOcupados, totalCupos),
        cupos_totales: totalCupos,
        cupos_ocupados: totalOcupados,
      },
      por_estado: porEstado,
      cola,
      proximas,
      ocupacion,
      alertas,
      programaciones_hoy: programacionesHoy.length,
    }
  },

  /* -------------------------------- reset -------------------------------- */

  async resetDemo() {
    await wait(240)
    db = structuredClone(seed)
    return { ok: true }
  },
}
