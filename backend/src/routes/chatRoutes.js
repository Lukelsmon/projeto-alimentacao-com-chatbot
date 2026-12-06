/**
 * Arquivo: backend/src/routes/chatRoutes.js
 * Função: rota do chatbot nutricional. Exige login e maioridade confirmada, aplica
 * limites de uso e conversa com a IA pelo aiClient. Não registra o texto das conversas.
 */

const express = require('express');
const prisma = require('../lib/prisma');
const { askAI, AIError } = require('../lib/aiClient');
const { buildSystemPrompt, sanitizeConversation } = require('../lib/chatPrompt');

const router = express.Router();

// Limites. A cota gratuita da Groq é pequena e vale para a organização inteira.
const USER_PER_MINUTE = 5;
const USER_PER_DAY = 60;
const ALL_PER_MINUTE = 8;
const MAX_REPLY_TOKENS = 500;

// Limitador em memória: zera quando o backend reinicia e vale para uma única instância.
function createLimiter(max, windowMs) {
  const hits = new Map();
  const recent = (key, now) => (hits.get(key) || []).filter((t) => now - t < windowMs);

  return {
    // Segundos até poder enviar de novo (0 se já pode)
    wait(key) {
      const now = Date.now();
      const list = recent(key, now);
      return list.length >= max ? Math.max(1, Math.ceil((list[0] + windowMs - now) / 1000)) : 0;
    },
    hit(key) {
      const now = Date.now();
      const list = recent(key, now);
      list.push(now);
      hits.set(key, list);
      if (hits.size > 1000) {
        for (const [k, v] of hits) {
          if (!v.some((t) => now - t < windowMs)) hits.delete(k);
        }
      }
    },
  };
}

const userMinute = createLimiter(USER_PER_MINUTE, 60 * 1000);
const userDay = createLimiter(USER_PER_DAY, 24 * 60 * 60 * 1000);
const allMinute = createLimiter(ALL_PER_MINUTE, 60 * 1000);
const inFlight = new Set();

// Falhas da IA viram mensagens amigáveis. O detalhe técnico fica só no log do servidor.
const UNAVAILABLE = { status: 503, error: 'O assistente está indisponível no momento.' };
const TRY_AGAIN = { status: 502, error: 'Não consegui responder agora. Tente novamente.' };
const AI_FAILURES = {
  RATE_LIMIT: { status: 429, error: 'O assistente está com muitas solicitações agora. Tente novamente em instantes.' },
  TIMEOUT: { status: 504, error: 'O assistente demorou para responder. Tente novamente.' },
  NOT_CONFIGURED: UNAVAILABLE,
  AUTH: UNAVAILABLE,
  BAD_REQUEST: UNAVAILABLE,
  BAD_INPUT: UNAVAILABLE,
  PROVIDER: TRY_AGAIN,
  NETWORK: TRY_AGAIN,
  EMPTY: TRY_AGAIN,
};

router.post('/', async (req, res) => {
  const userId = req.userId;
  let locked = false;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { adultConfirmedAt: true },
    });
    if (!user) {
      return res.status(401).json({ error: 'Usuário não encontrado.' });
    }
    if (!user.adultConfirmedAt) {
      return res.status(403).json({
        code: 'ADULT_REQUIRED',
        error: 'Confirme que você tem 18 anos ou mais para usar o chatbot.',
      });
    }

    const conversation = sanitizeConversation(req.body?.history, req.body?.message);
    if (conversation.error) {
      return res.status(400).json({ error: conversation.error });
    }

    if (inFlight.has(userId)) {
      return res.status(429).json({ error: 'Aguarde a resposta anterior antes de enviar outra mensagem.' });
    }

    const wait = Math.max(userMinute.wait(userId), userDay.wait(userId), allMinute.wait('all'));
    if (wait > 0) {
      res.set('Retry-After', String(wait));
      return res.status(429).json({
        error: `Muitas mensagens em pouco tempo. Tente novamente em ${wait} segundos.`,
        retryAfter: wait,
      });
    }

    userMinute.hit(userId);
    userDay.hit(userId);
    allMinute.hit('all');
    inFlight.add(userId);
    locked = true;

    // Só os objetivos vão para a IA. O diário nunca é enviado.
    const rows = await prisma.userGoal.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });

    const result = await askAI({
      system: buildSystemPrompt({ goals: rows.map((row) => row.goalName) }),
      messages: conversation.messages,
      maxTokens: MAX_REPLY_TOKENS,
    });

    res.json({ reply: result.text });
  } catch (error) {
    if (error instanceof AIError) {
      console.error('Falha da IA no chat:', error.code, error.status ?? '', error.message);
      const failure = AI_FAILURES[error.code] || TRY_AGAIN;
      if (error.retryAfter) res.set('Retry-After', String(error.retryAfter));
      return res.status(failure.status).json({ error: failure.error });
    }
    console.error('Erro no chat:', error.message);
    res.status(500).json({ error: 'Erro interno no chat.' });
  } finally {
    if (locked) inFlight.delete(userId);
  }
});

module.exports = router;