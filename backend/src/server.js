/**
 * Arquivo: backend/src/server.js
 * Descrição: Ponto de entrada do backend Express integrado com as rotas modulares.
 */

const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
const apiRoutes = require('./routes/apiRoutes');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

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