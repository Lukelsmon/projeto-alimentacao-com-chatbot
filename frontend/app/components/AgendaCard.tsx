/**
 * Arquivo: frontend/app/components/AgendaCard.tsx
 * Função: Componente modular responsável por exibir uma refeição ou tarefa 
 * da agenda diária, com suporte a status de conclusão e Modo Noturno.
 */

'use client';

interface AgendaCardProps {
  mealTitle: string;
  description: string;
  completed: boolean;
  onToggle: () => void;
  onDelete?: () => void;
}

export default function AgendaCard({ mealTitle, description, completed, onToggle, onDelete }: AgendaCardProps) {
  return (
    <div className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 ${
      completed 
        ? 'bg-emerald-950/20 border-emerald-900/50 text-slate-400 line-through' 
        : 'bg-slate-900 border-slate-800 text-slate-200 hover:border-slate-700'
    }`}>
      <div className="space-y-1">
        <h4 className="font-semibold text-sm sm:text-base text-emerald-400">{mealTitle}</h4>
        {description && <p className="text-xs sm:text-sm text-slate-400">{description}</p>}
      </div>
      
      <div className="flex flex-col gap-2 shrink-0">
        {/* Botão de marcar como concluído */}
        <button
          type="button"
          onClick={onToggle}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            completed 
              ? 'bg-emerald-900/40 text-emerald-300 border border-emerald-700' 
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          {completed ? 'Concluído' : 'Marcar'}
        </button>

        {/* Botão de remover */}
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all bg-slate-900 text-slate-500 border border-slate-800 hover:text-red-300"
          >
            Remover
          </button>
        )}
      </div>
    </div>
  );
}