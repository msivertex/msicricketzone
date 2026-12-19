import { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Calendar,
  Edit2,
  FileDown,
  Loader2,
  Shield,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { BRAND_LOGO_URL } from '../constants/brand';
import { getMatchesWord, Translations } from '../i18n/translations';
import { MatchState, Player, Team } from '../types/cricket';
import {
  calculateEconomy,
  calculateStrikeRate,
  filterAppearancesByPeriod,
  formatOvers,
  getPlayerDetailedBreakdown,
  StatsPeriod,
} from '../utils/cricketEngine';
import { exportPlayerProfilePdf } from '../utils/pdfExporter';
import { CaptainBadge, ViceCaptainBadge, WicketKeeperBadge } from './CaptainBadge';
import { PlayerAvatar } from './PlayerAvatar';

interface PlayerProfileModalProps {
  player: Player;
  team?: Team | null;
  allMatches: MatchState[];
  t: Translations;
  onClose: () => void;
  onEdit?: (player: Player) => void;
  onDelete?: (player: Player) => void;
  canDelete?: boolean;
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function PlayerProfileModal({
  player,
  team,
  allMatches,
  t,
  onClose,
  onEdit,
  onDelete,
  canDelete = false,
}: PlayerProfileModalProps) {
  const effectiveTeam: Team = team ?? {
    id: 'pool',
    name: t.squadsTitle,
    shortName: t.freePoolBadge,
    accent: 'emerald',
    players: [player],
  };
  const now = new Date();
  const [viewMode, setViewMode] = useState<'match' | 'overall' | 'tournament'>(
    'match'
  );
  const [period, setPeriod] = useState<StatsPeriod>('all');
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth());
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const breakdown = useMemo(
    () => getPlayerDetailedBreakdown(allMatches, player.id),
    [allMatches, player.id]
  );
  const { matchWise, tournamentWise } = breakdown;

  const availableYears = useMemo(() => {
    const years = new Set<number>([now.getFullYear()]);
    for (const m of matchWise) {
      years.add(new Date(m.createdAt).getFullYear());
    }
    return Array.from(years).sort((a, b) => b - a);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchWise]);

  const periodData = useMemo(
    () =>
      viewMode === 'overall'
        ? filterAppearancesByPeriod(
            matchWise,
            period,
            selectedYear,
            selectedMonth
          )
        : { filtered: matchWise, totals: breakdown.totals },
    [viewMode, matchWise, breakdown.totals, period, selectedYear, selectedMonth]
  );

  const totals = periodData.totals;
  const activeRows = periodData.filtered;

  const outsCount = Math.max(0, totals.inningsBatted - totals.notOuts);
  const batAvg =
    totals.inningsBatted === 0
      ? '0.0'
      : outsCount === 0
      ? `${totals.runs}.0*`
      : (totals.runs / outsCount).toFixed(1);
  const batSr = calculateStrikeRate(totals.runs, totals.balls);
  const bowlEco = calculateEconomy(totals.runsConceded, totals.ballsBowled);
  const highScore = `${totals.highest}${
    totals.highestNotOut && totals.inningsBatted > 0 ? '*' : ''
  }`;
  const bestBowl =
    totals.ballsBowled > 0
      ? `${totals.bestBowlingWickets}/${totals.bestBowlingRuns}`
      : '--';

  const currentPeriodLabel =
    period === 'all'
      ? t.allTimeLabel
      : period === 'yearly'
      ? `${selectedYear}`
      : `${MONTH_NAMES[selectedMonth]} ${selectedYear}`;

  const handleDownloadPdf = async (
    mode: 'match' | 'overall' | 'tournament',
    singleMatchId?: string
  ) => {
    const key = singleMatchId ? `match_${singleMatchId}` : mode;
    setExportingKey(key);
    try {
      await exportPlayerProfilePdf({
        player,
        team: effectiveTeam,
        matches: allMatches,
        mode,
        period: mode === 'overall' ? period : 'all',
        year: selectedYear,
        month: selectedMonth,
        periodLabel: mode === 'overall' ? currentPeriodLabel : undefined,
        singleMatchId,
        t,
      });
    } finally {
      setExportingKey(null);
    }
  };

  const roleCards = (() => {
    if (player.role === 'Bowler') {
      return [
        {
          label: t.wicketsLabel,
          val: String(totals.wickets),
          sub: `${t.bestBowlingLabel}: ${bestBowl}`,
          accent: 'text-amber-400',
        },
        {
          label: t.economyLabel,
          val: bowlEco,
          sub: `${formatOvers(totals.ballsBowled)} ${t.oversUnit} · ${totals.maidens}M`,
          accent: 'text-emerald-400',
        },
        {
          label: t.runsBallsLabel,
          val: String(totals.runs),
          sub: `${t.highestLabel} ${highScore} · Avg ${batAvg}`,
          accent: 'text-white',
        },
        {
          label: `${t.catchesLabel} / ${t.runOutsLabel}`,
          val: `${totals.catches + totals.runOuts}`,
          sub: `${totals.matches} ${getMatchesWord(totals.matches, t)}`,
          accent: 'text-sky-300',
        },
      ];
    }
    if (player.role === 'Wicket-keeper') {
      return [
        {
          label: t.runsBallsLabel,
          val: String(totals.runs),
          sub: `${t.highestLabel} ${highScore} · ${t.battingAvgLabel} ${batAvg}`,
          accent: 'text-emerald-400',
        },
        {
          label: t.strikeRateLabel,
          val: batSr,
          sub: `${totals.fours}×4 · ${totals.sixes}×6`,
          accent: 'text-white',
        },
        {
          label: t.dismissalsLabel,
          val: String(totals.catches + totals.stumpings),
          sub: `${totals.catches}C · ${totals.stumpings}ST`,
          accent: 'text-amber-400',
        },
        {
          label: `${t.matchesLabel} / ${t.runOutsLabel}`,
          val: String(totals.matches),
          sub: `${totals.runOuts} ${t.runOutsLabel}`,
          accent: 'text-sky-300',
        },
      ];
    }
    if (player.role === 'All-rounder') {
      return [
        {
          label: t.runsBallsLabel,
          val: String(totals.runs),
          sub: `${t.highestLabel} ${highScore} · SR ${batSr}`,
          accent: 'text-emerald-400',
        },
        {
          label: t.wicketsLabel,
          val: String(totals.wickets),
          sub: `${t.bestBowlingLabel} ${bestBowl} · ECO ${bowlEco}`,
          accent: 'text-amber-400',
        },
        {
          label: `${t.battingAvgLabel} / ${t.foursSixesLabel}`,
          val: batAvg,
          sub: `${totals.fours}×4 · ${totals.sixes}×6`,
          accent: 'text-white',
        },
        {
          label: `${t.catchesLabel} / ${t.runOutsLabel}`,
          val: String(totals.catches + totals.runOuts + totals.stumpings),
          sub: `${formatOvers(totals.ballsBowled)} ${t.oversShortLabel} · ${totals.maidens}M`,
          accent: 'text-sky-300',
        },
      ];
    }
    return [
      {
        label: t.runsBallsLabel,
        val: String(totals.runs),
        sub: `${totals.balls} ${t.ballsWord} · HS ${highScore}`,
        accent: 'text-emerald-400',
      },
      {
        label: `${t.battingAvgLabel} / ${t.strikeRateLabel}`,
        val: batAvg,
        sub: `SR ${batSr} · ${totals.notOuts} NO`,
        accent: 'text-white',
      },
      {
        label: t.foursSixesLabel,
        val: `${totals.fours} / ${totals.sixes}`,
        sub: `${totals.matches} ${getMatchesWord(totals.matches, t)}`,
        accent: 'text-amber-400',
      },
      {
        label: `${t.wicketsLabel} / BBI`,
        val: String(totals.wickets),
        sub: `BBI ${bestBowl} · ECO ${bowlEco}`,
        accent: 'text-sky-300',
      },
    ];
  })();

  const distinctTeamsCount = new Set(matchWise.map((m) => m.playerTeamShort)).size;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.playerProfileTitle}
    >
      <div className="w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#0e1613] border border-white/15 shadow-2xl">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 px-4 sm:px-5 py-3.5 bg-[#0e1613]/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={BRAND_LOGO_URL}
              alt="MSI Cricket Zone"
              className="w-8 h-8 rounded-lg object-cover border border-amber-400/35 shrink-0"
            />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white truncate">
                {t.playerProfileTitle}
              </h3>
              <p className="text-[11px] text-slate-400 truncate">
                {distinctTeamsCount > 1
                  ? `${distinctTeamsCount} teams across ${matchWise.length} ${getMatchesWord(matchWise.length, t).toLowerCase()}`
                  : effectiveTeam.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 cursor-pointer shrink-0"
            aria-label={t.closeLabel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {/* Player Identity Card */}
          <div className="rounded-2xl bg-[#131e1a] border border-white/10 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <PlayerAvatar player={player} accent={effectiveTeam.accent} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-base sm:text-xl font-bold text-white truncate">
                    {player.name}
                  </h4>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-bold text-emerald-300 whitespace-nowrap">
                    {player.role}
                  </span>
                </div>
                <div className="text-xs text-slate-300 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>
                    {t.ageLabel} {player.age}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">#{player.jerseyNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{player.battingStyle}</span>
                  {player.bowlingStyle !== 'None' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{player.bowlingStyle}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
              {team && (
                <div className="flex items-center gap-1.5">
                  <Shield
                    className={`w-4 h-4 ${
                      team.accent === 'amber' ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  />
                  <span className="font-mono-num text-xs font-bold px-2 py-1 rounded bg-white/10 text-white">
                    {team.shortName}
                  </span>
                </div>
              )}
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(player)}
                  className="min-h-[36px] px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>{t.editPlayerBtn}</span>
                </button>
              )}
              {onDelete && canDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete((prev) => !prev)}
                  className="min-h-[36px] px-3 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/15 text-xs font-semibold text-rose-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.deletePlayerBtn}</span>
                </button>
              )}
            </div>
          </div>

          {confirmDelete && onDelete && canDelete && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 p-3 flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <span className="text-rose-200 font-medium">{t.confirmDeletePlayer}</span>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[36px] px-3 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 font-semibold cursor-pointer"
                >
                  {t.no}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(player);
                    setConfirmDelete(false);
                    onClose();
                  }}
                  className="min-h-[36px] px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
                >
                  {t.yesDelete}
                </button>
              </div>
            </div>
          )}

          {/* Primary View Mode Tabs: Match-wise / Overall / Tournament-wise */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex p-1 rounded-xl bg-[#131d19] border border-white/10 flex-wrap">
              <button
                type="button"
                onClick={() => setViewMode('match')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'match'
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.matchWiseTab} ({matchWise.length})
              </button>
              <button
                type="button"
                onClick={() => setViewMode('overall')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'overall'
                    ? 'bg-sky-400 text-slate-950 font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.overallTab}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('tournament')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'tournament'
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.tournamentWiseTab} ({tournamentWise.length})
              </button>
            </div>

            {/* Period Filter Controls (Visible in Overall/Period tab) */}
            {viewMode === 'overall' && (
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all' as const, label: t.allTimeLabel },
                    { id: 'yearly' as const, label: t.yearlyLabel },
                    { id: 'monthly' as const, label: t.monthlyLabel },
                  ]
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPeriod(p.id)}
                    className={`min-h-[34px] px-2.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                      period === p.id
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-[#121c18] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}

                {(period === 'yearly' || period === 'monthly') && (
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="min-h-[34px] rounded-lg bg-[#121c18] border border-white/15 px-2 text-xs font-mono-num text-white"
                  >
                    {availableYears.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                )}

                {period === 'monthly' && (
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="min-h-[34px] rounded-lg bg-[#121c18] border border-white/15 px-2 text-xs font-mono-num text-white"
                  >
                    {MONTH_NAMES.map((m, idx) => (
                      <option key={m} value={idx}>
                        {m}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
          </div>

          {/* Role-Tailored Summary KPI Cards (Filtered by period in Overall mode) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {roleCards.map((c) => (
              <div
                key={c.label}
                className="rounded-xl bg-[#121c18] border border-white/10 p-3 min-w-0"
              >
                <div className="text-[11px] text-slate-400 truncate">
                  {c.label}
                </div>
                <div
                  className={`font-display text-2xl font-bold tabular-nums mt-0.5 ${c.accent}`}
                >
                  {c.val}
                </div>
                <div className="text-[10px] font-mono-num text-slate-300 truncate mt-0.5">
                  {c.sub}
                </div>
              </div>
            ))}
          </div>

          {/* Complete Career Stats Grid */}
          <div className="rounded-xl bg-[#101916] border border-white/10 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-300">
                {t.careerOverviewTitle}
              </span>
              <span className="text-[10px] font-mono-num text-slate-400">
                {viewMode === 'overall' ? currentPeriodLabel : t.allTimeLabel}
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs">
              {[
                { label: t.matchesLabel, value: String(totals.matches) },
                { label: t.inningsBattedLabel, value: String(totals.inningsBatted) },
                { label: t.totalRunsLabel, value: String(totals.runs), highlight: 'text-emerald-300' },
                { label: t.highestLabel, value: highScore },
                { label: t.battingAvgLabel, value: batAvg },
                { label: t.ballsFacedLabel, value: String(totals.balls) },
                { label: t.foursLabel, value: String(totals.fours) },
                { label: t.sixesLabel, value: String(totals.sixes) },
                { label: t.wicketsLabel, value: String(totals.wickets), highlight: 'text-amber-300' },
                { label: t.bestBowlingLabel, value: bestBowl },
                { label: t.catchesLabel, value: String(totals.catches), highlight: 'text-sky-300' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg bg-[#0b120f] border border-white/5 px-2.5 py-2 min-w-0"
                >
                  <div className="text-[10px] text-slate-400 truncate">
                    {item.label}
                  </div>
                  <div
                    className={`font-mono-num text-sm font-bold tabular-nums mt-0.5 ${
                      item.highlight ?? 'text-white'
                    }`}
                  >
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PDF Export Action Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              disabled={exportingKey !== null}
              onClick={() => handleDownloadPdf('match')}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 text-center leading-tight transition-colors cursor-pointer"
            >
              {exportingKey === 'match' ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <FileDown className="w-4 h-4 shrink-0" />
              )}
              <span className="whitespace-normal break-words">
                {exportingKey === 'match'
                  ? t.generatingPdf
                  : t.downloadMatchWisePdf}
              </span>
            </button>

            <button
              type="button"
              disabled={exportingKey !== null}
              onClick={() => handleDownloadPdf('overall')}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-50 text-slate-950 font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 text-center leading-tight transition-colors cursor-pointer"
            >
              {exportingKey === 'overall' ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <BarChart3 className="w-4 h-4 shrink-0" />
              )}
              <span className="whitespace-normal break-words">
                {exportingKey === 'overall'
                  ? t.generatingPdf
                  : `${t.downloadOverallPdf} (${currentPeriodLabel})`}
              </span>
            </button>

            <button
              type="button"
              disabled={exportingKey !== null}
              onClick={() => handleDownloadPdf('tournament')}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 text-center leading-tight transition-colors cursor-pointer"
            >
              {exportingKey === 'tournament' ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Award className="w-4 h-4 shrink-0" />
              )}
              <span className="whitespace-normal break-words">
                {exportingKey === 'tournament'
                  ? t.generatingPdf
                  : t.downloadTournamentWisePdf}
              </span>
            </button>
          </div>

          {/* VIEW 1: Match-Wise List (with Team played for, Opponent, Result, & single-match PDF) */}
          {viewMode === 'match' &&
            (matchWise.length === 0 ? (
              <div className="rounded-xl bg-[#121c18] border border-white/10 p-6 text-center text-xs text-slate-400">
                {t.noPlayerMatches}
              </div>
            ) : (
              <div className="space-y-2.5">
                {matchWise.map((m) => (
                  <div
                    key={m.matchId}
                    className="rounded-xl bg-[#121c18] border border-white/10 p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-bold text-white">
                          <span className="truncate">{m.matchTitle}</span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 font-mono-num text-[10px] text-emerald-300 shrink-0">
                            {m.playerTeamShort}
                          </span>
                          {m.isCaptain && <CaptainBadge />}
                          {m.isViceCaptain && !m.isCaptain && <ViceCaptainBadge />}
                          {m.isWicketKeeper && <WicketKeeperBadge />}
                          <span className="text-slate-400 font-normal text-xs">
                            {t.vs} {m.opponentTeamShort}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-0.5">
                          <Calendar className="w-3 h-3 shrink-0" />
                          <span>
                            {new Date(m.createdAt).toLocaleDateString(undefined, {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-300 truncate">
                            {m.playerTeamName}
                          </span>
                          {m.resultText && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-300/90 truncate">
                                {m.resultText}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={exportingKey !== null}
                        onClick={() => handleDownloadPdf('match', m.matchId)}
                        className="min-h-[30px] px-2.5 rounded-lg bg-white/5 hover:bg-emerald-500/15 border border-white/10 text-[11px] font-semibold text-emerald-300 flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-40"
                      >
                        {exportingKey === `match_${m.matchId}` ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <FileDown className="w-3 h-3" />
                        )}
                        <span>{t.downloadThisMatchPdf}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono-num">
                      <div className="rounded-lg bg-[#0d1512] px-2.5 py-1.5">
                        <span className="text-[10px] text-slate-400 block">
                          {t.batterCol}
                        </span>
                        <span className="font-bold text-white">
                          {m.batted
                            ? `${m.runs}${m.isOut ? '' : '*'} (${m.balls}) · ${m.fours}×4 ${m.sixes}×6 · SR ${calculateStrikeRate(
                                m.runs,
                                m.balls
                              )}`
                            : 'DNB'}
                        </span>
                      </div>
                      <div className="rounded-lg bg-[#0d1512] px-2.5 py-1.5">
                        <span className="text-[10px] text-slate-400 block">
                          {t.bowlerCol}
                        </span>
                        <span className="font-bold text-amber-300">
                          {m.bowled
                            ? `${formatOvers(m.ballsBowled)}-${m.maidens}-${m.runsConceded}-${m.wickets} (ECO ${calculateEconomy(
                                m.runsConceded,
                                m.ballsBowled
                              )})`
                            : '--'}
                        </span>
                      </div>
                      <div className="rounded-lg bg-[#0d1512] px-2.5 py-1.5">
                        <span className="text-[10px] text-slate-400 block">
                          {t.dismissalsLabel}
                        </span>
                        <span className="font-bold text-sky-300">
                          {m.catches}C · {m.stumpings}ST · {m.runOuts}RO
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}

          {/* VIEW 2: Overall / Period Summary + Full Match-by-Match Table */}
          {viewMode === 'overall' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white">
                  {t.matchByMatchTitle} ({currentPeriodLabel})
                </span>
                <span className="font-mono-num text-sky-300">
                  {activeRows.length} {getMatchesWord(activeRows.length, t)}
                </span>
              </div>

              {activeRows.length === 0 ? (
                <div className="rounded-xl bg-[#121c18] border border-white/10 p-6 text-center text-xs text-slate-400">
                  {t.noPlayerMatches}
                </div>
              ) : (
                <div className="rounded-xl bg-[#121c18] border border-white/10 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#16231e] border-b border-white/10 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                          <th className="py-2.5 px-3">{t.matchNameLabel}</th>
                          <th className="py-2.5 px-2">{t.teamPlayedForCol}</th>
                          <th className="py-2.5 px-2">{t.opponentCol}</th>
                          <th className="py-2.5 px-2 text-right font-mono-num">
                            {t.runsCol}
                          </th>
                          <th className="py-2.5 px-2 text-right font-mono-num">
                            {t.ballsCol}
                          </th>
                          <th className="py-2.5 px-2 text-right font-mono-num">
                            Bowl
                          </th>
                          <th className="py-2.5 px-3 text-right">{t.resultCol}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {activeRows.map((m) => (
                          <tr key={m.matchId} className="hover:bg-white/[0.02]">
                            <td className="py-2.5 px-3 min-w-[140px]">
                              <div className="font-semibold text-white truncate max-w-[180px]">
                                {m.matchTitle}
                              </div>
                              <div className="text-[10px] text-slate-400 font-mono-num">
                                {new Date(m.createdAt).toLocaleDateString(
                                  undefined,
                                  {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                  }
                                )}
                              </div>
                            </td>
                            <td className="py-2.5 px-2 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1 font-mono-num font-bold text-emerald-300">
                                {m.playerTeamShort}
                                {m.isCaptain && <CaptainBadge />}
                                {m.isViceCaptain && !m.isCaptain && <ViceCaptainBadge />}
                                {m.isWicketKeeper && <WicketKeeperBadge />}
                              </span>
                            </td>
                            <td className="py-2.5 px-2 font-mono-num text-slate-300 whitespace-nowrap">
                              {m.opponentTeamShort}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono-num font-bold text-white whitespace-nowrap">
                              {m.batted ? `${m.runs}${m.isOut ? '' : '*'}` : 'DNB'}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono-num text-slate-300 whitespace-nowrap">
                              {m.batted ? m.balls : '--'}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono-num text-amber-300 whitespace-nowrap">
                              {m.bowled
                                ? `${formatOvers(m.ballsBowled)}-${m.runsConceded}-${m.wickets}`
                                : '--'}
                            </td>
                            <td className="py-2.5 px-3 text-right text-[10px] text-slate-300 max-w-[140px] truncate">
                              {m.resultText || m.status.toUpperCase()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 3: Tournament-Wise Summary */}
          {viewMode === 'tournament' &&
            (tournamentWise.length === 0 ? (
              <div className="rounded-xl bg-[#121c18] border border-white/10 p-6 text-center text-xs text-slate-400">
                {t.noPlayerMatches}
              </div>
            ) : (
              <div className="space-y-2.5">
                {tournamentWise.map((tr) => {
                  const trOuts = Math.max(0, tr.inningsBatted - tr.notOuts);
                  const trAvg =
                    tr.inningsBatted === 0
                      ? '0.0'
                      : trOuts === 0
                      ? `${tr.runs}.0*`
                      : (tr.runs / trOuts).toFixed(1);
                  return (
                    <div
                      key={tr.tournamentName}
                      className="rounded-xl bg-[#121c18] border border-white/10 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                          <span className="text-xs sm:text-sm font-bold text-white truncate">
                            {tr.tournamentName}
                          </span>
                        </div>
                        <span className="text-xs font-mono-num text-emerald-300 shrink-0">
                          {tr.matches} {getMatchesWord(tr.matches, t)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono-num">
                        <div className="rounded-lg bg-[#0d1512] px-2.5 py-1.5">
                          <span className="text-[10px] text-slate-400 block">
                            {t.runsBallsLabel}
                          </span>
                          <span className="font-bold text-white">
                            {tr.runs} ({tr.highest}
                            {tr.highestNotOut && tr.inningsBatted > 0 ? '*' : ''})
                          </span>
                        </div>
                        <div className="rounded-lg bg-[#0d1512] px-2.5 py-1.5">
                          <span className="text-[10px] text-slate-400 block">
                            {t.battingAvgLabel} / {t.strikeRateLabel}
                          </span>
                          <span className="font-bold text-emerald-300">
                            {trAvg} / {calculateStrikeRate(tr.runs, tr.balls)}
                          </span>
                        </div>
                        <div className="rounded-lg bg-[#0d1512] px-2.5 py-1.5">
                          <span className="text-[10px] text-slate-400 block">
                            {t.wicketsLabel} ({t.economyLabel})
                          </span>
                          <span className="font-bold text-amber-300">
                            {tr.ballsBowled > 0
                              ? `${tr.wickets}W (${calculateEconomy(
                                  tr.runsConceded,
                                  tr.ballsBowled
                                )})`
                              : '--'}
                          </span>
                        </div>
                        <div className="rounded-lg bg-[#0d1512] px-2.5 py-1.5">
                          <span className="text-[10px] text-slate-400 block">
                            {t.dismissalsLabel}
                          </span>
                          <span className="font-bold text-sky-300">
                            {tr.catches}C · {tr.stumpings}ST · {tr.runOuts}RO
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
