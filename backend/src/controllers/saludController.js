const pool = require('../config/db');

// Helper para distinguir errores de Reglas de Negocio de fallos de servidor en PostgreSQL
function manejarErrorSQL(res, err) {
  console.error('[PostgreSQL Error]:', err.code, err.message);

  // P0001: RAISE EXCEPTION por defecto en PostgreSQL
  // 45000: RAISE EXCEPTION con ERRCODE = '45000'
  // 23514: Violación de restricción CHECK | 23505: Violación de UNIQUE
  const codigosNegocio = ['P0001', '45000', '23514', '23505'];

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
  const { tipoDoc, numDoc, nombres, apellidos, fechaNac, sexo, tipoSeguro, telefono, direccion } = req.body;
  try {
    // En PostgreSQL, los parámetros OUT se pasan como null y la propia llamada CALL devuelve el resultado en rows[0]
    const { rows } = await pool.query(
      'CALL sp_registrar_paciente_nuhc($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)',
      [tipoDoc, numDoc, nombres, apellidos, fechaNac, sexo, tipoSeguro, telefono || null, direccion || null, null]
    );

    const nuhcGenerado = rows[0]?.p_nuhc || Object.values(rows[0] || {})[0];

    res.status(201).json({
      ok: true,
      message: 'Paciente registrado correctamente',
      nuhc: nuhcGenerado
    });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

// 3. Reservar cita médica con control de concurrencia y antiduplicidad (SP)
exports.reservarCita = async (req, res) => {
  const { pacienteID, programacionID, canalReserva } = req.body;
  try {
    const { rows } = await pool.query(
      'CALL sp_reservar_cita($1, $2, $3, $4)',
      [Number(pacienteID), Number(programacionID), canalReserva || 'WEB', null]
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