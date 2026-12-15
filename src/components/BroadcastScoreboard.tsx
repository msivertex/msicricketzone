import { useState } from 'react';
import { ArrowRight, FileDown, Loader2, Share2, Trophy } from 'lucide-react';
import {
  AppLanguage,
  formatLocalizedNumber,
  Translations,
} from '../i18n/translations';
import { MatchState } from '../types/cricket';
import {
  calculateRunRate,
  formatMatchResultDisplay,
  formatOvers,
  getTeamById,
} from '../utils/cricketEngine';
import { exportMatchScorecardPdf } from '../utils/pdfExporter';

interface BroadcastScoreboardProps {
  match: MatchState;
  language: AppLanguage;
  t: Translations;
  onStartSecondInningsClick: () => void;
  onViewScorecard: () => void;
  onOpenNewMatch: () => void;
  onShareLive?: () => void;
  sharingLive?: boolean;
}

export function BroadcastScoreboard({
  match,
  language,
  t,
  onStartSecondInningsClick,
  onViewScorecard,
  onOpenNewMatch,
  onShareLive,
  sharingLive = false,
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
      className="rounded-xl sm:rounded-2xl bg-[#0e1613] border border-white/10 p-2 sm:p-5 shadow-xl shadow-black/40 overflow-hidden"
    >
      {/* Top Meta Row: Status + Innings + Match Title */}
      <div
        className={`flex items-center justify-between gap-2 sm:pb-3 border-b border-white/10 ${
          inn.inningsNumber === 2 ? 'pb-[0.175rem]' : 'pb-[0.275rem]'
        }`}
      >
        <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm text-slate-300 min-w-0">
          <span
            className={`px-1.5 sm:px-2 py-0.5 rounded border text-[10px] sm:text-[11px] font-bold tracking-wide whitespace-nowrap shrink-0 leading-tight ${statusStyle}`}
          >
            {statusLabel}
          </span>
          <span
            className={`font-semibold ${accentText} bn-text leading-tight whitespace-nowrap shrink-0`}
          >
            {inn.inningsNumber === 1 ? t.innings1 : t.innings2}
          </span>
          <span aria-hidden="true" className="text-slate-600 shrink-0">
            ·
          </span>
          <span className="truncate text-slate-400 text-[11px] sm:text-sm">
            {match.title}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {match.status === 'live' &&
            Boolean(match.rules.freeHitOnNoBall && inn.isFreeHit) && (
              <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[10px] sm:text-[11px] tracking-wider uppercase whitespace-nowrap shrink-0 shadow-sm shadow-amber-500/40 animate-pulse">
                {t.freeHitBadge}
              </span>
            )}
          {onShareLive && (
            <button
              type="button"
              disabled={sharingLive}
              onClick={onShareLive}
              aria-label={t.shareLiveBtn}
              className="min-h-[26px] sm:min-h-[30px] px-2 sm:px-2.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-[10px] sm:text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
            >
              {sharingLive ? (
                <Loader2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 animate-spin shrink-0" />
              ) : (
                <Share2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              )}
              <span>{t.shareLiveBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Broadcast Score Row */}
      <div
        className={`sm:pt-4 grid grid-cols-1 lg:grid-cols-12 gap-1.5 sm:gap-4 items-center ${
          inn.inningsNumber === 2 ? 'pt-[0.175rem]' : 'pt-[0.275rem]'
        }`}
      >
        {/* Team + Big Score (compact single horizontal row on mobile) */}
        <div className="lg:col-span-7 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          <div className="min-w-0">
            {match.tournamentName?.trim() && (
              <div className="text-[10px] sm:text-xs font-semibold text-amber-300/90 truncate leading-tight mb-0.5">
                {match.tournamentName.trim()}
              </div>
            )}
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="font-mono-num text-[10px] sm:text-xs font-bold px-1.5 sm:px-2 py-0.5 rounded bg-white/10 text-slate-200 shrink-0">
                {battingTeam.shortName}
              </span>
              <h1 className="text-sm sm:text-xl md:text-2xl font-bold text-white truncate leading-tight">
                {battingTeam.name}
              </h1>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5 truncate leading-tight">
              {t.vs} {bowlingTeam.name}
              {match.toss && (
                <span className="hidden sm:inline">
                  {' '}
                  ·{' '}
                  <span className="text-amber-300/90">
                    {getTeamById(match.teams, match.toss.winnerTeamId).shortName}{' '}
                    {match.toss.decision === 'bat' ? t.tossWonBat : t.tossWonBowl}
                  </span>
                </span>
              )}
            </p>
          </div>

          <div className="text-right shrink-0">
            <div className="font-display text-[1.3rem] min-[360px]:text-[1.675rem] sm:text-[2.8rem] md:text-[3.55rem] font-bold tracking-tight text-white tabular-nums leading-none">
              {inn.runs}
              <span className="text-slate-500 mx-0.5">/</span>
              <span className={accentText}>{inn.wickets}</span>
            </div>
            <div className="text-[10px] sm:text-sm md:text-base font-mono-num text-slate-300 tabular-nums whitespace-nowrap bn-text leading-tight mt-0.5">
              <span className="text-white font-semibold">
                {formatLocalizedNumber(formatOvers(inn.legalBalls), language)}
              </span>
              <span className="text-slate-500">
                /{formatLocalizedNumber(`${match.rules.oversLimit}.0`, language)}{' '}
                {t.oversUnit}
              </span>
            </div>
          </div>
        </div>

        {/* Run Rates / Target Strip */}
        <div
          className={`lg:col-span-5 grid gap-1.5 sm:gap-2.5 lg:border-l lg:border-white/10 lg:pl-5 ${
            inn.inningsNumber === 2 && match.target !== null
              ? 'grid-cols-3'
              : 'grid-cols-2'
          }`}
        >
          <div className="rounded-lg sm:rounded-xl bg-[#131e1a] border border-white/5 px-2 sm:px-3 py-[0.15rem] sm:py-2 min-w-0 flex sm:block items-baseline justify-between gap-1">
            <div className="text-[10px] sm:text-[11px] text-slate-400 truncate">
              {t.crrLabel}
            </div>
            <div className="font-mono-num text-xs sm:text-lg font-bold text-emerald-400 tabular-nums sm:mt-0.5">
              {crr}
            </div>
          </div>

          {inn.inningsNumber === 2 && match.target !== null ? (
            <>
              <div className="rounded-lg sm:rounded-xl bg-[#131e1a] border border-amber-500/20 px-2 sm:px-3 py-[0.15rem] sm:py-2 min-w-0 flex sm:block items-baseline justify-between gap-1">
                <div className="text-[10px] sm:text-[11px] text-amber-300/80 truncate">
                  {t.targetLabel}
                </div>
                <div className="font-mono-num text-xs sm:text-lg font-bold text-amber-400 tabular-nums sm:mt-0.5">
                  {match.target}
                </div>
              </div>
              <div className="rounded-lg sm:rounded-xl bg-[#131e1a] border border-white/5 px-2 sm:px-3 py-[0.15rem] sm:py-2 min-w-0 flex sm:block items-baseline justify-between gap-1">
                <div className="text-[10px] sm:text-[11px] text-slate-400 truncate">
                  {t.rrrLabel}
                </div>
                <div className="font-mono-num text-xs sm:text-lg font-bold text-amber-300 tabular-nums sm:mt-0.5">
                  {rrr}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-lg sm:rounded-xl bg-[#131e1a] border border-white/5 px-2 sm:px-3 py-[0.15rem] sm:py-2 min-w-0 flex sm:block items-baseline justify-between gap-1">
              <div className="text-[10px] sm:text-[11px] text-slate-400 truncate">
                {t.extrasLabel}
              </div>
              <div className="font-mono-num text-xs sm:text-lg font-bold text-slate-200 tabular-nums sm:mt-0.5">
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
          <div className="mt-[0.275rem] sm:mt-3 pt-[0.275rem] sm:pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] sm:text-sm">
            <span className="text-amber-300 font-medium truncate">
              {t.needRunsPrefix}{' '}
              <strong className="font-mono-num text-white">{runsNeeded}</strong>{' '}
              {t.runsWord} {t.ballsRemainingPrefix}{' '}
              <strong className="font-mono-num text-white">
                {remainingBalls}
              </strong>{' '}
              {t.ballsWord}
            </span>
            <span className="text-[10px] sm:text-xs text-slate-400 bn-text whitespace-nowrap shrink-0">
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
        <div className="mt-2.5 sm:mt-4 rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-amber-300">
              {t.inningsBreakTitle} {match.target} {t.runsWord}.
            </p>
            <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5">
              {t.inningsBreakSub}
            </p>
          </div>
          <button
            type="button"
            onClick={onStartSecondInningsClick}
            className="min-h-[42px] sm:min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.startSecondInnings}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Match Completed Banner */}
      {match.status === 'completed' && (
        <div className="mt-2.5 sm:mt-4 rounded-xl bg-emerald-500/15 border border-emerald-500/35 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
              <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-base font-bold text-white leading-snug">
                {formatMatchResultDisplay(match, language) ?? ''}
              </p>
              <p className="text-[11px] sm:text-xs text-emerald-300/90 mt-0.5">
                {t.matchCompletedSub}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={exportingPdf}
              onClick={handleDownloadPdf}
              className="min-h-[40px] sm:min-h-[44px] px-3 sm:px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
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
              className="min-h-[40px] sm:min-h-[44px] px-3 sm:px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.viewScorecard}
            </button>
            <button
              type="button"
              onClick={onOpenNewMatch}
              className="min-h-[40px] sm:min-h-[44px] px-3 sm:px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.newMatch}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
