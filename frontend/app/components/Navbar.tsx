/**
 * Arquivo: frontend/app/components/Navbar.tsx
 * Função: Barra de navegação responsiva do app, permitindo alternar 
 * entre as rotas principais (Objetivos, Agenda, Diário e Chat).
 */

'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Objetivos' },
    { href: '/agenda', label: 'Agenda' },
    { href: '/diary', label: 'Diário' },
    { href: '/chat', label: 'Chatbot' },
  ];

  return (
    <nav className="bg-slate-900 border-b border-slate-800 px-4 py-3">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
        {/* Logotipo ou Nome Reservado */}
        <div className="font-bold text-emerald-400 text-base sm:text-lg">
          [NOME_DO_PROJETO_AQUI]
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
        </div>
      </div>
    </nav>
  );
}