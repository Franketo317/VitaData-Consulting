const express = require('express');
const cors = require('cors');
require('dotenv').config();

const saludRoutes = require('./src/routes/saludRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas de la API
app.use('/api', saludRoutes);

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ ok: false, error: 'Endpoint no encontrado' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor Backend HealthSync activo en http://localhost:${PORT}`);
});