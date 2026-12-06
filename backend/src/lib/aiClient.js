/**
 * Arquivo: backend/src/lib/aiClient.js
 * Função: único ponto de contato com o provedor de IA (Groq). Recebe as instruções
 * e a conversa e devolve o texto da resposta. Se o provedor mudar, só este arquivo muda.
 *
 * Variáveis do backend/.env:
 *   GROQ_API_KEY      chave da API (obrigatória)
 *   GROQ_MODEL        modelo, padrão openai/gpt-oss-20b
 *   GROQ_TIMEOUT_MS   tempo máximo de espera, padrão 20000
 *
 * Segurança: este arquivo nunca registra a chave nem o texto das conversas. As mensagens
 * de AIError servem para o log do servidor e NÃO devem ser enviadas ao usuário.
 */

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-oss-20b';
const DEFAULT_TIMEOUT_MS = 20000;
const DEFAULT_MAX_TOKENS = 700;

// code: NOT_CONFIGURED | BAD_INPUT | RATE_LIMIT | AUTH | BAD_REQUEST | PROVIDER | TIMEOUT | NETWORK | EMPTY
class AIError extends Error {
  constructor(code, message, { status, retryAfter } = {}) {
    super(message);
    this.name = 'AIError';
    this.code = code;
    this.status = status;
    this.retryAfter = retryAfter; // segundos, quando o provedor informa
  }
}

function isValidMessage(message) {
  return (
    message &&
    (message.role === 'user' || message.role === 'assistant') &&
    typeof message.content === 'string' &&
    message.content.trim().length > 0
  );
}

async function toProviderError(response) {
  const status = response.status;
  const retryAfter = Number(response.headers.get('retry-after')) || undefined;

  if (status === 429) {
    return new AIError('RATE_LIMIT', 'Limite de uso do provedor de IA atingido.', { status, retryAfter });
  }
  if (status === 401 || status === 403) {
    return new AIError('AUTH', 'Chave da IA inválida ou sem permissão (confira GROQ_API_KEY).', { status });
  }
  if (status === 400 || status === 404) {
    let detail = '';
    try {
      const data = await response.json();
      detail = String(data?.error?.message || '').slice(0, 200);
    } catch {
      // corpo sem JSON: segue sem detalhe
    }
    return new AIError('BAD_REQUEST', `Requisição recusada pelo provedor (confira GROQ_MODEL). ${detail}`.trim(), { status });
  }
  return new AIError('PROVIDER', 'O provedor de IA está indisponível no momento.', { status });
}

async function askAI({ system, messages, maxTokens = DEFAULT_MAX_TOKENS }) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new AIError('NOT_CONFIGURED', 'GROQ_API_KEY não definida no backend/.env');
  }

  if (
    typeof system !== 'string' ||
    !system.trim() ||
    !Array.isArray(messages) ||
    messages.length === 0 ||
    !messages.every(isValidMessage)
  ) {
    throw new AIError('BAD_INPUT', 'Instruções ou mensagens inválidas.');
  }

  const model = process.env.GROQ_MODEL || DEFAULT_MODEL;
  const timeoutMs = Number(process.env.GROQ_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;

  const body = {
    model,
    messages: [{ role: 'system', content: system }, ...messages],
    temperature: 0.5,
    max_completion_tokens: Math.min(Math.max(Number(maxTokens) || DEFAULT_MAX_TOKENS, 50), 2000),
  };

  // Estes parâmetros só existem nos modelos GPT-OSS. Os tokens de raciocínio também contam no limite.
  if (model.startsWith('openai/gpt-oss')) {
    body.reasoning_effort = 'low';
    body.include_reasoning = false;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw await toProviderError(response);
    }

    const data = await response.json();
    const choice = data?.choices?.[0];
    const text = typeof choice?.message?.content === 'string' ? choice.message.content.trim() : '';

    if (!text) {
      throw new AIError(
        'EMPTY',
        choice?.finish_reason === 'length'
          ? 'A resposta foi cortada antes de terminar (aumente maxTokens).'
          : 'O provedor devolveu uma resposta vazia.'
      );
    }

    return {
      text,
      model: data.model || model,
      finishReason: choice.finish_reason,
      usage: data.usage,
    };
  } catch (error) {
    if (error instanceof AIError) throw error;
    if (error.name === 'AbortError') {
      throw new AIError('TIMEOUT', 'O provedor de IA demorou demais para responder.');
    }
    throw new AIError('NETWORK', 'Falha de rede ao contatar o provedor de IA.');
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { askAI, AIError };