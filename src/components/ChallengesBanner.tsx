import { CheckCircle2, RefreshCw } from 'lucide-react';
import { CHALLENGES, ChallengeId } from '../types/vickers';

interface ChallengesBannerProps {
  activeChallenge: ChallengeId;
  completedChallenges: Record<ChallengeId, boolean>;
  onSelectChallenge: (id: ChallengeId) => void;
  onRerollChallenge3: () => void;
}

export function ChallengesBanner({
  activeChallenge,
  completedChallenges,
  onSelectChallenge,
  onRerollChallenge3,
}: ChallengesBannerProps) {
  const current = CHALLENGES.find((c) => c.id === activeChallenge) ?? CHALLENGES[0];

  return (
    <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {CHALLENGES.map((ch) => {
            const isSelected = ch.id === activeChallenge;
            const isDone = completedChallenges[ch.id];
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChallenge(ch.id)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-300 dark:border-sky-700 text-sky-900 dark:text-sky-200'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {isDone && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
                <span>
                  {ch.shortTitle}: {ch.title}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between md:justify-end gap-3 text-xs text-slate-600 dark:text-slate-300">
          <p className="line-clamp-2 md:text-right max-w-xl">{current.summary}</p>
          {activeChallenge === 'challenge3' && (
            <button
              type="button"
              onClick={onRerollChallenge3}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Nueva probeta
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
