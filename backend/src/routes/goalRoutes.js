const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();

const MAX_GOALS = 3;

// Opções oferecidas ao usuário. A chave é o que fica salvo no banco.
const GOAL_OPTIONS = [
  { key: 'DIETA', label: 'Dieta', description: 'Emagrecer com alimentação equilibrada e controle de calorias.' },
  { key: 'GANHO_DE_PESO', label: 'Ganho de peso', description: 'Ganhar peso de forma saudável, com mais calorias e nutrientes.' },
  { key: 'MUSCULACAO', label: 'Musculação', description: 'Ganhar massa muscular, com foco em proteínas e treino.' },
  { key: 'SAUDE_GERAL', label: 'Saúde geral', description: 'Manter uma alimentação equilibrada no dia a dia.' },
];

// Objetivos que se contradizem e não podem ser escolhidos juntos
const CONFLICTS = [['DIETA', 'GANHO_DE_PESO']];

const VALID_KEYS = GOAL_OPTIONS.map((option) => option.key);
const labelOf = (key) => GOAL_OPTIONS.find((option) => option.key === key).label;

// Opções, limite e objetivos escolhidos pelo usuário logado
router.get('/', async (req, res) => {
  try {
    const rows = await prisma.userGoal.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'asc' },
    });
    const selected = rows.map((row) => row.goalName).filter((key) => VALID_KEYS.includes(key));

    res.json({ options: GOAL_OPTIONS, max: MAX_GOALS, conflicts: CONFLICTS, selected });
  } catch (error) {
    console.error('Erro ao listar objetivos:', error);
    res.status(500).json({ error: 'Erro interno ao carregar os objetivos.' });
  }
});

// Substitui os objetivos do usuário logado
router.put('/', async (req, res) => {
  try {
    const { goals } = req.body ?? {};

    if (!Array.isArray(goals) || goals.some((goal) => typeof goal !== 'string')) {
      return res.status(400).json({ error: 'Envie a lista de objetivos.' });
    }

    const unique = [...new Set(goals)];

    if (unique.some((goal) => !VALID_KEYS.includes(goal))) {
      return res.status(400).json({ error: 'Objetivo inválido.' });
    }
    if (unique.length < 1 || unique.length > MAX_GOALS) {
      return res.status(400).json({ error: `Escolha de 1 a ${MAX_GOALS} objetivos.` });
    }

    const conflict = CONFLICTS.find(([a, b]) => unique.includes(a) && unique.includes(b));
    if (conflict) {
      return res.status(400).json({
        error: `${labelOf(conflict[0])} e ${labelOf(conflict[1])} não podem ser escolhidos juntos.`,
      });
    }

    await prisma.$transaction([
      prisma.userGoal.deleteMany({ where: { userId: req.userId } }),
      prisma.userGoal.createMany({
        data: unique.map((goalName) => ({ userId: req.userId, goalName })),
      }),
    ]);

    res.json({ selected: unique });
  } catch (error) {
    if (error.code === 'P2003') {
      return res.status(401).json({ error: 'Usuário não encontrado.' });
    }
    console.error('Erro ao salvar objetivos:', error);
    res.status(500).json({ error: 'Erro interno ao salvar os objetivos.' });
  }
});

module.exports = router;
