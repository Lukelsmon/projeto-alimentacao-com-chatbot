const express = require('express');
const prisma = require('../lib/prisma');
const requireAuth = require('../middleware/auth');
const authRoutes = require('./authRoutes');
const goalRoutes = require('./goalRoutes');
const agendaRoutes = require('./agendaRoutes');
const chatRoutes = require('./chatRoutes');
const favoriteRoutes = require('./favoriteRoutes');
const newsRoutes = require('./newsRoutes');

const router = express.Router();

// Status do servidor (público)
router.get('/status', (req, res) => {
  res.json({
    status: 'Online',
    message: 'Backend rodando perfeitamente e API conectada com sucesso!',
    timestamp: new Date(),
  });
});

// Cadastro, login e /me
router.use('/auth', authRoutes);
router.use('/goals', requireAuth, goalRoutes);
router.use('/agenda', requireAuth, agendaRoutes);
router.use('/chat', requireAuth, chatRoutes);
router.use('/favorites', requireAuth, favoriteRoutes);
router.use('/news', newsRoutes);

// Listar anotações do usuário logado
router.get('/diary', requireAuth, async (req, res) => {
  try {
    const entries = await prisma.diaryEntry.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'desc' },
    });
    res.json(entries);
  } catch (error) {
    console.error('Erro ao listar diário:', error);
    res.status(500).json({ error: 'Erro interno ao listar o diário.' });
  }
});

// Salvar nova anotação do usuário logado
router.post('/diary', requireAuth, async (req, res) => {
  try {
    const { title, content } = req.body ?? {};

    if (typeof title !== 'string' || typeof content !== 'string' || !title.trim() || !content.trim()) {
      return res.status(400).json({ error: 'title e content são obrigatórios.' });
    }

    const entry = await prisma.diaryEntry.create({
      data: { userId: req.userId, title: title.trim(), content: content.trim() },
    });

    res.status(201).json(entry);
  } catch (error) {
    if (error.code === 'P2003') {
      return res.status(401).json({ error: 'Usuário não encontrado.' });
    }
    console.error('Erro ao salvar no diário:', error);
    res.status(500).json({ error: 'Erro interno ao salvar no diário.' });
  }
});

module.exports = router;