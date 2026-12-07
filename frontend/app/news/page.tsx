'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { addFavorite, fetchFavorites, fetchNews, getToken, NewsArticle } from '../services/api';

export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchNews(),
      getToken() ? fetchFavorites() : Promise.resolve([]),
    ]).then(([news, favorites]) => {
      if (!active) return;
      setArticles(news);
      setSavedIds(favorites.filter((f) => f.itemType === 'NEWS').map((f) => f.itemId));
    }).catch((err) => {
      if (active) setError(err instanceof Error ? err.message : 'Erro ao carregar conteúdo.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  async function toggleFavorite(article: NewsArticle) {
    if (!getToken()) {
      setError('Entre na sua conta para salvar favoritos.');
      return;
    }
    try {
      await addFavorite({ itemType: 'NEWS', itemId: article.id, title: article.title });
      setSavedIds((current) => [...new Set([...current, article.id])]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível favoritar.');
    }
  }

  return (
    <section className="max-w-3xl mx-auto py-6 space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">Notícias e leituras</h1>
        <p className="text-sm text-slate-400">
          Conteúdos de fontes institucionais. Consulte a publicação original para informações completas.
        </p>
      </header>

      {error && <p role="alert" className="rounded-xl border border-red-900 bg-red-950/40 p-3 text-sm text-red-300">{error}</p>}
      {loading && <p className="text-slate-400">Carregando conteúdo...</p>}

      {!loading && articles.map((article) => (
        <article key={article.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
          <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-400">
            <span>{article.author} · {article.role}</span>
            <time>{new Date(article.publishedAt).toLocaleDateString('pt-BR')}</time>
          </div>
          <h2 className="text-lg font-semibold text-slate-100">{article.title}</h2>
          <p className="text-sm leading-relaxed text-slate-300">{article.content}</p>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            {article.sourceUrl && (
              <a className="text-emerald-400 hover:underline" href={article.sourceUrl} target="_blank" rel="noreferrer">
                Acessar fonte original
              </a>
            )}
            {getToken() ? (
              <button
                type="button"
                onClick={() => toggleFavorite(article)}
                disabled={savedIds.includes(article.id)}
                className="rounded-lg bg-slate-800 px-3 py-2 text-slate-200 hover:bg-slate-700 disabled:opacity-60"
              >
                {savedIds.includes(article.id) ? '★ Salvo' : '☆ Favoritar'}
              </button>
            ) : (
              <Link href="/login" className="text-emerald-400 hover:underline">Entre para favoritar</Link>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
