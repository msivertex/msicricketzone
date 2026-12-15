import { Ban, Flag, X } from 'lucide-react';
import { AppLanguage, formatLocalizedNumber, Translations } from '../i18n/translations';
import { MatchState } from '../types/cricket';
import {
  describeEarlyEndResult,
  formatOvers,
  getTeamById,
} from '../utils/cricketEngine';

interface EndMatchModalProps {
  match: MatchState;
  language: AppLanguage;
  t: Translations;
  onClose: () => void;
  onEndWithResult: () => void;
  onAbandonMatch: () => void;
}

export function EndMatchModal({
  match,
  language,
  t,
  onClose,
  onEndWithResult,
  onAbandonMatch,
}: EndMatchModalProps) {
  const inn1 = match.innings[0];
  const inn2 = match.innings[1];
  const team1 = getTeamById(match.teams, inn1.battingTeamId);
  const team2 = inn2 ? getTeamById(match.teams, inn2.battingTeamId) : null;
  const preview = describeEarlyEndResult(match, language);
  const bnClass = language === 'bn' ? 'bn-text' : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.endMatchModalTitle}
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#0e1613] border border-white/15 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className={`text-base font-bold text-white truncate ${bnClass}`}>
              {t.endMatchModalTitle}
            </h3>
            <p className="text-[11px] text-slate-400 truncate mt-0.5">
              {match.title}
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
            {t.endMatchModalSub}
          </p>

          {/* Current Score Snapshot */}
          <div className="rounded-xl bg-[#131e1a] border border-white/10 p-3 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className={`text-slate-400 ${bnClass}`}>{t.innings1}</span>
              <span className="font-mono-num font-bold text-white">
                {team1.shortName}{' '}
                {formatLocalizedNumber(inn1.runs, language)}/
                {formatLocalizedNumber(inn1.wickets, language)} (
                {formatLocalizedNumber(formatOvers(inn1.legalBalls), language)})
              </span>
            </div>
            {inn2 && team2 && (
              <div className="flex items-center justify-between gap-2">
                <span className={`text-slate-400 ${bnClass}`}>{t.innings2}</span>
                <span className="font-mono-num font-bold text-amber-300">
                  {team2.shortName}{' '}
                  {formatLocalizedNumber(inn2.runs, language)}/
                  {formatLocalizedNumber(inn2.wickets, language)} (
                  {formatLocalizedNumber(formatOvers(inn2.legalBalls), language)})
                  {match.target !== null
                    ? ` · ${t.targetLabel} ${formatLocalizedNumber(match.target, language)}`
                    : ''}
                </span>
              </div>
            )}
          </div>

          {/* Choice A: End & declare result */}
          <button
            type="button"
            onClick={onEndWithResult}
            className="w-full text-left rounded-xl bg-emerald-500/12 hover:bg-emerald-500/20 border border-emerald-500/40 p-3.5 transition-colors cursor-pointer space-y-1"
          >
            <div className={`flex items-center gap-2 text-sm font-bold text-emerald-300 ${bnClass}`}>
              <Flag className="w-4 h-4 shrink-0" />
              <span>{t.endAndDeclareResult}</span>
            </div>
            <p className={`text-[11.5px] text-slate-200 leading-snug ${bnClass}`}>
              {preview.resultText}
            </p>
            {!preview.canDeclareWinner && (
              <p className={`text-[11px] text-amber-300/90 leading-snug ${bnClass}`}>
                {t.endMatchNoResultHint}
              </p>
            )}
            <p className={`text-[11px] text-slate-400 leading-snug ${bnClass}`}>
              {t.endAndDeclareSub}
            </p>
          </button>

          {/* Choice B: Abandon match (No Result) */}
          <button
            type="button"
            onClick={onAbandonMatch}
            className="w-full text-left rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/40 p-3.5 transition-colors cursor-pointer space-y-1"
          >
            <div className={`flex items-center gap-2 text-sm font-bold text-rose-300 ${bnClass}`}>
              <Ban className="w-4 h-4 shrink-0" />
              <span>{t.abandonMatchBtn}</span>
            </div>
            <p className={`text-[11px] text-slate-300 leading-snug ${bnClass}`}>
              {t.abandonMatchSub}
            </p>
          </button>

          {/* Cancel */}
          <button
            type="button"
            onClick={onClose}
            className={`w-full min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 cursor-pointer ${bnClass}`}
          >
            {t.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
