import { RefreshCw } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { DeliveryEvent, MatchState } from '../types/cricket';
import {
  calculateEconomy,
  calculateStrikeRate,
  formatOvers,
  getPlayerById,
  getTeamById,
  isPlayerCaptain,
  isPlayerViceCaptain,
  isPlayerWicketKeeper,
} from '../utils/cricketEngine';
import { CaptainBadge, ViceCaptainBadge, WicketKeeperBadge } from './CaptainBadge';
import { PlayerAvatar } from './PlayerAvatar';

interface ActivePlayersPanelProps {
  match: MatchState;
  t: Translations;
  onChangeBowler: () => void;
}

function getDeliveryChipStyle(d: DeliveryEvent): string {
  if (d.isWicket) {
    return 'bg-rose-600/90 text-white border-rose-400/60 font-bold';
  }
  if (d.runsOffBat === 6) {
    return 'bg-emerald-500 text-slate-950 border-emerald-300 font-bold';
  }
  if (d.runsOffBat === 4) {
    return 'bg-emerald-600/35 text-emerald-200 border-emerald-400/50 font-bold';
  }
  if (d.extraType === 'wide' || d.extraType === 'noball') {
    return 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-semibold';
  }
  if (d.extraType === 'bye' || d.extraType === 'legbye') {
    return 'bg-sky-500/15 text-sky-300 border-sky-500/35 font-semibold';
  }
  if (d.totalRuns === 0) {
    return 'bg-[#16211c] text-slate-400 border-white/10';
  }
  return 'bg-[#1a2822] text-slate-100 border-white/15 font-semibold';
}

