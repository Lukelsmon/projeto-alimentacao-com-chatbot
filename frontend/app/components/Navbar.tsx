/**
 * Arquivo: frontend/app/components/Navbar.tsx
 * Função: Barra de navegação responsiva. Mostra as rotas principais e o botão
 * Sair para quem está logado, e os botões Entrar e Cadastrar para quem não está.
 */

'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSyncExternalStore } from 'react';
import { getToken, logout } from '../services/api';

// Reage a logins e logouts feitos em outras abas
function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const loggedIn = useSyncExternalStore(
    subscribe,
    () => getToken() !== null,
    () => false
  );

  const privateLinks = [
    { href: '/objetivos', label: 'Objetivos' },
    { href: '/agenda', label: 'Agenda' },
    { href: '/diary', label: 'Diário' },
    { href: '/chat', label: 'Chatbot' },
    { href: '/news', label: 'Notícias' },
    { href: '/favorites', label: 'Favoritos' },
    { href: '/notifications', label: 'Lembretes' },
  ];

  const publicLinks = [
    { href: '/news', label: 'Notícias' },
    { href: '/login', label: 'Entrar' },
    { href: '/register', label: 'Cadastrar' },
  ];

  const navLinks = loggedIn ? privateLinks : publicLinks;

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-800 px-4 py-3">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
        {/* Logotipo ou Nome Reservado */}
        <div className="font-bold text-emerald-400 text-base sm:text-lg">
          FoodAgenda
        </div>

        {/* Links de Navegação Adaptáveis */}
        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          {loggedIn && (
            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all bg-slate-950 text-slate-400 hover:text-red-300 hover:bg-slate-800"
            >
              Sair
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}