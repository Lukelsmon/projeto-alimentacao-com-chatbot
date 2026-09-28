/**
 * Arquivo: frontend/app/layout.tsx
 * Função: Layout raiz com fontes Geist, Navbar responsiva e suporte a Dark Mode.
 */

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "[NOME_DO_PROJETO_AQUI]",
  description: "Aplicativo de nutrição, agenda e diário pessoal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100">
        {/* Barra de Navegação Superior */}
        <Navbar />

        {/* Conteúdo Dinâmico das Páginas */}
        <main className="max-w-4xl w-full mx-auto p-4 sm:p-6 flex-1">
          {children}
        </main>

        <footer className="p-4 border-t border-slate-900 text-center text-xs text-slate-600">
          Arquitetura Desacoplada e Modular — Pronto para Trabalho em Equipe
        </footer>
      </body>
    </html>
  );
}