import { BookOpen, Moon, RotateCcw, Sun } from 'lucide-react';
import { LabMode } from '../types/vickers';

interface TopBarProps {
  mode: LabMode;
  onModeChange: (mode: LabMode) => void;
  onReset: () => void;
  onOpenTheory: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const MODE_OPTIONS: { id: LabMode; label: string }[] = [
  { id: 'free', label: 'Laboratorio Libre' },
  { id: 'digital', label: 'Modo Durómetro Digital' },
  { id: 'challenges', label: 'Retos de Práctica' },
];

export function TopBar({
  mode,
  onModeChange,
  onReset,
  onOpenTheory,
  isDark,
  onToggleTheme,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Institutional Logos + Brand Title (matching LabTracción FINGLUZ format) */}
        <div className="flex items-center gap-3.5 min-w-0 shrink-0">
          <div className="h-10 sm:h-11 flex items-center shrink-0 overflow-hidden dark:bg-white dark:rounded-md dark:px-1.5 dark:py-0.5">
            <img
              src="/assets/aistudio/image_29746bb4.png"
              alt="Universidad del Zulia - Facultad de Ingeniería"
              referrerPolicy="no-referrer"
              className="h-full w-auto object-contain [clip-path:inset(4%_0%_0%_2%)] brightness-[1.08] contrast-[1.06] mix-blend-multiply dark:mix-blend-normal"
            />
          </div>
          <span
            aria-hidden="true"
            className="hidden sm:block h-7 w-px bg-slate-200 dark:bg-slate-800 shrink-0"
          />
          <span className="hidden sm:inline font-display text-[15px] sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
            Laboratorio Vickers
          </span>
        </div>

        {/* Zone 2: Mode Selector (Desktop) */}
        <nav
          aria-label="Modos de laboratorio"
          className="hidden xl:flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shrink-0"
        >
          {MODE_OPTIONS.map((opt) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onModeChange(opt.id)}
                className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Utility & Primary Reset Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenTheory}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <span className="hidden sm:inline">Teoría Rápida</span>
            <span className="sm:hidden">Teoría</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            title={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            className="inline-flex items-center justify-center w-9 h-9 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Reiniciar ensayo</span>
            <span className="sm:hidden">Reiniciar</span>
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Mode Bar */}
      <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-2 overflow-x-auto bg-slate-50/80 dark:bg-slate-900/60">
        <div className="flex items-center gap-1 min-w-max">
          {MODE_OPTIONS.map((opt) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onModeChange(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
