import React, { useState, useRef, useEffect } from 'react';
import { useJournalStore } from './hooks/useJournalStore';
import { getDaysInMonth, getMonthName } from './utils';
import { Icon } from './components/Icons';
import { DayModal } from './components/DayModal';
import { HabitStatus } from './types';
import { Trash2 } from 'lucide-react';

const StatusCell = ({ status, onClick }: { status: HabitStatus; onClick: () => void }) => {
  const baseClasses =
    'w-6 h-6 sm:w-8 sm:h-8 border flex items-center justify-center cursor-pointer transition-colors duration-200 select-none';

  if (status === 'done') {
    return (
      <div onClick={onClick} className={`${baseClasses} bg-green-100 border-green-300 text-green-600 dark:bg-green-900/40 dark:border-green-800 dark:text-green-400`}>
        <Icon.Check size={16} strokeWidth={3} />
      </div>
    );
  }
  if (status === 'missed') {
    return (
      <div onClick={onClick} className={`${baseClasses} bg-red-50 border-red-200 text-red-400 dark:bg-red-900/40 dark:border-red-800 dark:text-red-400`}>
        <Icon.X size={16} strokeWidth={3} />
      </div>
    );
  }
  return (
    <div onClick={onClick} className={`${baseClasses} border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800`}>
      <span className="opacity-0 hover:opacity-20 text-xs dark:text-stone-500">•</span>
    </div>
  );
};

