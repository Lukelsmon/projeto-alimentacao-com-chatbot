/**
 * Arquivo: frontend/app/agenda/page.tsx
 * Função: Exibe a agenda organizada por dias e permite gerenciar as refeições
 * sugeridas para a rotina do usuário (Compatível com Celular e Desktop).
 */

'use client';
import { useState } from 'react';
import AgendaCard from '../components/AgendaCard';

// Estrutura de exemplo modular para expansão futura com o Backend
interface DayAgenda {
  day: string;
  meals: { id: string; title: string; desc: string; done: boolean }[];
}

export default function AgendaPage() {
  const [agendaData, setAgendaData] = useState<DayAgenda[]>([
    {
      day: 'Segunda-feira',
      meals: [
        { id: '1', title: 'Café da Manhã', desc: 'Ovos mexidos com aveia e fruta', done: false },
        { id: '2', title: 'Almoço', desc: 'Frango grelhado, batata doce e salada', done: false },
      ]
    },
    {
      day: 'Terça-feira',
      meals: [
        { id: '3', title: 'Café da Manhã', desc: 'Vitamina de banana com pasta de amendoim', done: false },
        { id: '4', title: 'Almoço', desc: 'Carne moída, arroz integral e brócolis', done: false },
      ]
    }
  ]);

  // Função para alternar o status de concluído de uma refeição
  const handleToggleMeal = (dayIndex: number, mealId: string) => {
    const updated = [...agendaData];
    const meal = updated[dayIndex].meals.find(m => m.id === mealId);
    if (meal) {
      meal.done = !meal.done;
      setAgendaData(updated);
    }
  };

  return (
    <div className="space-y-6 py-4 sm:py-8">
      <div className="text-center space-y-2">
        <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight">Agenda Nutricional Diária</h2>
        <p className="text-slate-400 text-xs sm:text-sm">Acompanhe e organize suas refeições separadas por dia.</p>
      </div>

      {/* Listagem dos dias */}
      <div className="space-y-6">
        {agendaData.map((dayBlock, dayIndex) => (
          <div key={dayBlock.day} className="bg-slate-950 border border-slate-900 rounded-2xl p-4 sm:p-6 space-y-4 shadow-sm">
            <h3 className="font-bold text-lg text-emerald-400 border-b border-slate-800 pb-2">
              {dayBlock.day}
            </h3>

            <div className="space-y-3">
              {dayBlock.meals.map((meal) => (
                <AgendaCard
                  key={meal.id}
                  mealTitle={meal.title}
                  description={meal.desc}
                  completed={meal.done}
                  onToggle={() => handleToggleMeal(dayIndex, meal.id)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}