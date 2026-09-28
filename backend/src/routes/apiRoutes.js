/**
 * Arquivo: backend/src/routes/apiRoutes.js
 * Descrição: Define as rotas da API REST para comunicação com o frontend utilizando o Prisma.
 */

const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

// Instanciação segura do Prisma com o driver adapter
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// Rota de status do servidor
router.get('/status', (req, res) => {
  res.json({ 
    status: 'Online', 
    message: 'Backend rodando perfeitamente e API conectada com sucesso!',
    timestamp: new Date()
  });
});

// Rota para salvamento real no diário via banco de dados
router.post('/diary', async (req, res) => {
  try {
    const { userId, title, content } = req.body;
    
    // Persistência real no PostgreSQL respeitando a relação com o User
    const newEntry = await prisma.diaryEntry.create({
      data: {
        userId,
        title,
        content,
      },
    });

    res.status(201).json({
      message: 'Anotacao salva com sucesso no banco de dados.',
      entry: newEntry
    });
  } catch (error) {
    console.error('Erro ao salvar no diário:', error);
    res.status(500).json({ error: 'Erro interno ao salvar no diario.' });
  }
});

module.exports = router;