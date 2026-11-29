/**
 * Arquivo: frontend/app/page.tsx
 * Função: Página inicial. Redireciona para o login ou para os objetivos,
 * conforme o usuário esteja logado ou não.
 */

'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getToken } from './services/api';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace(getToken() ? '/objetivos' : '/login');
  }, [router]);

  return <p className="text-center text-slate-500 text-sm py-12 animate-pulse">Carregando...</p>;
}