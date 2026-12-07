const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();
const ALLOWED_TYPES = new Set(['NEWS', 'MEAL']);

router.get('/', async (req, res) => {
  try {
    const items = await prisma.favorite.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(items);
  } catch (error) {
    console.error('Erro ao listar favoritos:', error);
    res.status(500).json({ error: 'Erro ao carregar favoritos.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { itemType, itemId, title } = req.body ?? {};
    const type = typeof itemType === 'string' ? itemType.trim().toUpperCase() : '';
    const id = typeof itemId === 'string' ? itemId.trim() : '';
    const cleanTitle = typeof title === 'string' ? title.trim() : '';

    if (!ALLOWED_TYPES.has(type)) {
      return res.status(400).json({ error: 'Tipo inválido. Use NEWS ou MEAL.' });
    }
    if (!id || id.length > 200 || !cleanTitle || cleanTitle.length > 160) {
      return res.status(400).json({ error: 'Identificador e título são obrigatórios.' });
    }

    const existing = await prisma.favorite.findFirst({
      where: { userId: req.userId, itemType: type, itemId: id },
    });
    if (existing) return res.json(existing);

    const favorite = await prisma.favorite.create({
      data: { userId: req.userId, itemType: type, itemId: id, title: cleanTitle },
    });
    res.status(201).json(favorite);
  } catch (error) {
    console.error('Erro ao salvar favorito:', error);
    res.status(500).json({ error: 'Erro ao salvar favorito.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await prisma.favorite.deleteMany({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!result.count) return res.status(404).json({ error: 'Favorito não encontrado.' });
    res.status(204).end();
  } catch (error) {
    console.error('Erro ao remover favorito:', error);
    res.status(500).json({ error: 'Erro ao remover favorito.' });
  }
});

module.exports = router;
