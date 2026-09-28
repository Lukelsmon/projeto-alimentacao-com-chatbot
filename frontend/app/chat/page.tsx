/**
 * Arquivo: frontend/app/chat/page.tsx
 * Função: Tela do Chatbot Nutricional. Interface de mensagens interativa
 * onde o usuário pode tirar dúvidas sobre sua dieta, rotina e objetivos.
 */

'use int'; // Nota: certifique-se de usar 'use client' no topo
'use client';
import { useState } from 'react';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'bot',
      text: 'Olá! Sou seu assistente de nutrição e rotina. Como posso te ajudar com seus objetivos hoje?'
    }
  ]);
  const [inputText, setInputText] = useState('');

  // Função para enviar mensagem no chat
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: inputText
    };

    // Simulação de resposta inteligente do Chatbot com base nas regras do app
    const botReply: Message = {
      id: (Date.now() + 1).toString(),
      sender: 'bot',
      text: `Recebi sua dúvida: "${inputText}". Estou ajustando recomendações com base nos seus objetivos para manter sua rotina em dia!`
    };

    setMessages(prev => [...prev, userMsg, botReply]);
    setInputText('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] max-w-2xl mx-auto py-2 sm:py-4">
      <div className="text-center pb-4 space-y-1">
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Chatbot Inteligente</h2>
        <p className="text-slate-400 text-xs sm:text-sm">Tire dúvidas sobre sua dieta e acompanhe orientações em tempo real.</p>
      </div>

      {/* Caixa de Mensagens do Chat */}
      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 overflow-y-auto space-y-4 shadow-inner">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] sm:max-w-[70%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-emerald-600 text-white rounded-br-none'
                  : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-bl-none shadow-sm'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      {/* Barra de Digitação */}
      <form onSubmit={handleSendMessage} className="mt-4 flex gap-2">
        <input
          type="text"
          placeholder="Digite sua dúvida nutricional..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-all shadow-sm"
        />
        <button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-5 sm:px-6 py-3 rounded-xl transition-all text-xs sm:text-sm shadow-md shrink-0"
        >
          Enviar
        </button>
      </form>
    </div>
  );
}