const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();

// Leituras institucionais iniciais. São referências, não recomendações clínicas.
const curatedArticles = [
  {
    id: 'ms-guia-alimentar',
    title: 'Guias Alimentares do Ministério da Saúde',
    author: 'Ministério da Saúde',
    role: 'Fonte institucional',
    content: 'Materiais oficiais com orientações sobre escolhas, combinações, preparo e consumo de alimentos, considerando também a cultura e a realidade da população brasileira.',
    sourceUrl: 'https://www.gov.br/saude/pt-br/composicao/saps/promocao-da-saude/guias-alimentares',
    publishedAt: '2026-12-07T12:00:00.000Z',
  },
  {
    id: 'who-healthy-diet',
    title: 'Healthy diet: orientações da Organização Mundial da Saúde',
    author: 'Organização Mundial da Saúde',
    role: 'Fonte institucional',
    content: 'A OMS apresenta princípios gerais de adequação, equilíbrio, moderação e diversidade para uma alimentação saudável. O conteúdo varia conforme características individuais e contexto cultural.',
    sourceUrl: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
    publishedAt: '2026-01-26T12:00:00.000Z',
  },
  {
    id: 'ms-prevencao-doencas',
    title: 'Alimentação saudável e prevenção de doenças crônicas',
    author: 'Ministério da Saúde',
    role: 'Notícia institucional',
    content: 'Notícia sobre a importância do Guia Alimentar para a População Brasileira e estratégias de promoção de práticas alimentares saudáveis.',
    sourceUrl: 'https://www.gov.br/saude/pt-br/assuntos/noticias/2024/agosto/alimentacao-saudavel-a-chave-para-a-prevencao-de-doencas-cronicas-nao-transmissiveis/',
    publishedAt: '2024-08-20T12:00:00.000Z',
  },
];

router.get('/', async (_req, res) => {
  try {
    const saved = await prisma.newsArticle.findMany({
      orderBy: { publishedAt: 'desc' },
      take: 50,
    });

    // Enquanto o banco não tiver artigos cadastrados, exibe fontes institucionais.
    res.json(saved.length ? saved : curatedArticles);
  } catch (error) {
    console.error('Erro ao carregar notícias:', error);
    res.status(500).json({ error: 'Não foi possível carregar as notícias.' });
  }
});

module.exports = router;
