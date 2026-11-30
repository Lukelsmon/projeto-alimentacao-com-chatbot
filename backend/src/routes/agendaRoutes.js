const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();

const MAX_PER_DAY = 20;
const MAX_TITLE = 60;
const MAX_DESCRIPTION = 300;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Converte 'AAAA-MM-DD' em uma data (meia-noite UTC). Retorna null se for inválida.
function parseDay(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  return date;
}

// Refeições de um dia do usuário logado
router.get('/', async (req, res) => {
  try {
    const day = parseDay(req.query.date);
    if (!day) {
      return res.status(400).json({ error: 'Informe a data no formato AAAA-MM-DD.' });
    }

    const items = await prisma.dailyAgenda.findMany({
      where: { userId: req.userId, date: day },
      orderBy: { createdAt: 'asc' },
    });
    res.json(items);
  } catch (error) {
    console.error('Erro ao listar agenda:', error);
    res.status(500).json({ error: 'Erro interno ao carregar a agenda.' });
  }
});

// Nova refeição
router.post('/', async (req, res) => {
  try {
    const { date, mealTitle, description } = req.body ?? {};

    const day = parseDay(date);
    if (!day) {
      return res.status(400).json({ error: 'Data inválida.' });
    }

    const title = typeof mealTitle === 'string' ? mealTitle.trim() : '';
    if (!title || title.length > MAX_TITLE) {
      return res.status(400).json({ error: `O título é obrigatório e deve ter até ${MAX_TITLE} caracteres.` });
    }

    if (description !== undefined && typeof description !== 'string') {
      return res.status(400).json({ error: 'Descrição inválida.' });
    }
    const text = (description ?? '').trim();
    if (text.length > MAX_DESCRIPTION) {
      return res.status(400).json({ error: `A descrição deve ter até ${MAX_DESCRIPTION} caracteres.` });
    }

    const count = await prisma.dailyAgenda.count({ where: { userId: req.userId, date: day } });
    if (count >= MAX_PER_DAY) {
      return res.status(400).json({ error: `Limite de ${MAX_PER_DAY} refeições por dia atingido.` });
    }

    const item = await prisma.dailyAgenda.create({
      data: { userId: req.userId, date: day, mealTitle: title, description: text },
    });
    res.status(201).json(item);
  } catch (error) {
    if (error.code === 'P2003') {
      return res.status(401).json({ error: 'Usuário não encontrado.' });
    }
    console.error('Erro ao criar refeição:', error);
    res.status(500).json({ error: 'Erro interno ao salvar a refeição.' });
  }
});

// Marcar ou desmarcar como concluída
router.patch('/:id', async (req, res) => {
  try {
    const { completed } = req.body ?? {};
    if (typeof completed !== 'boolean') {
      return res.status(400).json({ error: 'Informe completed como verdadeiro ou falso.' });
    }

    const result = await prisma.dailyAgenda.updateMany({
      where: { id: req.params.id, userId: req.userId },
      data: { completed },
    });
    if (result.count === 0) {
      return res.status(404).json({ error: 'Refeição não encontrada.' });
    }

    const item = await prisma.dailyAgenda.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    res.json(item);
  } catch (error) {
    console.error('Erro ao atualizar refeição:', error);
    res.status(500).json({ error: 'Erro interno ao atualizar a refeição.' });
  }
});

// Remover refeição
router.delete('/:id', async (req, res) => {
  try {
    const result = await prisma.dailyAgenda.deleteMany({
      where: { id: req.params.id, userId: req.userId },
    });
    if (result.count === 0) {
      return res.status(404).json({ error: 'Refeição não encontrada.' });
    }
    res.status(204).end();
  } catch (error) {
    console.error('Erro ao remover refeição:', error);
    res.status(500).json({ error: 'Erro interno ao remover a refeição.' });
  }
});

module.exports = router;