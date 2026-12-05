/**
 * Arquivo: backend/scripts/testAI.js
 * Função: testa a integração com a IA direto no terminal, sem subir o servidor.
 * Uso (dentro de backend/): node --env-file=.env scripts/testAI.js [ok|chave|modelo|tempo]
 */

const { askAI, AIError } = require('../src/lib/aiClient');

const scenario = process.argv[2] || 'ok';

// Cenários de erro: alteram o ambiente só nesta execução
if (scenario === 'chave') process.env.GROQ_API_KEY = 'gsk_chave_invalida_para_teste';
if (scenario === 'modelo') process.env.GROQ_MODEL = 'modelo-que-nao-existe';
if (scenario === 'tempo') process.env.GROQ_TIMEOUT_MS = '1';

askAI({
  system: 'Você é um assistente de nutrição. Responda em português do Brasil, em no máximo 2 frases.',
  messages: [{ role: 'user', content: 'Sugira um lanche rápido e saudável.' }],
})
  .then((result) => {
    console.log('Modelo:', result.model);
    console.log('Resposta:', result.text);
    console.log('Tokens:', result.usage);
  })
  .catch((error) => {
    if (error instanceof AIError) {
      console.error('AIError:', error.code, '|', error.message, error.status ? `| HTTP ${error.status}` : '');
    } else {
      console.error('Erro inesperado:', error.message);
    }
    process.exitCode = 1;
  });