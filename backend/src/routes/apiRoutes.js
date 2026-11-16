const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();

// Status do servidor
router.get('/status', (req, res) => {
  res.json({
    status: 'Online',
    message: 'Backend rodando perfeitamente e API conectada com sucesso!',
    timestamp: new Date(),
  });
});

// Usuário de demonstração (temporário, até existir login)
router.get('/users/demo', async (req, res) => {
  try {
    const user = await prisma.user.upsert({
      where: { email: 'demo@foodagenda.com' },
      update: {},
      create: { email: 'demo@foodagenda.com', name: 'Usuário Demo' },
    });
    res.json(user);
  } catch (error) {
    console.error('Erro ao obter usuário demo:', error);
    res.status(500).json({ error: 'Erro interno ao obter usuário.' });
  }
});

// Listar anotações do diário de um usuário
router.get('/diary/:userId', async (req, res) => {
  try {
    const entries = await prisma.diaryEntry.findMany({
      where: { userId: req.params.userId },
      orderBy: { date: 'desc' },
    });
    res.json(entries);
  } catch (error) {
    console.error('Erro ao listar diário:', error);
    res.status(500).json({ error: 'Erro interno ao listar o diário.' });
  }
});

// Salvar nova anotação
router.post('/diary', async (req, res) => {
  try {
    const { userId, title, content } = req.body;

    if (!userId || !title?.trim() || !content?.trim()) {
      return res.status(400).json({ error: 'userId, title e content são obrigatórios.' });
    }

    const entry = await prisma.diaryEntry.create({
      data: { userId, title: title.trim(), content: content.trim() },
    });

    res.status(201).json(entry);
  } catch (error) {
    if (error.code === 'P2003') {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }
    console.error('Erro ao salvar no diário:', error);
    res.status(500).json({ error: 'Erro interno ao salvar no diário.' });
  }
});

module.exports = router;