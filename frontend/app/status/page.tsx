/**
 * Arquivo: frontend/app/page.tsx
 * Descrição: Tela principal do projeto de nutrição, integrando o status da API do backend.
 */

'use client';

import { useEffect, useState } from 'react';
import { fetchStatus } from '../services/api';

export default function Home() {
  const [apiStatus, setApiStatus] = useState<{ status: string; message: string; timestamp: string } | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStatus()
      .then((data) => {
        setApiStatus(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black p-6">
      <main className="flex flex-col w-full max-w-2xl bg-white dark:bg-zinc-900 shadow-lg rounded-2xl p-8 border border-zinc-200 dark:border-zinc-800 gap-6">
        
        <div className="flex flex-col gap-2 text-center sm:text-left">
          <span className="text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-400 font-semibold">
            Projeto Full-stack • Nutrição & Diário
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            Painel de Controle e Integração
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Bem-vindo ao sistema modular colaborativo. Abaixo está o status da conexão em tempo real com o backend Express e Prisma.
          </p>
        </div>

        {/* Bloco de Status da API */}
        <div className="flex flex-col p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 gap-2">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Status do Backend (Porta 4000):</span>
          
          {loading && (
            <p className="text-sm text-amber-500 animate-pulse">Conectando ao servidor backend...</p>
          )}

          {error && (
            <p className="text-sm text-red-500">Erro de conexão: {error}. Verifique se o servidor backend está rodando.</p>
          )}

          {apiStatus && (
            <div className="flex flex-col gap-1 text-sm">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{apiStatus.status}</span>
              </div>
              <p className="text-zinc-700 dark:text-zinc-300">{apiStatus.message}</p>
              <span className="text-xs text-zinc-400 mt-1">Sincronizado em: {new Date(apiStatus.timestamp).toLocaleString()}</span>
            </div>
          )}
        </div>

        {/* Atalhos para as outras seções do projeto */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <a href="/diary" className="flex items-center justify-center p-3 rounded-xl bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900 text-sm font-medium hover:opacity-90 transition">
            Ir para o Diário
          </a>
          <a href="/chat" className="flex items-center justify-center p-3 rounded-xl border border-zinc-300 dark:border-zinc-700 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition">
            Chat Nutricional
          </a>
          <a href="/agenda" className="flex items-center justify-center p-3 rounded-xl border border-zinc-300 dark:border-zinc-700 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition">
            Agenda
          </a>
        </div>

      </main>
    </div>
  );
}