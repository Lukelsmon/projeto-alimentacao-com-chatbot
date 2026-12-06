/**
 * Arquivo: frontend/app/chat/page.tsx
 * Função: Tela do chatbot nutricional. Exige login, pede a confirmação de maioridade
 * das contas antigas e conversa com o assistente pelo backend. A conversa fica só na
 * memória da página e não é salva.
 */

'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AdultRequiredError,
  AuthError,
  ChatTurn,
  User,
  confirmAdultAge,
  fetchGoals,
  getMe,
  getToken,
  sendChatMessage,
} from '../services/api';

const MAX_CHARS = 500;
const GREETING =
  'Olá! Sou o assistente do FoodAgenda. Posso dar ideias de refeições e orientações gerais de alimentação, de acordo com os seus objetivos. Como posso ajudar?';

export default function ChatPage() {
  const router = useRouter();
  const boxRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<User | null>(null);
  const [goalLabels, setGoalLabels] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmChecked, setConfirmChecked] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }

    async function load() {
      try {
        const [me, goals] = await Promise.all([getMe(), fetchGoals().catch(() => null)]);
        setUser(me);
        if (goals) {
          const labels = goals.selected
            .map((key) => goals.options.find((option) => option.key === key)?.label)
            .filter((label): label is string => Boolean(label));
          setGoalLabels(labels);
        }
      } catch (err) {
        if (err instanceof AuthError) {
          router.replace('/login');
          return;
        }
        setError(err instanceof Error ? err.message : 'Erro inesperado');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  // Mantém a conversa rolada até a última mensagem
  useEffect(() => {
    const box = boxRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages, sending]);

  const handleConfirmAdult = async () => {
    setConfirming(true);
    setError(null);
    try {
      setUser(await confirmAdultAge());
    } catch (err) {
      if (err instanceof AuthError) {
        router.replace('/login');
        return;
      }
      setError(err instanceof Error ? err.message : 'Erro inesperado');
    } finally {
      setConfirming(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    const history = messages;
    setMessages([...history, { role: 'user', content: text }]);
    setInput('');
    setSending(true);
    setError(null);

    try {
      const reply = await sendChatMessage(text, history);
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      if (err instanceof AuthError) {
        router.replace('/login');
        return;
      }
      // Desfaz a mensagem e devolve o texto à caixa para o usuário reenviar
      setMessages(history);
      setInput(text);
      if (err instanceof AdultRequiredError) {
        setUser((prev) => (prev ? { ...prev, adultConfirmed: false } : prev));
        return;
      }
      setError(err instanceof Error ? err.message : 'Erro inesperado');
    } finally {
      setSending(false);
    }
  };

  const handleReset = () => {
    setMessages([]);
    setInput('');
    setError(null);
  };

  if (loading) {
    return <p className="text-slate-500 text-xs sm:text-sm text-center py-12 animate-pulse">Carregando...</p>;
  }

  return (
    <div className="flex flex-col max-w-2xl mx-auto py-2 sm:py-4 gap-4">
      <div className="text-center space-y-1">
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Chatbot Nutricional</h2>
        {goalLabels.length > 0 ? (
          <p className="text-slate-400 text-xs sm:text-sm">Personalizado para: {goalLabels.join(', ')}</p>
        ) : (
          <p className="text-slate-400 text-xs sm:text-sm">
            Você ainda não escolheu objetivos.{' '}
            <Link href="/objetivos" className="text-emerald-400 hover:underline">
              Escolha na tela Objetivos
            </Link>{' '}
            para respostas personalizadas.
          </p>
        )}
      </div>

      <p className="text-xs text-slate-400 bg-slate-900 border border-slate-800 rounded-xl p-3">
        O assistente não substitui nutricionista nem médico. Suas mensagens são enviadas a um serviço externo de IA para
        gerar a resposta, então evite informar dados pessoais.
      </p>

      {error && (
        <p className="text-sm text-red-400 bg-red-950/40 border border-red-900 rounded-xl p-3">{error}</p>
      )}

      {user && !user.adultConfirmed ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4">
          <h3 className="font-bold text-base text-emerald-400">Confirmação de idade</h3>
          <p className="text-xs sm:text-sm text-slate-300">
            O FoodAgenda é para maiores de 18 anos. Para usar o chatbot, confirme a sua idade.
          </p>
          <label className="flex items-start gap-2 text-xs sm:text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmChecked}
              onChange={(e) => setConfirmChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-emerald-500"
            />
            <span>Confirmo que tenho 18 anos ou mais.</span>
          </label>
          <button
            type="button"
            onClick={handleConfirmAdult}
            disabled={!confirmChecked || confirming}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-xl transition-all text-sm shadow-md"
          >
            {confirming ? 'Confirmando...' : 'Confirmar e continuar'}
          </button>
        </div>
      ) : (
        <>
          <div
            ref={boxRef}
            className="h-[22rem] sm:h-[26rem] bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 overflow-y-auto space-y-4 shadow-inner"
          >
            <div className="flex justify-start">
              <div className="max-w-[85%] sm:max-w-[75%] p-3.5 rounded-2xl rounded-bl-none text-xs sm:text-sm leading-relaxed bg-slate-950 border border-slate-800 text-slate-200 whitespace-pre-wrap break-words">
                {GREETING}
              </div>
            </div>

            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] sm:max-w-[75%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words ${
                    msg.role === 'user'
                      ? 'bg-emerald-600 text-white rounded-br-none'
                      : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-bl-none'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="p-3.5 rounded-2xl rounded-bl-none text-xs sm:text-sm bg-slate-950 border border-slate-800 text-slate-400 animate-pulse">
                  Digitando...
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Digite sua dúvida sobre alimentação..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={MAX_CHARS}
                disabled={sending}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-all shadow-sm disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium px-5 sm:px-6 py-3 rounded-xl transition-all text-xs sm:text-sm shadow-md shrink-0"
              >
                Enviar
              </button>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                {input.length}/{MAX_CHARS}
              </span>
              {messages.length > 0 && !sending && (
                <button type="button" onClick={handleReset} className="text-emerald-400 hover:underline">
                  Nova conversa
                </button>
              )}
            </div>
          </form>
        </>
      )}
    </div>
  );
}