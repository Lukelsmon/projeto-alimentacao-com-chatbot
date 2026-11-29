/**
 * Arquivo: frontend/app/agenda/page.tsx
 * Função: Agenda nutricional do usuário logado. Mostra um dia por vez e permite
 * planejar, concluir e remover refeições, salvas no banco pelo backend.
 */

'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import AgendaCard from '../components/AgendaCard';
import {
  AgendaItem,
  AuthError,
  createAgendaItem,
  deleteAgendaItem,
  fetchAgenda,
  getToken,
  setAgendaCompleted,
} from '../services/api';

const MEAL_SUGGESTIONS = ['Café da manhã', 'Lanche da manhã', 'Almoço', 'Lanche da tarde', 'Jantar', 'Ceia'];

function toDateString(d: Date) {
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

function shiftDay(dateStr: string, delta: number) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return toDateString(new Date(y, m - 1, d + delta));
}

function formatLong(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

const noopSubscribe = () => () => {};

export default function AgendaPage() {
  const router = useRouter();

  // Só calcula "hoje" no navegador, para não divergir do servidor na hidratação
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const date = chosenDate ?? (mounted ? toDateString(new Date()) : null);

  const [loaded, setLoaded] = useState<{ date: string; items: AgendaItem[] } | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const items = loaded && loaded.date === date ? loaded.items : [];
  const loading = date !== null && loaded?.date !== date;
  const doneCount = items.filter((item) => item.completed).length;

  useEffect(() => {
    if (!date) return;
    if (!getToken()) {
      router.replace('/login');
      return;
    }

    let cancelled = false;
    fetchAgenda(date)
      .then((list) => {
        if (cancelled) return;
        setError(null);
        setLoaded({ date, items: list });
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof AuthError) {
          router.replace('/login');
          return;
        }
        setError(err instanceof Error ? err.message : 'Erro inesperado');
        setLoaded({ date, items: [] });
      });

    return () => {
      cancelled = true;
    };
  }, [date, router]);

  const handleError = (err: unknown) => {
    if (err instanceof AuthError) {
      router.replace('/login');
      return;
    }
    setError(err instanceof Error ? err.message : 'Erro inesperado');
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !title.trim()) return;

    setAdding(true);
    setError(null);
    try {
      const created = await createAgendaItem({ date, mealTitle: title, description });
      setLoaded((prev) =>
        prev && prev.date === date ? { date, items: [...prev.items, created] } : prev
      );
      setTitle('');
      setDescription('');
    } catch (err) {
      handleError(err);
    } finally {
      setAdding(false);
    }
  };

  const handleToggle = async (item: AgendaItem) => {
    setError(null);
    try {
      const updated = await setAgendaCompleted(item.id, !item.completed);
      setLoaded((prev) =>
        prev ? { ...prev, items: prev.items.map((i) => (i.id === updated.id ? updated : i)) } : prev
      );
    } catch (err) {
      handleError(err);
    }
  };

  const handleDelete = async (item: AgendaItem) => {
    setError(null);
    try {
      await deleteAgendaItem(item.id);
      setLoaded((prev) =>
        prev ? { ...prev, items: prev.items.filter((i) => i.id !== item.id) } : prev
      );
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-4 sm:py-8">
      <div className="text-center space-y-2">
        <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight">Agenda Nutricional</h2>
        <p className="text-slate-400 text-xs sm:text-sm">Planeje e acompanhe as refeições de cada dia.</p>
      </div>

      {/* Navegação entre os dias */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => date && setChosenDate(shiftDay(date, -1))}
          disabled={!date}
          className="px-3 py-1.5 rounded-xl text-xs sm:text-sm bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-50"
        >
          Dia anterior
        </button>
        <input
          type="date"
          value={date ?? ''}
          onChange={(e) => e.target.value && setChosenDate(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
        />
        <button
          type="button"
          onClick={() => date && setChosenDate(shiftDay(date, 1))}
          disabled={!date}
          className="px-3 py-1.5 rounded-xl text-xs sm:text-sm bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-50"
        >
          Próximo dia
        </button>
        <button
          type="button"
          onClick={() => setChosenDate(toDateString(new Date()))}
          className="px-3 py-1.5 rounded-xl text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
        >
          Hoje
        </button>
      </div>

      {date && (
        <p className="text-center text-sm sm:text-base font-semibold text-emerald-400 capitalize">
          {formatLong(date)}
        </p>
      )}

      {error && (
        <p className="text-sm text-red-400 bg-red-950/40 border border-red-900 rounded-xl p-3">{error}</p>
      )}

      {/* Refeições do dia */}
      <div className="space-y-3">
        {loading || !date ? (
          <p className="text-slate-500 text-xs sm:text-sm text-center py-6 animate-pulse">Carregando agenda...</p>
        ) : items.length === 0 ? (
          <p className="text-slate-500 text-xs sm:text-sm text-center py-6">
            Nenhuma refeição planejada para este dia.
          </p>
        ) : (
          <>
            <p className="text-xs sm:text-sm text-slate-400 text-center">
              {doneCount} de {items.length} concluídas
            </p>
            {items.map((item) => (
              <AgendaCard
                key={item.id}
                mealTitle={item.mealTitle}
                description={item.description}
                completed={item.completed}
                onToggle={() => handleToggle(item)}
                onDelete={() => handleDelete(item)}
              />
            ))}
          </>
        )}
      </div>

      {/* Nova refeição */}
      <form onSubmit={handleAdd} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4 shadow-sm">
        <h3 className="font-bold text-base text-emerald-400">Adicionar refeição</h3>

        <div className="space-y-3">
          <input
            type="text"
            list="meal-suggestions"
            placeholder="Título (Ex: Almoço)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={60}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-all"
          />
          <datalist id="meal-suggestions">
            {MEAL_SUGGESTIONS.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>

          <textarea
            placeholder="Descrição (opcional). Ex: Frango grelhado, arroz integral e salada"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={300}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-all resize-none"
          />
        </div>

        <div className="text-right">
          <button
            type="submit"
            disabled={adding || !date || !title.trim()}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-xl transition-all text-sm shadow-md"
          >
            {adding ? 'Adicionando...' : 'Adicionar'}
          </button>
        </div>
      </form>
    </div>
  );
}