export function ActivePlayersPanel({
  match,
  t,
  onChangeBowler,
}: ActivePlayersPanelProps) {
  const inn = match.innings[match.currentInningsIndex];
  if (!inn) return null;

  const battingTeam = getTeamById(match.teams, inn.battingTeamId);
  const bowlingTeam = getTeamById(match.teams, inn.bowlingTeamId);

  const striker = getPlayerById(match.teams, inn.strikerId);
  const nonStriker = getPlayerById(match.teams, inn.nonStrikerId);
  const bowler = getPlayerById(match.teams, inn.currentBowlerId);

  const strikerStat = inn.strikerId ? inn.batterStats[inn.strikerId] : undefined;
  const nonStrikerStat = inn.nonStrikerId
    ? inn.batterStats[inn.nonStrikerId]
    : undefined;
  const bowlerStat = inn.currentBowlerId
    ? inn.bowlerStats[inn.currentBowlerId]
    : undefined;

  const legalBallsInThisOver = inn.currentOverDeliveries.filter(
    (d) => d.isLegal
  ).length;
  const remainingSlots = Math.max(0, 6 - legalBallsInThisOver);
  const maxOvers = Math.max(1, match.rules.oversLimit);
  const rawOver =
    inn.isCompleted && inn.legalBalls > 0
      ? Math.ceil(inn.legalBalls / 6)
      : Math.floor(inn.legalBalls / 6) + 1;
  const currentOverNumber = Math.min(maxOvers, Math.max(1, rawOver));
  const currentOverRuns = inn.currentOverDeliveries.reduce(
    (s, d) => s + d.totalRuns,
    0
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-2 sm:gap-4">
      {/* Batters Card */}
      <div className="rounded-xl sm:rounded-2xl bg-[#0e1613] border border-white/10 overflow-hidden min-w-0">
        <div className="px-2.5 sm:px-4 py-1 sm:py-2.5 bg-[#121c18] border-b border-white/10 flex items-center justify-between gap-2">
          <h2 className="text-[11px] sm:text-sm font-semibold text-slate-200 truncate">
            {t.battersTitle}
          </h2>
        </div>

        <div className="divide-y divide-white/10">
          {/* Striker */}
          <div
            className={`px-2.5 py-1.5 sm:p-4 transition-colors ${
              striker ? 'bg-emerald-500/[0.06]' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <div className="sm:hidden shrink-0">
                  <PlayerAvatar
                    player={striker}
                    accent={battingTeam.accent}
                    size="sm"
                  />
                </div>
                <div className="hidden sm:block shrink-0">
                  <PlayerAvatar
                    player={striker}
                    accent={battingTeam.accent}
                    size="md"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-white text-xs sm:text-base flex items-center gap-1 min-w-0 leading-tight">
                    <span className="truncate">{striker?.name ?? t.notSelected}</span>
                    {isPlayerCaptain(battingTeam, striker?.id) && <CaptainBadge />}
                    {isPlayerViceCaptain(battingTeam, striker?.id) &&
                      !isPlayerCaptain(battingTeam, striker?.id) && <ViceCaptainBadge />}
                    {isPlayerWicketKeeper(battingTeam, striker?.id) && <WicketKeeperBadge />}
                  </div>
                  <div className="text-[10px] sm:text-xs text-slate-400 flex items-center gap-1 mt-0.5 min-w-0 leading-tight">
                    <span className="font-bold text-emerald-400 whitespace-nowrap shrink-0">
                      ★ {t.strikerBadge}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="whitespace-nowrap shrink-0">
                      {t.ageLabel} {striker?.age ?? '-'}
                    </span>
                    <span aria-hidden="true" className="hidden sm:inline">
                      ·
                    </span>
                    <span className="truncate hidden sm:inline">
                      {striker?.battingStyle}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="font-mono-num text-base sm:text-2xl font-bold text-white tabular-nums leading-none sm:leading-tight">
                  {strikerStat?.runs ?? 0}
                  <span className="text-[11px] sm:text-sm font-normal text-slate-400 ml-0.5 sm:ml-1">
                    ({strikerStat?.balls ?? 0})
                  </span>
                </div>
                <div className="text-[9.5px] sm:text-[11px] font-mono-num text-slate-400 tabular-nums mt-0.5 whitespace-nowrap leading-none sm:leading-tight">
                  4s:<span className="text-slate-200">{strikerStat?.fours ?? 0}</span>{' '}
                  6s:<span className="text-slate-200">{strikerStat?.sixes ?? 0}</span>{' '}
                  SR:
                  <span className="text-emerald-300">
                    {calculateStrikeRate(
                      strikerStat?.runs ?? 0,
                      strikerStat?.balls ?? 0
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Non-Striker */}
          <div className="px-2.5 py-1.5 sm:p-4">
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <div className="sm:hidden shrink-0">
                  <PlayerAvatar
                    player={nonStriker}
                    accent={battingTeam.accent}
                    size="sm"
                  />
                </div>
                <div className="hidden sm:block shrink-0">
                  <PlayerAvatar
                    player={nonStriker}
                    accent={battingTeam.accent}
                    size="md"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-slate-200 text-xs sm:text-base flex items-center gap-1 min-w-0 leading-tight">
                    <span className="truncate">{nonStriker?.name ?? t.notSelected}</span>
                    {isPlayerCaptain(battingTeam, nonStriker?.id) && <CaptainBadge />}
                    {isPlayerViceCaptain(battingTeam, nonStriker?.id) &&
                      !isPlayerCaptain(battingTeam, nonStriker?.id) && <ViceCaptainBadge />}
                    {isPlayerWicketKeeper(battingTeam, nonStriker?.id) && <WicketKeeperBadge />}
                  </div>
                  <div className="text-[10px] sm:text-xs text-slate-400 flex items-center gap-1 mt-0.5 min-w-0 leading-tight">
                    <span className="text-slate-300 whitespace-nowrap shrink-0">
                      {t.nonStrikerLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="whitespace-nowrap shrink-0">
                      {t.ageLabel} {nonStriker?.age ?? '-'}
                    </span>
                    <span aria-hidden="true" className="hidden sm:inline">
                      ·
                    </span>
                    <span className="truncate hidden sm:inline">
                      {nonStriker?.battingStyle}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="font-mono-num text-sm sm:text-xl font-bold text-slate-200 tabular-nums leading-none sm:leading-tight">
                  {nonStrikerStat?.runs ?? 0}
                  <span className="text-[11px] sm:text-sm font-normal text-slate-400 ml-0.5 sm:ml-1">
                    ({nonStrikerStat?.balls ?? 0})
                  </span>
                </div>
                <div className="text-[9.5px] sm:text-[11px] font-mono-num text-slate-400 tabular-nums mt-0.5 whitespace-nowrap leading-none sm:leading-tight">
                  4s:<span className="text-slate-300">{nonStrikerStat?.fours ?? 0}</span>{' '}
                  6s:<span className="text-slate-300">{nonStrikerStat?.sixes ?? 0}</span>{' '}
                  SR:
                  <span className="text-slate-300">
                    {calculateStrikeRate(
                      nonStrikerStat?.runs ?? 0,
                      nonStrikerStat?.balls ?? 0
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Current Bowler & This Over Tracker */}
      <div className="rounded-xl sm:rounded-2xl bg-[#0e1613] border border-white/10 overflow-hidden min-w-0 flex flex-col justify-between">
        <div className="px-2.5 sm:px-4 py-[0.25rem] sm:py-2.5 bg-[#121c18] border-b border-white/10 flex items-center justify-between gap-2">
          <h2 className="text-[0.5875rem] sm:text-sm font-semibold text-slate-200 truncate">
            {t.bowlerTitle}
          </h2>
          <button
            type="button"
            onClick={onChangeBowler}
            disabled={match.status !== 'live'}
            className="min-h-[1.6rem] sm:min-h-[36px] px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[0.556rem] sm:text-xs font-medium text-amber-300 flex items-center gap-1 transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" />
            <span>{t.changeBowler}</span>
          </button>
        </div>

        <div className="px-2.5 pt-[0.175rem] pb-[0.275rem] sm:p-4 space-y-[0.175rem] sm:space-y-4">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <div className="sm:hidden shrink-0">
                <PlayerAvatar
                  player={bowler}
                  accent={bowlingTeam.accent}
                  size="sm"
                />
              </div>
              <div className="hidden sm:block shrink-0">
                <PlayerAvatar
                  player={bowler}
                  accent={bowlingTeam.accent}
                  size="md"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-white text-[0.65rem] sm:text-base flex items-center gap-1 min-w-0 leading-tight">
                  <span className="truncate">{bowler?.name ?? t.selectBowler}</span>
                  {isPlayerCaptain(bowlingTeam, bowler?.id) && <CaptainBadge />}
                  {isPlayerViceCaptain(bowlingTeam, bowler?.id) &&
                    !isPlayerCaptain(bowlingTeam, bowler?.id) && <ViceCaptainBadge />}
                  {isPlayerWicketKeeper(bowlingTeam, bowler?.id) && <WicketKeeperBadge />}
                </div>
                <div className="text-[0.525rem] sm:text-xs text-slate-400 flex items-center gap-1 mt-0.5 truncate leading-tight">
                  <span className="shrink-0">
                    {t.ageLabel} {bowler?.age ?? '-'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">
                    {bowler?.bowlingStyle !== 'None'
                      ? bowler?.bowlingStyle
                      : bowler?.role}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1.5 sm:gap-3 text-center shrink-0 font-mono-num tabular-nums">
              <div>
                <div className="text-[8.5px] sm:text-[10px] text-slate-400 leading-none">
                  O
                </div>
                <div className="text-[0.5875rem] sm:text-sm font-bold text-white leading-tight mt-0.5">
                  {formatOvers(bowlerStat?.ballsBowled ?? 0)}
                </div>
              </div>
              <div>
                <div className="text-[8.5px] sm:text-[10px] text-slate-400 leading-none">
                  M
                </div>
                <div className="text-[0.5875rem] sm:text-sm font-bold text-slate-300 leading-tight mt-0.5">
                  {bowlerStat?.maidens ?? 0}
                </div>
              </div>
              <div>
                <div className="text-[8.5px] sm:text-[10px] text-slate-400 leading-none">
                  R
                </div>
                <div className="text-[0.5875rem] sm:text-sm font-bold text-slate-200 leading-tight mt-0.5">
                  {bowlerStat?.runsConceded ?? 0}
                </div>
              </div>
              <div>
                <div className="text-[8.5px] sm:text-[10px] text-slate-400 leading-none">
                  W
                </div>
                <div className="text-[0.5875rem] sm:text-sm font-bold text-amber-400 leading-tight mt-0.5">
                  {bowlerStat?.wickets ?? 0}
                </div>
              </div>
              <div>
                <div className="text-[8.5px] sm:text-[10px] text-slate-400 leading-none">
                  ECO
                </div>
                <div className="text-[0.5875rem] sm:text-sm font-bold text-emerald-300 leading-tight mt-0.5">
                  {calculateEconomy(
                    bowlerStat?.runsConceded ?? 0,
                    bowlerStat?.ballsBowled ?? 0
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Ball-by-Ball Current Over Tracker */}
          <div className="pt-[0.175rem] sm:pt-3 border-t border-white/10">
            <div className="flex items-center justify-between text-[0.55rem] sm:text-xs mb-[0.05rem] sm:mb-2 gap-2 leading-[1.6]">
              <span className="font-normal text-slate-100 leading-[1.6] py-[0.06rem] whitespace-nowrap">
                {t.thisOver} ({currentOverNumber} {t.overNumberSuffix})
              </span>
              <span className="font-mono-num font-normal text-slate-300 leading-[1.6] py-[0.06rem] shrink-0">
                {currentOverRuns} {t.runsWord}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1 sm:gap-2">
              {inn.currentOverDeliveries.map((d) => (
                <div
                  key={d.id}
                  className={`min-w-[1.55rem] sm:min-w-[38px] h-[1.55rem] sm:h-9 px-1 sm:px-2 rounded-md sm:rounded-lg border flex items-center justify-center font-mono-num text-[0.5875rem] sm:text-xs tabular-nums ${getDeliveryChipStyle(
                    d
                  )}`}
                  title={d.label}
                >
                  {d.label}
                </div>
              ))}
              {Array.from({ length: remainingSlots }).map((_, idx) => (
                <div
                  key={`empty_${idx}`}
                  className="w-[1.55rem] sm:w-9 h-[1.55rem] sm:h-9 rounded-md sm:rounded-lg border border-dashed border-white/15 bg-[#0a100e] flex items-center justify-center text-[0.525rem] sm:text-[11px] text-slate-600"
                >
                  •
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
