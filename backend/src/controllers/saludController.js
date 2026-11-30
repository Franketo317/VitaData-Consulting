const pool = require('../config/db');

// Helper para distinguir errores de Reglas de Negocio de fallos de servidor en PostgreSQL
function manejarErrorSQL(res, err) {
  if (err.statusCode === 400) {
    return res.status(400).json({ ok: false, error: err.message });
  }

  console.error('[PostgreSQL Error]:', err.code, err.message);

  // P0001: RAISE EXCEPTION por defecto en PostgreSQL
  // 45000: RAISE EXCEPTION con ERRCODE = '45000'
  // 23514: Violación de restricción CHECK | 23505: Violación de UNIQUE
  const codigosNegocio = ['P0001', '45000', '23502', '23503', '23505', '23514'];

  if (codigosNegocio.includes(err.code)) {
    return res.status(400).json({
      ok: false,
      error: err.message || 'Restricción de regla de negocio incumplida'
    });
  }

  return res.status(500).json({
    ok: false,
    error: err.message
  });
}

const TABLAS_ADMIN = [
  { id: 'cita_medica', label: 'Citas', orderBy: 'citaid' },
  { id: 'consulta_medica', label: 'Consultas', orderBy: 'consultaid' },
  { id: 'consultorio', label: 'Consultorios', orderBy: 'consultorioid' },
  { id: 'diagnostico', label: 'Diagnósticos', orderBy: 'diagnosticoid' },
  { id: 'especialidad', label: 'Especialidades', orderBy: 'especialidadid' },
  { id: 'establecimiento_salud', label: 'Establecimientos de salud', orderBy: 'establecimientoid' },
  { id: 'historia_clinica', label: 'Historias clínicas', orderBy: 'historiaid' },
  { id: 'medico', label: 'Médicos', orderBy: 'medicoid' },
  { id: 'medico_especialidad', label: 'Médico-especialidad', orderBy: 'medicoid, especialidadid' },
  { id: 'paciente', label: 'Pacientes', orderBy: 'pacienteid' },
  { id: 'programacion_medica', label: 'Programaciones médicas', orderBy: 'programacionid' },
  { id: 'red_salud', label: 'Redes de salud', orderBy: 'redsaludid' },
  { id: 'referencia_medica', label: 'Referencias médicas', orderBy: 'referenciaid' },
  { id: 'registro_infraccion', label: 'Infracciones', orderBy: 'infraccionid' },
  { id: 'triaje', label: 'Triajes', orderBy: 'triajeid' },
];

function errorValidacion(mensaje) {
  const error = new Error(mensaje);
  error.statusCode = 400;
  return error;
}

function textoObligatorio(valor, etiqueta) {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw errorValidacion(`${etiqueta} es obligatorio.`);
  }
  return valor.trim();
}

function enteroPositivo(valor, etiqueta) {
  const numero = Number(valor);
  if (!Number.isSafeInteger(numero) || numero <= 0) {
    throw errorValidacion(`${etiqueta} debe ser un entero positivo.`);
  }
  return numero;
}

function fechaISO(valor, etiqueta) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)
    || Number.isNaN(Date.parse(valor))
    || new Date(valor).toISOString().slice(0, 10) !== valor) {
    throw errorValidacion(`${etiqueta} debe ser una fecha válida.`);
  }
  return valor;
}

function hora24(valor, etiqueta) {
  if (typeof valor !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(valor)) {
    throw errorValidacion(`${etiqueta} debe tener formato HH:MM.`);
  }
  return valor;
}

