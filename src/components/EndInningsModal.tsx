import { Flag, X } from 'lucide-react';
import { AppLanguage, Translations } from '../i18n/translations';
import { MatchState } from '../types/cricket';
import {
  describeEarlyEndResult,
  formatOvers,
  getTeamById,
} from '../utils/cricketEngine';

interface EndInningsModalProps {
  match: MatchState;
  language: AppLanguage;
  t: Translations;
  onClose: () => void;
  onConfirm: () => void;
}

export function EndInningsModal({
  match,
  language,
  t,
  onClose,
  onConfirm,
}: EndInningsModalProps) {
  const inn = match.innings[match.currentInningsIndex];
  if (!inn) return null;

  const battingTeam = getTeamById(match.teams, inn.battingTeamId);
  const isFirstInnings = inn.inningsNumber === 1;
  const targetPreview = inn.runs + 1;
  const resultPreview = !isFirstInnings
    ? describeEarlyEndResult(match, language)
    : null;
  const bnClass = language === 'bn' ? 'bn-text' : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.endInningsModalTitle}
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#0e1613] border border-white/15 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-white truncate">
              {t.endInningsModalTitle}
            </h3>
            <p className="text-[11px] text-slate-400 truncate mt-0.5">
              {isFirstInnings ? t.innings1 : t.innings2} · {battingTeam.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 cursor-pointer shrink-0"
            aria-label={t.cancel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className={`text-xs text-slate-300 leading-relaxed ${bnClass}`}>
            {isFirstInnings ? t.endInningsModalSub1 : t.endInningsModalSub2}
          </p>

          <div className="rounded-xl bg-[#131e1a] border border-amber-500/30 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400 truncate">{battingTeam.name}</span>
              <span className="font-mono-num text-sm font-bold text-white shrink-0">
                {inn.runs}/{inn.wickets} ({formatOvers(inn.legalBalls)}/
                {match.rules.oversLimit}.0 {t.oversUnit})
              </span>
            </div>
            {isFirstInnings ? (
              <div className="pt-1.5 border-t border-white/10 flex items-center justify-between gap-2">
                <span className="text-amber-300 font-medium">{t.targetLabel}</span>
                <span className="font-mono-num text-sm font-bold text-amber-400">
                  {targetPreview} {t.runsWord}
                </span>
              </div>
            ) : (
              resultPreview && (
                <div className={`pt-1.5 border-t border-white/10 text-emerald-300 font-semibold leading-snug ${bnClass}`}>
                  {resultPreview.resultText}
                </div>
              )
            )}
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[46px] rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-sm font-semibold text-slate-200 cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex-[1.5] min-h-[46px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Flag className="w-4 h-4 shrink-0" />
              <span>{t.endInningsConfirmBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
