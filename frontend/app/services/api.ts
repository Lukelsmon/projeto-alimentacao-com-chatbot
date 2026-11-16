const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export interface DiaryEntry {
  id: string;
  userId: string;
  title: string;
  content: string;
  date: string;
}

export async function fetchStatus() {
  const response = await fetch(`${API_BASE_URL}/status`);
  if (!response.ok) throw new Error('Erro ao conectar com o servidor backend');
  return response.json();
}

export async function getDemoUser(): Promise<{ id: string; email: string; name: string | null }> {
  const response = await fetch(`${API_BASE_URL}/users/demo`);
  if (!response.ok) throw new Error('Erro ao obter o usuário');
  return response.json();
}

export async function fetchDiaryEntries(userId: string): Promise<DiaryEntry[]> {
  const response = await fetch(`${API_BASE_URL}/diary/${userId}`);
  if (!response.ok) throw new Error('Erro ao carregar o diário');
  return response.json();
}

export async function saveDiaryEntry(data: { userId: string; title: string; content: string }): Promise<DiaryEntry> {
  const response = await fetch(`${API_BASE_URL}/diary`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Erro ao salvar anotação no diário');
  return response.json();
}