const App: React.FC = () => {
  const {
    currentDate,
    currentMonthData,
    changeMonth,
    addHabit,
    removeHabit,
    toggleDayStatus,
    saveDayComment,
    updateSummary,
    clearMonth,
    exportData,
    importData
  } = useJournalStore();

  const [isFlipping, setIsFlipping] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitGoal, setNewHabitGoal] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Theme State
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const monthName = getMonthName(currentDate.getFullYear(), currentDate.getMonth());
  const year = currentDate.getFullYear();
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const handleMonthChange = (offset: number) => {
    setIsFlipping(true);
    setTimeout(() => {
      changeMonth(offset);
      setIsFlipping(false);
    }, 300);
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newHabitName.trim()) {
      addHabit(newHabitName, newHabitGoal);
      setNewHabitName('');
      setNewHabitGoal('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          importData(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const headerCellBase =
    'sticky top-0 bg-paper dark:bg-stone-900 z-10 border-b border-stone-300 dark:border-stone-700 h-16 sm:h-20 flex items-end justify-center pb-2';

  return (
    <div className={`h-full w-full bg-stone-200 dark:bg-stone-950 sm:p-4 md:p-8 flex flex-col items-center overflow-auto transition-colors duration-300`}>
      {/* Header Controls */}
      <div className="w-full max-w-6xl flex justify-between items-center mb-4 px-2">
        <div className="flex items-center gap-2">
          <Icon.BookOpen className="text-stone-600 dark:text-stone-400" />
          <h1 className="text-xl font-serif font-bold text-stone-700 dark:text-stone-300 hidden sm:block">Meu Bullet Journal</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsDark(!isDark)}
            className="flex items-center gap-1 text-sm bg-white dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700 px-3 py-1.5 rounded shadow-sm hover:bg-stone-50 dark:hover:bg-stone-700 border border-stone-300 transition-colors"
            title="Alternar Tema"
          >
            {isDark ? <Icon.Sun size={14} /> : <Icon.Moon size={14} />}
          </button>
          <div className="w-[1px] h-6 bg-stone-300 dark:bg-stone-700 mx-1"></div>
          <button
            onClick={() => exportData()}
            className="flex items-center gap-1 text-sm bg-white dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700 px-3 py-1.5 rounded shadow-sm hover:bg-stone-50 dark:hover:bg-stone-700 border border-stone-300 transition-colors"
          >
            <Icon.Download size={14} /> <span className="hidden sm:inline">Exportar</span>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1 text-sm bg-white dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700 px-3 py-1.5 rounded shadow-sm hover:bg-stone-50 dark:hover:bg-stone-700 border border-stone-300 transition-colors"
          >
            <Icon.Upload size={14} /> <span className="hidden sm:inline">Importar</span>
          </button>
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".json" />
        </div>
      </div>

      {/* Main Book Container */}
      <div
        className={`bg-paper dark:bg-stone-900 w-full max-w-7xl shadow-book dark:shadow-book-dark flex flex-col lg:flex-row min-h-[85vh] lg:h-[85vh] rounded-lg overflow-hidden border border-stone-300 dark:border-stone-700 relative transition-all duration-300 ${
          isFlipping ? 'opacity-50 scale-[0.99]' : 'opacity-100 scale-100'
        }`}
      >
        {/* Page 1: Tracker Grid (Left Side) */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 border-b lg:border-b-0 lg:border-r border-stone-300 dark:border-stone-700 flex flex-col relative transition-colors">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-6">
            <button onClick={() => handleMonthChange(-1)} className="p-2 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-full transition-colors group">
              <Icon.ChevronLeft className="text-stone-400 group-hover:text-stone-800 dark:group-hover:text-stone-200" />
            </button>
            <div className="text-center">
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-ink dark:text-stone-100">{monthName}</h2>
              <span className="text-stone-400 dark:text-stone-500 font-serif italic tracking-widest">{year}</span>
            </div>
            <button onClick={() => handleMonthChange(1)} className="p-2 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-full transition-colors group">
              <Icon.ChevronRight className="text-stone-400 group-hover:text-stone-800 dark:group-hover:text-stone-200" />
            </button>
          </div>

          {/* Grid Container */}
          <div className="flex-1 overflow-auto custom-scrollbar">
            <div className="inline-block min-w-full">
              <div className="grid" style={{ gridTemplateColumns: `3rem repeat(${currentMonthData.habits.length}, minmax(32px, 1fr))` }}>
                {/* Header Row */}
                <div className={`${headerCellBase} font-serif text-xs text-stone-500 dark:text-stone-400 font-bold`}>
                  Dia
                </div>

                {currentMonthData.habits.map((habit) => (
                  <div key={habit.id} className={`${headerCellBase} px-1`}>
                    <span className="writing-vertical-rl text-xs sm:text-sm font-hand tracking-wide text-ink dark:text-stone-200 whitespace-nowrap leading-none">
                      {habit.name}
                    </span>
                  </div>
                ))}

                {/* Day Rows */}
                {daysArray.map((day) => {
                  const dayData = currentMonthData.days[String(day)];
                  const hasComment = !!dayData?.comment;

                  return (
                    <React.Fragment key={day}>
                      {/* Date Column */}
                      <button
                        onClick={() => setSelectedDay(day)}
                        className={`h-8 sm:h-10 flex items-center justify-center text-sm font-serif border-r border-stone-200 dark:border-stone-700 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors ${
                          hasComment ? 'font-bold text-accent underline decoration-dotted' : 'text-stone-600 dark:text-stone-400'
                        }`}
                      >
                        {day}
                      </button>

                      {/* Checkboxes */}
                      {currentMonthData.habits.map((habit) => (
                        <div key={`${day}-${habit.id}`} className="flex items-center justify-center h-8 sm:h-10 border-b border-stone-100 dark:border-stone-800">
                          <StatusCell status={dayData?.habitStates?.[habit.id] || 'empty'} onClick={() => toggleDayStatus(day, habit.id)} />
                        </div>
                      ))}
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Empty state helper */}
              {currentMonthData.habits.length === 0 && (
                <div className="h-64 flex flex-col items-center justify-center text-stone-400 dark:text-stone-600">
                  <p className="font-hand text-xl mb-2">Nenhum hábito ainda.</p>
                  <p className="text-sm">Adicione na página da direita &rarr;</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 text-xs text-stone-400 dark:text-stone-500 font-serif text-center">Dica: Clique no dia para adicionar uma nota.</div>
        </div>

        {/* Page 2: Management & Summary (Right Side) */}
        <div className="w-full lg:w-[400px] xl:w-[450px] bg-stone-50/50 dark:bg-stone-950/30 p-6 lg:p-8 flex flex-col gap-8 shadow-spine dark:shadow-spine-dark overflow-y-auto border-l border-stone-300 dark:border-stone-700">
          {/* Habit Manager */}
          <section>
            <h3 className="font-serif font-bold text-lg text-ink dark:text-stone-100 mb-4 flex items-center gap-2">
              <span className="w-8 h-[1px] bg-stone-400 dark:bg-stone-600"></span>
              Hábitos & Metas
              <span className="flex-1 h-[1px] bg-stone-400 dark:bg-stone-600"></span>
            </h3>

            <div className="space-y-3 mb-4">
              {currentMonthData.habits.map((habit) => (
                <div
                  key={habit.id}
                  className="group flex items-start justify-between bg-white dark:bg-stone-800 p-3 rounded border border-stone-200 dark:border-stone-700 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="font-hand text-lg font-bold leading-none dark:text-stone-200">{habit.name}</div>
                    {habit.goal && <div className="text-xs text-stone-500 dark:text-stone-400 mt-1 font-serif">Meta: {habit.goal}</div>}
                  </div>
                  <button
                    onClick={() => removeHabit(habit.id)}
                    className="text-stone-300 dark:text-stone-600 hover:text-red-400 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remover Hábito"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddHabit} className="bg-stone-100 dark:bg-stone-800 p-3 rounded-lg border border-stone-200 dark:border-stone-700 border-dashed">
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Novo Hábito (ex: Ler)"
                  className="w-full bg-transparent border-b border-stone-300 dark:border-stone-600 focus:border-accent outline-none px-1 py-1 font-hand text-lg dark:text-stone-100 dark:placeholder-stone-500"
                  value={newHabitName}
                  onChange={(e) => setNewHabitName(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Meta (opcional)"
                  className="w-full bg-transparent border-b border-stone-300 dark:border-stone-600 focus:border-accent outline-none px-1 py-1 text-sm font-serif text-stone-600 dark:text-stone-400 dark:placeholder-stone-600"
                  value={newHabitGoal}
                  onChange={(e) => setNewHabitGoal(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={!newHabitName.trim()}
                  className="w-full mt-2 bg-ink dark:bg-stone-700 text-white dark:text-stone-200 py-1.5 px-4 rounded text-sm font-serif hover:bg-stone-700 dark:hover:bg-stone-600 disabled:opacity-50 transition-colors"
                >
                  Adicionar Hábito
                </button>
              </div>
            </form>
          </section>

          {/* Monthly Summary */}
          <section className="flex-1 flex flex-col">
            <h3 className="font-serif font-bold text-lg text-ink dark:text-stone-100 mb-4 flex items-center gap-2">
              <span className="w-8 h-[1px] bg-stone-400 dark:bg-stone-600"></span>
              Resumo do Mês
              <span className="flex-1 h-[1px] bg-stone-400 dark:bg-stone-600"></span>
            </h3>
            <textarea
              className="flex-1 w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded p-4 font-hand text-lg leading-relaxed resize-none focus:ring-1 focus:ring-accent focus:border-accent outline-none shadow-inner dark:shadow-none min-h-[200px] dark:text-stone-200 dark:placeholder-stone-500"
              placeholder="Reflexões sobre este mês..."
              value={currentMonthData.summary}
              onChange={(e) => updateSummary(e.target.value)}
            />
          </section>

          <div className="pt-4 border-t border-stone-200 dark:border-stone-700">
            <button onClick={clearMonth} className="text-xs text-red-300 hover:text-red-500 dark:text-red-900 dark:hover:text-red-400 underline text-center w-full">
              Limpar Mês Atual
            </button>
          </div>
        </div>
      </div>

      <DayModal
        isOpen={selectedDay !== null}
        day={selectedDay || 1}
        monthName={monthName}
        initialComment={selectedDay ? currentMonthData.days[String(selectedDay)]?.comment || '' : ''}
        onClose={() => setSelectedDay(null)}
        onSave={saveDayComment}
      />
    </div>
  );
};

export default App;