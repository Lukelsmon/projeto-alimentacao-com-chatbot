'use client';

import { useEffect, useState } from 'react';

const ENABLED_KEY = 'foodagenda_reminders_enabled';
const TIME_KEY = 'foodagenda_reminders_time';
const LAST_KEY = 'foodagenda_reminders_last_date';

export default function NotificationsPage() {
  const [enabled, setEnabled] = useState(false);
  const [time, setTime] = useState('08:00');
  const [permission, setPermission] = useState('default');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setEnabled(localStorage.getItem(ENABLED_KEY) === 'true');
    setTime(localStorage.getItem(TIME_KEY) || '08:00');
    if ('Notification' in window) setPermission(Notification.permission);
  }, []);

  useEffect(() => {
    if (!enabled || !('Notification' in window) || permission !== 'granted') return;

    const checkReminder = () => {
      const now = new Date();
      const today = now.toLocaleDateString('en-CA');
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      if (currentTime >= time && localStorage.getItem(LAST_KEY) !== today) {
        new Notification('FoodAgenda', {
          body: 'Está na hora de conferir sua agenda alimentar de hoje.',
        });
        localStorage.setItem(LAST_KEY, today);
      }
    };

    checkReminder();
    const timer = window.setInterval(checkReminder, 30000);
    return () => window.clearInterval(timer);
  }, [enabled, permission, time]);

  async function enableReminders() {
    if (!('Notification' in window)) {
      setMessage('Este navegador não oferece suporte a notificações.');
      return;
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result !== 'granted') {
      setEnabled(false);
      localStorage.setItem(ENABLED_KEY, 'false');
      setMessage('A permissão para notificações não foi concedida.');
      return;
    }
    setEnabled(true);
    localStorage.setItem(ENABLED_KEY, 'true');
    localStorage.setItem(TIME_KEY, time);
    setMessage('Lembrete ativado neste navegador.');
  }

  function disableReminders() {
    setEnabled(false);
    localStorage.setItem(ENABLED_KEY, 'false');
    setMessage('Lembrete desativado.');
  }

  function saveTime(value: string) {
    setTime(value);
    localStorage.setItem(TIME_KEY, value);
    setMessage('Horário atualizado.');
  }

  return (
    <section className="max-w-xl mx-auto py-6 space-y-5">
      <h1 className="text-2xl font-bold">Lembretes diários</h1>
      <p className="text-sm text-slate-400">
        Escolha um horário para receber um lembrete de consultar sua agenda alimentar.
      </p>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
        <label className="block space-y-2">
          <span className="text-sm text-slate-300">Horário do lembrete</span>
          <input
            type="time"
            value={time}
            onChange={(event) => saveTime(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-100"
          />
        </label>

        {enabled ? (
          <button type="button" onClick={disableReminders} className="rounded-xl bg-red-700 px-4 py-2 text-white hover:bg-red-600">
            Desativar lembrete
          </button>
        ) : (
          <button type="button" onClick={enableReminders} className="rounded-xl bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-500">
            Ativar lembrete
          </button>
        )}

        <p className="text-xs text-slate-400">
          Permissão do navegador: {permission === 'granted' ? 'permitida' : permission === 'denied' ? 'bloqueada' : 'não solicitada'}.
        </p>
        {message && <p role="status" className="text-sm text-emerald-300">{message}</p>}
      </div>

      <p className="text-xs leading-relaxed text-slate-500">
        Limitação desta versão: o site precisa permanecer aberto para verificar o horário e disparar o lembrete. Notificações com o navegador fechado exigem configuração adicional de Push Notifications.
      </p>
    </section>
  );
}
