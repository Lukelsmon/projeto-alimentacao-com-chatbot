const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
const TOKEN_KEY = 'foodagenda_token';

export interface User {
  id: string;
  email: string;
  name: string | null;
  adultConfirmed: boolean;
}

export interface DiaryEntry {
  id: string;
  userId: string;
  title: string;
  content: string;
  date: string;
}

export class AuthError extends Error {}

// Token da sessão
export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
}

async function errorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data = await response.json();
    return data.error || fallback;
  } catch {
    return fallback;
  }
}

// Requisição com o token da sessão. Se o backend responder 401, encerra a sessão.
async function authFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (response.status === 401) {
    logout();
    throw new AuthError('Sessão expirada. Entre novamente.');
  }
  return response;
}

export async function fetchStatus() {
  const response = await fetch(`${API_BASE_URL}/status`);
  if (!response.ok) throw new Error('Erro ao conectar com o servidor backend');
  return response.json();
}

// Autenticação
export async function register(data: { name: string; email: string; password: string; confirmAdult: boolean }): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await errorMessage(response, 'Erro ao cadastrar'));
  const result = await response.json();
  setToken(result.token);
  return result.user;
}

export async function login(email: string, password: string): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) throw new Error(await errorMessage(response, 'Erro ao entrar'));
  const result = await response.json();
  setToken(result.token);
  return result.user;
}

export async function getMe(): Promise<User> {
  const response = await authFetch('/auth/me');
  if (!response.ok) throw new Error('Erro ao carregar o usuário');
  return response.json();
}

// Diário (do usuário logado)
export async function fetchDiaryEntries(): Promise<DiaryEntry[]> {
  const response = await authFetch('/diary');
  if (!response.ok) throw new Error('Erro ao carregar o diário');
  return response.json();
}

export async function saveDiaryEntry(data: { title: string; content: string }): Promise<DiaryEntry> {
  const response = await authFetch('/diary', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await errorMessage(response, 'Erro ao salvar anotação no diário'));
  return response.json();
}

// Objetivos
export interface GoalOption {
  key: string;
  label: string;
  description: string;
}

export interface GoalsData {
  options: GoalOption[];
  max: number;
  conflicts: string[][];
  selected: string[];
}

export async function fetchGoals(): Promise<GoalsData> {
  const response = await authFetch('/goals');
  if (!response.ok) throw new Error('Erro ao carregar os objetivos');
  return response.json();
}

export async function saveGoals(goals: string[]): Promise<string[]> {
  const response = await authFetch('/goals', {
    method: 'PUT',
    body: JSON.stringify({ goals }),
  });
  if (!response.ok) throw new Error(await errorMessage(response, 'Erro ao salvar os objetivos'));
  const data = await response.json();
  return data.selected;
}

// Agenda
export interface AgendaItem {
  id: string;
  userId: string;
  date: string;
  mealTitle: string;
  description: string;
  completed: boolean;
  createdAt: string;
}

export async function fetchAgenda(date: string): Promise<AgendaItem[]> {
  const response = await authFetch(`/agenda?date=${encodeURIComponent(date)}`);
  if (!response.ok) throw new Error(await errorMessage(response, 'Erro ao carregar a agenda'));
  return response.json();
}

export async function createAgendaItem(data: {
  date: string;
  mealTitle: string;
  description: string;
}): Promise<AgendaItem> {
  const response = await authFetch('/agenda', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await errorMessage(response, 'Erro ao salvar a refeição'));
  return response.json();
}

export async function setAgendaCompleted(id: string, completed: boolean): Promise<AgendaItem> {
  const response = await authFetch(`/agenda/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ completed }),
  });
  if (!response.ok) throw new Error(await errorMessage(response, 'Erro ao atualizar a refeição'));
  return response.json();
}

export async function deleteAgendaItem(id: string): Promise<void> {
  const response = await authFetch(`/agenda/${encodeURIComponent(id)}`, { method: 'DELETE' });
  if (!response.ok) throw new Error(await errorMessage(response, 'Erro ao remover a refeição'));
}

// Confirmação de maioridade (contas criadas antes da exigência)
export async function confirmAdultAge(): Promise<User> {
  const response = await authFetch('/auth/confirm-adult', { method: 'POST' });
  if (!response.ok) throw new Error(await errorMessage(response, 'Erro ao confirmar a idade'));
  return response.json();
}


export interface Favorite {
  id: string;
  userId: string;
  itemType: string;
  itemId: string;
  title: string;
  createdAt: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  author: string;
  role: string;
  content: string;
  sourceUrl: string | null;
  publishedAt: string;
}

export async function fetchFavorites(): Promise<Favorite[]> {
  const response = await authFetch('/favorites');
  if (!response.ok) throw new Error('Erro ao carregar favoritos');
  return response.json();
}

export async function addFavorite(data: {
  itemType: 'NEWS' | 'MEAL';
  itemId: string;
  title: string;
}): Promise<Favorite> {
  const response = await authFetch('/favorites', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await errorMessage(response, 'Erro ao favoritar'));
  return response.json();
}

export async function removeFavorite(id: string): Promise<void> {
  const response = await authFetch(`/favorites/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error(await errorMessage(response, 'Erro ao remover favorito'));
}

export async function fetchNews(): Promise<NewsArticle[]> {
  const response = await fetch(`${API_BASE_URL}/news`);
  if (!response.ok) throw new Error('Erro ao carregar notícias');
  return response.json();
}

// Chatbot
export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export class AdultRequiredError extends Error {}

export async function sendChatMessage(message: string, history: ChatTurn[]): Promise<string> {
  let response: Response;
  try {
    response = await authFetch('/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history }),
    });
  } catch (err) {
    if (err instanceof AuthError) throw err;
    throw new Error('Não foi possível conectar ao servidor. Tente novamente.');
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    if (response.status === 403 && data?.code === 'ADULT_REQUIRED') {
      throw new AdultRequiredError(data.error);
    }
    throw new Error(data?.error || 'Erro ao falar com o assistente');
  }

  const data = await response.json();
  return data.reply;
}