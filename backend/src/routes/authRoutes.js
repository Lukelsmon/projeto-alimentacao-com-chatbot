const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const requireAuth = require('../middleware/auth');

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET não definido no backend/.env');
}

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    adultConfirmed: Boolean(user.adultConfirmedAt),
  };
}

function signToken(user) {
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// Cadastro
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, confirmAdult } = req.body ?? {};
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanName = typeof name === 'string' ? name.trim() : '';

    if (!EMAIL_RE.test(cleanEmail)) {
      return res.status(400).json({ error: 'E-mail inválido.' });
    }
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ error: 'A senha deve ter pelo menos 8 caracteres.' });
    }
    if (confirmAdult !== true) {
      return res.status(400).json({ error: 'Confirme que você tem 18 anos ou mais para criar a conta.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email: cleanEmail,
        name: cleanName || null,
        passwordHash,
        adultConfirmedAt: new Date(),
      },
    });

    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'E-mail já cadastrado.' });
    }
    console.error('Erro no cadastro:', error);
    res.status(500).json({ error: 'Erro interno ao cadastrar.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body ?? {};
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!cleanEmail || typeof password !== 'string') {
      return res.status(400).json({ error: 'Informe e-mail e senha.' });
    }

    const user = await prisma.user.findUnique({ where: { email: cleanEmail } });
    const ok = user?.passwordHash && (await bcrypt.compare(password, user.passwordHash));

    if (!ok) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro interno ao entrar.' });
  }
});

// Dados do usuário logado
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) return res.status(401).json({ error: 'Usuário não encontrado.' });
    res.json(publicUser(user));
  } catch (error) {
    console.error('Erro em /me:', error);
    res.status(500).json({ error: 'Erro interno.' });
  }
});

// Confirmação de maioridade (para contas criadas antes da exigência)
router.post('/confirm-adult', requireAuth, async (req, res) => {
  try {
    const current = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!current) return res.status(401).json({ error: 'Usuário não encontrado.' });

    const user = current.adultConfirmedAt
      ? current
      : await prisma.user.update({
          where: { id: req.userId },
          data: { adultConfirmedAt: new Date() },
        });

    res.json(publicUser(user));
  } catch (error) {
    console.error('Erro em /confirm-adult:', error);
    res.status(500).json({ error: 'Erro interno ao confirmar a idade.' });
  }
});

module.exports = router;