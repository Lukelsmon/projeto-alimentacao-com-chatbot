/**
 * Arquivo: frontend/app/diary/page.tsx
 * Função: Tela do Diário Pessoal. Permite ao usuário registrar e visualizar
 * suas anotações diárias de mudanças e evolução de forma limpa e responsiva.
 */

'use client';
import { useState } from 'react';

interface DiaryEntry {
  id: string;
  title: string;
  content: string;
  date: string;
}

export default function DiaryPage() {
  const [entries, setEntries] = useState<DiaryEntry[]>([
    {
      id: '1',
      title: 'Primeiro Dia de Foco',
      content: 'Consegui seguir todas as refeições sugeridas e me senti com mais energia.',
      date: '26/09/2026'
    }
  ]);

  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  // Função para adicionar uma nova anotação ao diário
  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const newEntry: DiaryEntry = {
      id: Date.now().toString(),
      title: newTitle,
      content: newContent,
      date: new Date().toLocaleDateString('pt-BR')
    };

    setEntries([newEntry, ...entries]);
    setNewTitle('');
    setNewContent('');
  };

  return (
    <div className="space-y-6 py-4 sm:py-8">
      <div className="text-center space-y-2">
        <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight">Diário de Mudanças</h2>
        <p className="text-slate-400 text-xs sm:text-sm">Registre seus sentimentos, evolução e notas diárias.</p>
      </div>

      {/* Formulário para Nova Anotação */}
      <form onSubmit={handleAddEntry} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4 shadow-sm">
        <h3 className="font-bold text-base text-emerald-400">Nova Anotação</h3>
        
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Título do registro (Ex: Minha evolução hoje)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-all"
          />

          <textarea
            placeholder="Escreva como foi seu dia, dificuldades ou conquistas..."
            rows={3}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-all resize-none"
          />
        </div>

        <div className="text-right">
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-6 py-2.5 rounded-xl transition-all text-sm shadow-md"
          >
            Salvar no Diário
          </button>
        </div>
      </form>

      {/* Listagem de Anotações Anteriores */}
      <div className="space-y-4">
        <h3 className="font-bold text-lg text-slate-200">Seus Registros Anteriores</h3>
        
        {entries.length === 0 ? (
          <p className="text-slate-500 text-xs sm:text-sm text-center py-6">Nenhum registro encontrado ainda.</p>
        ) : (
          entries.map((item) => (
            <div key={item.id} className="bg-slate-950 border border-slate-900 rounded-2xl p-4 sm:p-6 space-y-2">
              <div className="flex justify-between items-center">
                <h4 className="font-semibold text-emerald-400 text-sm sm:text-base">{item.title}</h4>
                <span className="text-xs text-slate-500">{item.date}</span>
              </div>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">{item.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}