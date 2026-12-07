'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthError, Favorite, fetchFavorites, getToken, removeFavorite } from '../services/api';

export default function FavoritesPage() {
  const router = useRouter();
  const [items, setItems] = useState<Favorite[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }
    fetchFavorites().then(setItems).catch((err) => {
      if (err instanceof AuthError) router.replace('/login');
      else setError(err instanceof Error ? err.message : 'Erro ao carregar favoritos.');
    }).finally(() => setLoading(false));
  }, [router]);

  async function handleRemove(id: string) {
    try {
      await removeFavorite(id);
      setItems((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao remover favorito.');
    }
  }

  return (
    <section className="max-w-3xl mx-auto py-6 space-y-5">
      <h1 className="text-2xl font-bold">Meus favoritos</h1>
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      {loading ? <p className="text-slate-400">Carregando...</p> : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-2">
          <p className="text-slate-300">Você ainda não salvou nenhum conteúdo.</p>
          <Link href="/news" className="text-emerald-400 hover:underline">Explorar notícias</Link>
        </div>
      ) : items.map((item) => (
        <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4">
          <div>
            <span className="text-xs text-slate-500">{item.itemType === 'NEWS' ? 'Notícia' : 'Refeição'}</span>
            <h2 className="font-medium text-slate-100">{item.title}</h2>
          </div>
          <button type="button" onClick={() => handleRemove(item.id)} className="text-sm text-red-300 hover:underline">
            Remover
          </button>
        </article>
      ))}
    </section>
  );
}