async function insertarConIDAutomatico(tabla, columnaID, columnas, valores) {
  const client = await pool.connect();
  let transaccionAbierta = false;
  try {
    await client.query('BEGIN');
    transaccionAbierta = true;
    await client.query(
      'SELECT pg_advisory_xact_lock(hashtext($1), hashtext($2))',
      [tabla, columnaID]
    );
    const { rows: idRows } = await client.query(
      `SELECT COALESCE(MAX(${columnaID}), 0) + 1 AS id FROM public.${tabla}`
    );
    const todasLasColumnas = [columnaID, ...columnas];
    const placeholders = todasLasColumnas.map((_, index) => `$${index + 1}`).join(', ');
    const { rows } = await client.query(
      `INSERT INTO public.${tabla} (${todasLasColumnas.join(', ')}) VALUES (${placeholders}) RETURNING *`,
      [idRows[0].id, ...valores]
    );
    await client.query('COMMIT');
    transaccionAbierta = false;
    return rows[0];
  } catch (error) {
    if (transaccionAbierta) await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function insertarAsociacionMedicoEspecialidad(medicoID, especialidadID, registroRNE) {
  const { rows } = await pool.query(
    `INSERT INTO public.medico_especialidad (medicoid, especialidadid, registrorne)
     VALUES ($1, $2, $3) RETURNING *`,
    [medicoID, especialidadID, registroRNE]
  );
  return rows[0];
}

const CREADORES_CATALOGO = {
  'red-salud': async (body) => insertarConIDAutomatico(
    'red_salud',
    'redsaludid',
    ['nombrered', 'region'],
    [textoObligatorio(body.nombreRed, 'Nombre de red'), textoObligatorio(body.region, 'Región')]
  ),
  establecimiento: async (body) => {
    const nivelAtencion = textoObligatorio(body.nivelAtencion, 'Nivel de atención');
    if (!['I-1', 'I-2', 'I-3', 'I-4', 'II-1', 'II-2', 'III-1', 'III-2'].includes(nivelAtencion)) {
      throw errorValidacion('El nivel de atención seleccionado no es válido.');
    }
    return insertarConIDAutomatico(
      'establecimiento_salud',
      'establecimientoid',
      ['redsaludid', 'codigorenaes', 'nombreestablecimiento', 'nivelatencion', 'direccion'],
      [
        enteroPositivo(body.redSaludID, 'Red de salud'),
        textoObligatorio(body.codigoRenaes, 'Código RENAES'),
        textoObligatorio(body.nombreEstablecimiento, 'Nombre del establecimiento'),
        nivelAtencion,
        textoObligatorio(body.direccion, 'Dirección')
      ]
    );
  },
  consultorio: async (body) => insertarConIDAutomatico(
    'consultorio',
    'consultorioid',
    ['establecimientoid', 'numeroconsultorio', 'pisosector'],
    [
      enteroPositivo(body.establecimientoID, 'Establecimiento'),
      textoObligatorio(body.numeroConsultorio, 'Número de consultorio'),
      textoObligatorio(body.pisoSector, 'Piso o sector')
    ]
  ),
  especialidad: async (body) => insertarConIDAutomatico(
    'especialidad',
    'especialidadid',
    ['nombreespecialidad'],
    [textoObligatorio(body.nombreEspecialidad, 'Nombre de especialidad')]
  ),
  medico: async (body) => {
    const cmp = textoObligatorio(body.colegiaturaCMP, 'CMP');
    if (cmp.length < 5) throw errorValidacion('El CMP debe tener al menos 5 caracteres.');
    return insertarConIDAutomatico(
      'medico',
      'medicoid',
      ['colegiaturacmp', 'nombres', 'apellidos'],
      [cmp, textoObligatorio(body.nombres, 'Nombres'), textoObligatorio(body.apellidos, 'Apellidos')]
    );
  },
  'medico-especialidad': async (body) => insertarAsociacionMedicoEspecialidad(
    enteroPositivo(body.medicoID, 'Médico'),
    enteroPositivo(body.especialidadID, 'Especialidad'),
    typeof body.registroRNE === 'string' && body.registroRNE.trim() ? body.registroRNE.trim() : null
  ),
  programacion: async (body) => {
    const horaInicio = hora24(body.horaInicio, 'Hora de inicio');
    const horaFin = hora24(body.horaFin, 'Hora de fin');
    if (horaFin <= horaInicio) throw errorValidacion('La hora de fin debe ser posterior a la hora de inicio.');
    const turno = textoObligatorio(body.turno, 'Turno');
    if (!['Mañana', 'Tarde'].includes(turno)) throw errorValidacion('El turno debe ser Mañana o Tarde.');
    const duracionBloqueMin = Number(body.duracionBloqueMin);
    if (![15, 20].includes(duracionBloqueMin)) {
      throw errorValidacion('La duración del bloque debe ser 15 o 20 minutos.');
    }
    return insertarConIDAutomatico(
      'programacion_medica',
      'programacionid',
      ['medicoid', 'especialidadid', 'consultorioid', 'fechaprogramacion', 'turno', 'horainicio', 'horafin', 'duracionbloquemin'],
      [
        enteroPositivo(body.medicoID, 'Médico'),
        enteroPositivo(body.especialidadID, 'Especialidad'),
        enteroPositivo(body.consultorioID, 'Consultorio'),
        fechaISO(body.fechaProgramacion, 'Fecha'),
        turno,
        horaInicio,
        horaFin,
        duracionBloqueMin
      ]
    );
  }
};

// 0. Healthcheck de conexión
exports.healthCheck = async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT current_database() AS bd, version() AS version');
    res.json({ ok: true, status: 'Conectado a PostgreSQL (Neon)', detalle: rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
};

// 1. Listar disponibilidad de cupos (Vista)
exports.obtenerDisponibilidad = async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM vista_disponibilidad_cupos');
    res.json({ ok: true, data: rows });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

// 2. Registrar paciente con generación automática de NUHC (SP)
exports.registrarPaciente = async (req, res) => {
  const { tipoDoc, numDoc, nombres, apellidos, tipoSeguro, direccion, fechaNac } = req.body;
  if (!tipoDoc || !numDoc || !nombres || !apellidos || !tipoSeguro || !direccion || !fechaNac) {
    return res.status(400).json({ ok: false, error: 'Completa todos los datos obligatorios del paciente.' });
  }

  try {
    const { rows } = await pool.query(
      'CALL sp_registrar_paciente_nuhc($1::varchar, $2::varchar, $3::varchar, $4::varchar, $5::varchar, $6::varchar, $7::date, $8::integer, $9::varchar)',
      [tipoDoc, numDoc, nombres, apellidos, tipoSeguro, direccion, fechaNac, null, null]
    );

    const pacienteID = rows[0]?.p_pacienteid;
    const nuhcGenerado = rows[0]?.p_codigonuhc;
    if (pacienteID == null || !nuhcGenerado) {
      throw new Error('Neon no devolvió el ID y el NUHC del paciente registrado.');
    }

    res.status(201).json({
      ok: true,
      message: 'Paciente registrado correctamente',
      pacienteID,
      nuhc: nuhcGenerado
    });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

// 3. Reservar cita médica con control de concurrencia y antiduplicidad (SP)
exports.reservarCita = async (req, res) => {
  const { pacienteID, programacionID, horaCita, canalReserva } = req.body;
  if (!horaCita) {
    return res.status(400).json({ ok: false, error: 'La hora de la cita es obligatoria.' });
  }
  const canal = canalReserva || 'Web';
  if (!['Web', 'Ventanilla', 'Call Center'].includes(canal)) {
    return res.status(400).json({ ok: false, error: 'El canal de reserva seleccionado no es válido.' });
  }

  try {
    const { rows } = await pool.query(
      'CALL sp_reservar_cita($1::integer, $2::integer, $3::time, $4::varchar, $5::integer)',
      [Number(pacienteID), Number(programacionID), horaCita, canal, null]
    );

    const citaGenerada = rows[0]?.p_citaid || rows[0]?.p_citaID || Object.values(rows[0] || {})[0];

    res.status(201).json({
      ok: true,
      message: 'Cita reservada con éxito',
      citaID: citaGenerada
    });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

// 4. Cancelar cita o registrar inasistencia con evaluación de sanción (SP)
exports.gestionarEstadoCita = async (req, res) => {
  const { citaID, nuevoEstado, motivo } = req.body;
  try {
    await pool.query(
      'CALL sp_gestionar_cancelacion_inasistencia($1, $2, $3)',
      [Number(citaID), nuevoEstado, motivo || 'Gestión desde portal web']
    );
    res.json({
      ok: true,
      message: `Estado de cita actualizado a ${nuevoEstado}`
    });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

// 5. Cola de espera repriorizada dinámicamente por triaje (Vista)
exports.obtenerColaTriaje = async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM vista_cola_triaje');
    res.json({ ok: true, data: rows });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

// 6. Registrar Triaje + Consulta Médica + Diagnóstico CIE + Referencia (SP)
exports.registrarAtencionIntegral = async (req, res) => {
  const {
    citaID, presionSistolica, presionDiastolica, frecCardiaca,
    temperatura, frecRespiratoria, saturacionO2, glucosa,
    motivoConsulta, anamnesis, planTratamiento, receta,
    codigoCie, descDiagnostico, tipoDiagnostico,
    requiereReferencia, estabDestinoID, motivoReferencia
  } = req.body;

  try {
    await pool.query(
      'CALL sp_registrar_triaje_y_atencion($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)',
      [
        Number(citaID),
        Number(presionSistolica),
        Number(presionDiastolica),
        Number(frecCardiaca),
        Number(temperatura),
        Number(frecRespiratoria || 16),
        Number(saturacionO2),
        Number(glucosa),
        motivoConsulta,
        anamnesis || 'Evaluación ambulatoria registrada en sistema',
        planTratamiento || receta,
        receta,
        codigoCie,
        descDiagnostico,
        tipoDiagnostico || 'DEFINITIVO',
        Boolean(requiereReferencia), // En PostgreSQL se usa boolean (true/false); si tu SP espera integer (1/0), déjalo como: requiereReferencia ? 1 : 0
        requiereReferencia && estabDestinoID ? Number(estabDestinoID) : null,
        requiereReferencia ? motivoReferencia : null
      ]
    );
    res.status(201).json({
      ok: true,
      message: 'Triaje y atención médica registrados exitosamente'
    });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

// 7. Consultar historial clínico trazable por NUHC (Vista)
exports.obtenerHistorialPorNuhc = async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM vista_historial_paciente WHERE codigonuhc = $1',
      [req.params.nuhc]
    );
    res.json({ ok: true, data: rows });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

exports.listarTablasAdmin = (req, res) => {
  res.json({
    ok: true,
    data: TABLAS_ADMIN.map(({ id, label }) => ({ id, label }))
  });
};

exports.obtenerTablaAdmin = async (req, res) => {
  const tabla = TABLAS_ADMIN.find(item => item.id === req.params.tabla);
  if (!tabla) return res.status(404).json({ ok: false, error: 'Tabla no disponible.' });

  const page = Number(req.query.page || 1);
  if (!Number.isSafeInteger(page) || page < 1) {
    return res.status(400).json({ ok: false, error: 'El número de página no es válido.' });
  }
  const pageSize = 50;
  const offset = (page - 1) * pageSize;

  try {
    const [countResult, dataResult, columnsResult] = await Promise.all([
      pool.query(`SELECT COUNT(*)::integer AS total FROM public.${tabla.id}`),
      pool.query(
        `SELECT * FROM public.${tabla.id} ORDER BY ${tabla.orderBy} LIMIT $1 OFFSET $2`,
        [pageSize, offset]
      ),
      pool.query(
        `SELECT column_name FROM information_schema.columns
         WHERE table_schema = 'public' AND table_name = $1
         ORDER BY ordinal_position`,
        [tabla.id]
      )
    ]);

    res.json({
      ok: true,
      tabla: tabla.id,
      columnas: columnsResult.rows.map(row => row.column_name),
      data: dataResult.rows,
      page,
      pageSize,
      total: countResult.rows[0].total
    });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

exports.obtenerCatalogosAdmin = async (req, res) => {
  try {
    const [
      redes,
      establecimientos,
      consultorios,
      especialidades,
      medicos,
      medicoEspecialidades
    ] = await Promise.all([
      pool.query('SELECT redsaludid, nombrered, region FROM public.red_salud ORDER BY redsaludid'),
      pool.query(
        `SELECT establecimientoid, redsaludid, codigorenaes, nombreestablecimiento, nivelatencion, direccion
         FROM public.establecimiento_salud ORDER BY establecimientoid`
      ),
      pool.query(
        `SELECT consultorioid, establecimientoid, numeroconsultorio, pisosector
         FROM public.consultorio ORDER BY consultorioid`
      ),
      pool.query('SELECT especialidadid, nombreespecialidad FROM public.especialidad ORDER BY especialidadid'),
      pool.query(
        `SELECT medicoid, colegiaturacmp, nombres, apellidos
         FROM public.medico WHERE estadoactivo = TRUE ORDER BY medicoid`
      ),
      pool.query(
        `SELECT me.medicoid, me.especialidadid, me.registrorne, m.nombres, m.apellidos, e.nombreespecialidad
         FROM public.medico_especialidad me
         JOIN public.medico m ON m.medicoid = me.medicoid
         JOIN public.especialidad e ON e.especialidadid = me.especialidadid
         WHERE m.estadoactivo = TRUE
         ORDER BY me.medicoid, me.especialidadid`
      )
    ]);

    res.json({
      ok: true,
      data: {
        redes: redes.rows,
        establecimientos: establecimientos.rows,
        consultorios: consultorios.rows,
        especialidades: especialidades.rows,
        medicos: medicos.rows,
        medicoEspecialidades: medicoEspecialidades.rows
      }
    });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

exports.crearCatalogoAdmin = async (req, res) => {
  const crear = CREADORES_CATALOGO[req.params.recurso];
  if (!crear) return res.status(404).json({ ok: false, error: 'Tipo de registro no disponible.' });

  try {
    const data = await crear(req.body);
    const id = data.programacionid
      || data.redsaludid
      || data.establecimientoid
      || data.consultorioid
      || data.especialidadid
      || data.medicoid;
    const message = req.params.recurso === 'medico-especialidad'
      ? 'Asociación creada correctamente.'
      : `Registro creado correctamente. ID asignado: ${id}.`;
    res.status(201).json({
      ok: true,
      message,
      data
    });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};