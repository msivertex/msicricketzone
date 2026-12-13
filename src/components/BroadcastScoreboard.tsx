import { useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  FileDown,
  Loader2,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import {
  AppLanguage,
  formatLocalizedNumber,
  Translations,
} from '../i18n/translations';
import { MatchState } from '../types/cricket';
import {
  calculateRunRate,
  formatOvers,
  getTeamById,
} from '../utils/cricketEngine';
import { exportMatchScorecardPdf } from '../utils/pdfExporter';

interface BroadcastScoreboardProps {
  match: MatchState;
  language: AppLanguage;
  t: Translations;
  canUndo: boolean;
  onUndo: () => void;
  onSwapStrike: () => void;
  onStartSecondInningsClick: () => void;
  onViewScorecard: () => void;
  onOpenNewMatch: () => void;
}

export function BroadcastScoreboard({
  match,
  language,
  t,
  canUndo,
  onUndo,
  onSwapStrike,
  onStartSecondInningsClick,
  onViewScorecard,
  onOpenNewMatch,
}: BroadcastScoreboardProps) {
  const [exportingPdf, setExportingPdf] = useState(false);
  const inn = match.innings[match.currentInningsIndex];
  if (!inn) return null;

  const handleDownloadPdf = async () => {
    setExportingPdf(true);
    try {
      await exportMatchScorecardPdf(match, t);
    } finally {
      setExportingPdf(false);
    }
  };

  const battingTeam = getTeamById(match.teams, inn.battingTeamId);
  const bowlingTeam = getTeamById(match.teams, inn.bowlingTeamId);
  const crr = calculateRunRate(inn.runs, inn.legalBalls);

  const totalAllowedBalls = match.rules.oversLimit * 6;
  const remainingBalls = Math.max(0, totalAllowedBalls - inn.legalBalls);
  const runsNeeded =
    match.target !== null ? Math.max(0, match.target - inn.runs) : null;
  const rrr =
    runsNeeded !== null && remainingBalls > 0
      ? ((runsNeeded * 6) / remainingBalls).toFixed(2)
      : runsNeeded === 0
      ? '0.00'
      : '--';

  const statusLabel =
    match.status === 'live'
      ? t.statusLive
      : match.status === 'innings_break'
      ? t.statusBreak
      : t.statusCompleted;

  const statusStyle =
    match.status === 'live'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
      : match.status === 'innings_break'
      ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
      : 'bg-slate-700/40 text-slate-200 border-slate-600/50';

  const accentText =
    battingTeam.accent === 'amber' ? 'text-amber-400' : 'text-emerald-400';

  return (
    <section
      aria-label="Broadcast Live Scoreboard"
      className="rounded-2xl bg-[#0e1613] border border-white/10 p-3.5 sm:p-5 shadow-xl shadow-black/40 overflow-hidden"
    >
      {/* Top Meta Row: Innings + Status + Quick Undo & Swap */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300 min-w-0">
          <span
            className={`px-2 py-0.5 rounded border text-[11px] font-bold tracking-wide whitespace-nowrap shrink-0 ${statusStyle}`}
          >
            {statusLabel}
          </span>
          <span
            className={`font-semibold ${accentText} bn-text leading-[1.45] py-0.5 whitespace-nowrap shrink-0`}
          >
            {inn.inningsNumber === 1 ? t.innings1 : t.innings2}
          </span>
          <span aria-hidden="true" className="text-slate-600 hidden sm:inline">
            ·
          </span>
          <span className="truncate text-slate-400 hidden sm:inline">
            {match.title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onSwapStrike}
            disabled={match.status !== 'live' || !inn.strikerId || !inn.nonStrikerId}
            className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 active:scale-[0.98] disabled:opacity-35 disabled:pointer-events-none text-xs font-medium text-emerald-300 flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
            <span>{t.swapStrike}</span>
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 active:scale-[0.98] disabled:opacity-35 disabled:pointer-events-none text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{t.undo}</span>
          </button>
        </div>
      </div>

      {/* Main Broadcast Score Row */}
      <div className="pt-3.5 sm:pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Team + Big Score */}
        <div className="lg:col-span-7 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 min-w-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded bg-white/10 text-slate-200 shrink-0">
                {battingTeam.shortName}
              </span>
              <h1 className="text-base sm:text-xl md:text-2xl font-bold text-white truncate">
                {battingTeam.name}
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 truncate">
              {t.vs} {bowlingTeam.name}
              {match.toss && (
                <>
                  {' '}
                  ·{' '}
                  <span className="text-amber-300/90">
                    {getTeamById(match.teams, match.toss.winnerTeamId).shortName}{' '}
                    {match.toss.decision === 'bat' ? t.tossWonBat : t.tossWonBowl}
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-baseline justify-between sm:justify-end gap-x-2.5 gap-y-1 min-w-0">
            <div className="font-display text-3xl min-[360px]:text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white tabular-nums leading-none">
              {inn.runs}
              <span className="text-slate-500 mx-0.5">/</span>
              <span className={accentText}>{inn.wickets}</span>
            </div>
            <div className="text-xs sm:text-sm md:text-base font-mono-num text-slate-300 tabular-nums whitespace-nowrap bn-text">
              <span className="text-white font-semibold">
                {formatLocalizedNumber(formatOvers(inn.legalBalls), language)}
              </span>
              <span className="text-slate-500">
                {' '}
                / {formatLocalizedNumber(`${match.rules.oversLimit}.0`, language)}{' '}
                {t.oversUnit}
              </span>
            </div>
          </div>
        </div>

        {/* Run Rates / Target Strip */}
        <div
          className={`lg:col-span-5 grid gap-2 sm:gap-2.5 pt-2 lg:pt-0 lg:border-l lg:border-white/10 lg:pl-5 ${
            inn.inningsNumber === 2 && match.target !== null
              ? 'grid-cols-3'
              : 'grid-cols-2'
          }`}
        >
          <div className="rounded-xl bg-[#131e1a] border border-white/5 px-3 py-2 min-w-0">
            <div className="text-[11px] text-slate-400 truncate">{t.crrLabel}</div>
            <div className="font-mono-num text-base sm:text-lg font-bold text-emerald-400 tabular-nums mt-0.5">
              {crr}
            </div>
          </div>

          {inn.inningsNumber === 2 && match.target !== null ? (
            <>
              <div className="rounded-xl bg-[#131e1a] border border-amber-500/20 px-3 py-2 min-w-0">
                <div className="text-[11px] text-amber-300/80 truncate">
                  {t.targetLabel}
                </div>
                <div className="font-mono-num text-base sm:text-lg font-bold text-amber-400 tabular-nums mt-0.5">
                  {match.target}
                </div>
              </div>
              <div className="rounded-xl bg-[#131e1a] border border-white/5 px-3 py-2 min-w-0">
                <div className="text-[11px] text-slate-400 truncate">{t.rrrLabel}</div>
                <div className="font-mono-num text-base sm:text-lg font-bold text-amber-300 tabular-nums mt-0.5">
                  {rrr}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl bg-[#131e1a] border border-white/5 px-3 py-2 min-w-0">
              <div className="text-[11px] text-slate-400 truncate">{t.extrasLabel}</div>
              <div className="font-mono-num text-base sm:text-lg font-bold text-slate-200 tabular-nums mt-0.5">
                {inn.extras.wide +
                  inn.extras.noball +
                  inn.extras.bye +
                  inn.extras.legbye}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2nd Innings Equation Banner */}
      {match.status === 'live' &&
        inn.inningsNumber === 2 &&
        runsNeeded !== null && (
          <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="text-amber-300 font-medium">
              {t.needRunsPrefix}{' '}
              <strong className="font-mono-num text-white">{runsNeeded}</strong>{' '}
              {t.runsWord} {t.ballsRemainingPrefix}{' '}
              <strong className="font-mono-num text-white">
                {remainingBalls}
              </strong>{' '}
              {t.ballsWord}
            </span>
            <span className="text-xs text-slate-400 bn-text leading-[1.45]">
              {t.innings1}:{' '}
              <span className="font-mono-num">
                {bowlingTeam.shortName} {match.innings[0]?.runs}/
                {match.innings[0]?.wickets}
              </span>
            </span>
          </div>
        )}

      {/* Innings Break Banner */}
      {match.status === 'innings_break' && (
        <div className="mt-4 rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-amber-300">
              {t.inningsBreakTitle} {match.target} {t.runsWord}.
            </p>
            <p className="text-xs text-slate-300 mt-0.5">{t.inningsBreakSub}</p>
          </div>
          <button
            type="button"
            onClick={onStartSecondInningsClick}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.startSecondInnings}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Match Completed Banner */}
      {match.status === 'completed' && (
        <div className="mt-4 rounded-xl bg-emerald-500/15 border border-emerald-500/35 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-bold text-white truncate">
                {match.resultText}
              </p>
              <p className="text-xs text-emerald-300/90 mt-0.5">
                {t.matchCompletedSub}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={exportingPdf}
              onClick={handleDownloadPdf}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              {exportingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : (
                <FileDown className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{exportingPdf ? t.generatingPdf : t.downloadPdf}</span>
            </button>
            <button
              type="button"
              onClick={onViewScorecard}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.viewScorecard}
            </button>
            <button
              type="button"
              onClick={onOpenNewMatch}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.newMatch}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
