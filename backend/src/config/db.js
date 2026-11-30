const { Pool, types } = require('pg');
require('dotenv').config();

// Devuelve fechas (DATE, OID 1082) como 'YYYY-MM-DD' limpias sin desfase horario, igual que dateStrings en MySQL
types.setTypeParser(1082, (val) => val);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10, // Equivalente a connectionLimit: 10
  ssl: {
    rejectUnauthorized: false, // Obligatorio para Neon
  },
});

module.exports = pool;