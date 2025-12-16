import React, { useEffect, useState } from 'react';
import { Icon } from './Icons';

interface DayModalProps {
  isOpen: boolean;
  day: number;
  monthName: string;
  initialComment: string;
  onClose: () => void;
  onSave: (day: number, comment: string) => void;
}

export const DayModal: React.FC<DayModalProps> = ({
  isOpen,
  day,
  monthName,
  initialComment,
  onClose,
  onSave,
}) => {
  const [comment, setComment] = useState(initialComment);

  useEffect(() => {
    setComment(initialComment);
  }, [initialComment, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 backdrop-blur-sm p-4">
      <div className="bg-paper dark:bg-stone-900 w-full max-w-md rounded shadow-book dark:shadow-book-dark border border-stone-200 dark:border-stone-700 p-6 relative flex flex-col gap-4 transform transition-all scale-100">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
        >
          <Icon.X size={24} />
        </button>

        <header>
          <h2 className="font-serif text-2xl font-bold text-ink dark:text-stone-100 border-b-2 border-stone-200 dark:border-stone-700 pb-2">
            {day} de {monthName}
          </h2>
          <p className="text-stone-500 dark:text-stone-400 text-sm mt-1 italic font-serif">Diário do Dia</p>
        </header>

        <div className="flex-1">
          <label className="block text-sm font-bold text-ink dark:text-stone-200 mb-2 font-serif uppercase tracking-wider">
            Notas / Diário
          </label>
          <textarea
            autoFocus
            className="w-full h-48 p-4 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-600 rounded font-hand text-xl leading-relaxed text-ink dark:text-stone-100 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent resize-none shadow-inner dark:shadow-none"
            placeholder="Como foi seu dia? Pequenas vitórias?"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-stone-600 dark:text-stone-400 font-serif hover:bg-stone-100 dark:hover:bg-stone-800 rounded"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              onSave(day, comment);
              onClose();
            }}
            className="px-6 py-2 bg-ink dark:bg-stone-100 text-white dark:text-stone-900 font-serif rounded shadow hover:bg-black dark:hover:bg-white transition-colors"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
};