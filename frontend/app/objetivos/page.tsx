/**
 * Arquivo: frontend/app/objetivos/page.tsx
 * Função: Menu de objetivos do usuário (de 1 a 3 escolhas), usado para
 * personalizar as respostas do chatbot.
 */

'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthError, GoalsData, fetchGoals, getToken, saveGoals } from '../services/api';

export default function GoalsPage() {
  const router = useRouter();
  const [data, setData] = useState<GoalsData | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }

    async function load() {
      try {
        const result = await fetchGoals();
        setData(result);
        setSelected(result.selected);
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

  const conflictsWithSelection = (key: string) =>
    data?.conflicts.some(
      ([a, b]) => (a === key && selected.includes(b)) || (b === key && selected.includes(a))
    ) ?? false;

  const toggle = (key: string) => {
    setSaved(false);
    setSelected((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]));
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const result = await saveGoals(selected);
      setSelected(result);
      setSaved(true);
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
    <div className="max-w-2xl mx-auto space-y-6 py-4 sm:py-8">
      <div className="text-center space-y-2">
        <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight">Seus Objetivos</h2>
        <p className="text-slate-400 text-xs sm:text-sm">
          Escolha até 3 objetivos. O chatbot usa essas escolhas para personalizar as respostas.
        </p>
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-950/40 border border-red-900 rounded-xl p-3">{error}</p>
      )}

      {loading ? (
        <p className="text-slate-500 text-xs sm:text-sm text-center py-6 animate-pulse">Carregando objetivos...</p>
      ) : (
        data && (
          <>
            <p className="text-center text-xs sm:text-sm text-slate-400">
              {selected.length} de {data.max} escolhidos
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {data.options.map((option) => {
                const active = selected.includes(option.key);
                const limitReached = !active && selected.length >= data.max;
                const conflict = !active && conflictsWithSelection(option.key);
                const blocked = limitReached || conflict;

                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => toggle(option.key)}
                    disabled={blocked}
                    aria-pressed={active}
                    className={`text-left rounded-2xl border p-4 transition-all ${
                      active
                        ? 'border-emerald-500 bg-emerald-950/30'
                        : 'border-slate-800 bg-slate-900 hover:border-slate-700'
                    } ${blocked ? 'opacity-40 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm sm:text-base text-slate-100">{option.label}</span>
                      <span
                        className={`h-4 w-4 rounded-full border ${
                          active ? 'bg-emerald-500 border-emerald-500' : 'border-slate-600'
                        }`}
                      />
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-slate-400">{option.description}</p>
                    {blocked && (
                      <p className="mt-2 text-xs text-amber-400">
                        {limitReached
                          ? 'Limite de objetivos atingido.'
                          : 'Não combina com um objetivo já escolhido.'}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-3">
              {saved && <span className="text-xs sm:text-sm text-emerald-400">Objetivos salvos.</span>}
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || selected.length === 0}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-xl transition-all text-sm shadow-md"
              >
                {saving ? 'Salvando...' : 'Salvar objetivos'}
              </button>
            </div>
          </>
        )
      )}
    </div>
  );
}