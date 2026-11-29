/**
 * Arquivo: frontend/app/diary/page.tsx
 * Função: Diário pessoal do usuário logado, conectado ao backend.
 */

'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AuthError,
  DiaryEntry,
  User,
  fetchDiaryEntries,
  getMe,
  getToken,
  logout,
  saveDiaryEntry,
} from '../services/api';

export default function DiaryPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }

    async function load() {
      try {
        const [me, list] = await Promise.all([getMe(), fetchDiaryEntries()]);
        setUser(me);
        setEntries(list);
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

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    setSaving(true);
    setError(null);
    try {
      const created = await saveDiaryEntry({ title: newTitle, content: newContent });
      setEntries((prev) => [created, ...prev]);
      setNewTitle('');
      setNewContent('');
    } catch (err) {
      if (err instanceof AuthError) {
        router.replace('/login');
        return;
      }
      setError(err instanceof Error ? err.message : 'Erro inesperado');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 py-4 sm:py-8">
      <div className="text-center space-y-2">
        <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight">Diário de Mudanças</h2>
        <p className="text-slate-400 text-xs sm:text-sm">Registre seus sentimentos, evolução e notas diárias.</p>
        {user && (
          <p className="text-xs text-slate-500">
            Conectado como {user.name || user.email}{' '}
            <button onClick={handleLogout} className="text-emerald-400 hover:underline ml-1">
              Sair
            </button>
          </p>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-950/40 border border-red-900 rounded-xl p-3">{error}</p>
      )}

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
            disabled={saving || !user}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-xl transition-all text-sm shadow-md"
          >
            {saving ? 'Salvando...' : 'Salvar no Diário'}
          </button>
        </div>
      </form>

      <div className="space-y-4">
        <h3 className="font-bold text-lg text-slate-200">Seus Registros Anteriores</h3>

        {loading ? (
          <p className="text-slate-500 text-xs sm:text-sm text-center py-6 animate-pulse">Carregando registros...</p>
        ) : entries.length === 0 ? (
          <p className="text-slate-500 text-xs sm:text-sm text-center py-6">Nenhum registro encontrado ainda.</p>
        ) : (
          entries.map((item) => (
            <div key={item.id} className="bg-slate-950 border border-slate-900 rounded-2xl p-4 sm:p-6 space-y-2">
              <div className="flex justify-between items-center">
                <h4 className="font-semibold text-emerald-400 text-sm sm:text-base">{item.title}</h4>
                <span className="text-xs text-slate-500">{new Date(item.date).toLocaleDateString('pt-BR')}</span>
              </div>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">{item.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}