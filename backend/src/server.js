/**
 * Arquivo: backend/src/server.js
 * Descrição: Ponto de entrada do backend Express integrado com as rotas modulares.
 */

const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes/apiRoutes');

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

// Registro das rotas da api
app.use('/api', apiRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Servidor Backend iniciado na porta ${PORT}`);
});