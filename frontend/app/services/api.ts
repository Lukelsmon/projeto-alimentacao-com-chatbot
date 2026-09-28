/**
 * Arquivo: frontend/app/services/api.ts
 * Função: Centraliza as requisições HTTP do frontend para o backend Express.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function fetchStatus() {
  const response = await fetch(`${API_BASE_URL}/status`);
  if (!response.ok) throw new Error('Erro ao conectar com o servidor backend');
  return response.json();
}

// Futuras funções de integração modular para a equipe:
export async function fetchUserGoals(userId: string) {
  const response = await fetch(`${API_BASE_URL}/goals/${userId}`);
  if (!response.ok) throw new Error('Erro ao buscar objetivos');
  return response.json();
}

export async function saveDiaryEntry(data: { userId: string; title: string; content: string }) {
  const response = await fetch(`${API_BASE_URL}/diary`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Erro ao salvar anotação no diário');
  return response.json();
}