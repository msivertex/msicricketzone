import { useState } from 'react';
import { FileDown, Loader2, Trophy } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { MatchState } from '../types/cricket';
import {
  buildInningsOvers,
  calculateEconomy,
  calculateMatchMvp,
  calculateRunRate,
  calculateStrikeRate,
  formatDeliveryChipLabel,
  formatDismissalDisplay,
  formatOvers,
  getActivePlayingPlayers,
  getBenchPlayers,
  getPlayerById,
  getTeamById,
  isPlayerCaptain,
  isPlayerViceCaptain,
  isPlayerWicketKeeper,
} from '../utils/cricketEngine';
import { exportMatchScorecardPdf } from '../utils/pdfExporter';
import { CaptainBadge, ViceCaptainBadge, WicketKeeperBadge } from './CaptainBadge';
import { MatchChartsSection } from './MatchChartsSection';
import { MatchCommentarySection } from './MatchCommentarySection';
import { PlayerAvatar } from './PlayerAvatar';

interface ScorecardTabProps {
  match: MatchState;
  t: Translations;
}

export function ScorecardTab({ match, t }: ScorecardTabProps) {
  const [selectedInningsIdx, setSelectedInningsIdx] = useState<0 | 1>(
    match.innings[1] ? match.currentInningsIndex : 0
  );
  const [exportingPdf, setExportingPdf] = useState(false);

  const inn = match.innings[selectedInningsIdx] ?? match.innings[0];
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

  const totalExtras =
    inn.extras.wide + inn.extras.noball + inn.extras.bye + inn.extras.legbye;

  const didNotBat = getActivePlayingPlayers(
    battingTeam,
    match.rules.playersPerSide
  ).filter((p) => !inn.battingOrder.includes(p.id));
  const benchPlayers = getBenchPlayers(battingTeam);
  const bowlingBenchPlayers = getBenchPlayers(bowlingTeam);

  const allOvers = buildInningsOvers(inn);
  const maxRunsInOver = Math.max(12, ...allOvers.map((o) => o.runs));
  const mvp = match.status === 'completed' ? calculateMatchMvp(match) : null;

  return (
    <div className="space-y-5">
      {/* Header + Innings Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-white truncate">
            {t.scorecardTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">{t.scorecardSub}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start shrink-0">
          <div className="inline-flex p-1 rounded-xl bg-[#0e1613] border border-white/10">
            <button
              type="button"
              onClick={() => setSelectedInningsIdx(0)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold bn-text leading-[1.45] transition-colors whitespace-nowrap cursor-pointer ${
                selectedInningsIdx === 0
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.innings1} (
              {getTeamById(match.teams, match.innings[0]!.battingTeamId).shortName})
            </button>
            <button
              type="button"
              disabled={!match.innings[1]}
              onClick={() => setSelectedInningsIdx(1)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold bn-text leading-[1.45] transition-colors whitespace-nowrap disabled:opacity-35 cursor-pointer ${
                selectedInningsIdx === 1
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.innings2}{' '}
              {match.innings[1]
                ? `(${
                    getTeamById(match.teams, match.innings[1].battingTeamId)
                      .shortName
                  })`
                : ''}
            </button>
          </div>

          <button
            type="button"
            disabled={exportingPdf}
            onClick={handleDownloadPdf}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {exportingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <FileDown className="w-4 h-4 shrink-0" />
            )}
            <span>{exportingPdf ? t.generatingPdf : t.downloadPdf}</span>
          </button>
        </div>
      </div>

      {/* Innings Total Summary Strip */}
      <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs text-slate-400 bn-text leading-[1.45]">
            {inn.inningsNumber === 1 ? t.innings1 : t.innings2}
            {match.toss && (
              <span className="text-amber-300/90">
                {' '}
                · {getTeamById(match.teams, match.toss.winnerTeamId).name}{' '}
                {match.toss.decision === 'bat' ? t.tossWonBat : t.tossWonBowl}
              </span>
            )}
          </div>
          <div className="text-base sm:text-xl font-bold text-white truncate">
            {battingTeam.name}
          </div>
        </div>
        <div className="flex items-baseline gap-3 font-mono-num tabular-nums shrink-0">
          <span className="font-display text-3xl sm:text-4xl font-bold text-white">
            {inn.runs}/{inn.wickets}
          </span>
          <span className="text-xs sm:text-sm text-slate-300">
            ({formatOvers(inn.legalBalls)} {t.oversUnit} · {t.crrLabel}{' '}
            {calculateRunRate(inn.runs, inn.legalBalls)})
          </span>
        </div>
      </div>

      {/* MVP / Player of the Match Banner (Completed Matches) */}
      {mvp && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-emerald-500/10 to-[#0e1613] border border-amber-400/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wide text-amber-300">
                {t.mvpTitle}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-sm sm:text-base font-bold text-white">
                <span className="truncate">{mvp.playerName}</span>
                <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono-num text-[10px] font-semibold text-emerald-300 shrink-0">
                  {mvp.teamShortName}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="font-mono-num text-xs sm:text-sm font-bold text-slate-100 tabular-nums">
              {mvp.summary}
            </span>
            <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/35 font-mono-num text-[11px] font-bold text-amber-200 tabular-nums">
              {mvp.points} {t.mvpPointsLabel}
            </span>
          </div>
        </div>
      )}

      {/* Batting Scorecard Table */}
      <div className="rounded-2xl bg-[#0e1613] border border-white/10 overflow-hidden">
        <div className="px-4 py-3 bg-[#121c18] border-b border-white/10">
          <h3 className="text-sm font-bold text-white">{t.battingCardTitle}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[11px] text-slate-400 font-medium">
                <th className="py-2.5 px-4">{t.batterCol}</th>
                <th className="py-2.5 px-2 text-right font-mono-num">R</th>
                <th className="py-2.5 px-2 text-right font-mono-num">B</th>
                <th className="py-2.5 px-2 text-right font-mono-num">4s</th>
                <th className="py-2.5 px-2 text-right font-mono-num">6s</th>
                <th className="py-2.5 px-4 text-right font-mono-num">SR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {inn.battingOrder.map((pid) => {
                const player = getPlayerById(match.teams, pid);
                const stat = inn.batterStats[pid];
                if (!stat) return null;
                const isCrease =
                  !inn.isCompleted &&
                  (pid === inn.strikerId || pid === inn.nonStrikerId);
                return (
                  <tr
                    key={pid}
                    className={
                      isCrease ? 'bg-emerald-500/[0.06]' : 'hover:bg-white/[0.02]'
                    }
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <PlayerAvatar
                          player={player}
                          accent={battingTeam.accent}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-white flex items-center gap-1.5">
                            <span className="truncate">
                              {player?.name ?? 'Batter'}
                            </span>
                            {isPlayerCaptain(battingTeam, pid) && <CaptainBadge />}
                            {isPlayerViceCaptain(battingTeam, pid) &&
                              !isPlayerCaptain(battingTeam, pid) && <ViceCaptainBadge />}
                            {isPlayerWicketKeeper(battingTeam, pid) && <WicketKeeperBadge />}
                            {pid === inn.strikerId && !inn.isCompleted && (
                              <span className="text-emerald-400 text-xs font-bold">
                                *
                              </span>
                            )}
                          </div>
                          <div
                            className={`text-xs ${
                              stat.isOut ? 'text-slate-400' : 'text-emerald-400/90'
                            }`}
                          >
                            {formatDismissalDisplay(stat.dismissalText)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num font-bold text-white tabular-nums">
                      {stat.runs}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num text-slate-300 tabular-nums">
                      {stat.balls}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num text-slate-300 tabular-nums">
                      {stat.fours}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num text-slate-300 tabular-nums">
                      {stat.sixes}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num text-slate-300 tabular-nums">
                      {calculateStrikeRate(stat.runs, stat.balls)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 bg-[#101916] border-t border-white/10 space-y-2 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-slate-200">{t.extrasLabel}</span>
            <span className="font-mono-num text-slate-200 tabular-nums">
              <strong className="text-white">{totalExtras}</strong> (WD{' '}
              {inn.extras.wide}, NB {inn.extras.noball}, B {inn.extras.bye}, LB{' '}
              {inn.extras.legbye})
            </span>
          </div>
          {didNotBat.length > 0 && (
            <div className="pt-2 border-t border-white/5 text-xs text-slate-400 leading-relaxed">
              <span className="text-slate-300 font-medium">{t.didNotBat}: </span>
              {didNotBat
                .map((p) => {
                  const tags: string[] = [];
                  if (isPlayerCaptain(battingTeam, p.id)) tags.push('C');
                  else if (isPlayerViceCaptain(battingTeam, p.id)) tags.push('VC');
                  if (isPlayerWicketKeeper(battingTeam, p.id)) tags.push('WK');
                  return tags.length > 0 ? `${p.name} (${tags.join(', ')})` : p.name;
                })
                .join(', ')}
            </div>
          )}
          {benchPlayers.length > 0 && (
            <div className="pt-2 border-t border-white/5 text-xs text-sky-300/90 leading-relaxed">
              <span className="font-medium">{t.benchBadge}: </span>
              {benchPlayers.map((p) => p.name).join(', ')}
            </div>
          )}
        </div>
      </div>

      {/* Fall of Wickets */}
      {inn.fallOfWickets.length > 0 && (
        <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-4">
          <h3 className="text-sm font-bold text-white mb-2.5">{t.fowTitle}</h3>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-300">
            {inn.fallOfWickets.map((fow) => (
              <div
                key={fow.wicketNumber}
                className="font-mono-num tabular-nums"
              >
                <span className="text-rose-400 font-bold">
                  {fow.score}/{fow.wicketNumber}
                </span>{' '}
                <span className="text-slate-200">({fow.playerName},</span>{' '}
                <span className="text-slate-400">
                  {fow.oversText} {t.oversUnit})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bowling Scorecard Table */}
      <div className="rounded-2xl bg-[#0e1613] border border-white/10 overflow-hidden">
        <div className="px-4 py-3 bg-[#121c18] border-b border-white/10">
          <h3 className="text-sm font-bold text-white">
            {t.bowlingCardTitle} ({bowlingTeam.shortName})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[11px] text-slate-400 font-medium">
                <th className="py-2.5 px-4">{t.bowlerCol}</th>
                <th className="py-2.5 px-2 text-right font-mono-num">O</th>
                <th className="py-2.5 px-2 text-right font-mono-num">M</th>
                <th className="py-2.5 px-2 text-right font-mono-num">R</th>
                <th className="py-2.5 px-2 text-right font-mono-num">W</th>
                <th className="py-2.5 px-2 text-right font-mono-num">ECO</th>
                <th className="py-2.5 px-2 text-right font-mono-num">WD</th>
                <th className="py-2.5 px-4 text-right font-mono-num">NB</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {inn.bowlerOrder.map((bid) => {
                const bowler = getPlayerById(match.teams, bid);
                const stat = inn.bowlerStats[bid];
                if (!stat) return null;
                return (
                  <tr key={bid} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <PlayerAvatar
                          player={bowler}
                          accent={bowlingTeam.accent}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-white flex items-center gap-1.5">
                            <span className="truncate">
                              {bowler?.name ?? 'Bowler'}
                            </span>
                            {isPlayerCaptain(bowlingTeam, bid) && <CaptainBadge />}
                            {isPlayerViceCaptain(bowlingTeam, bid) &&
                              !isPlayerCaptain(bowlingTeam, bid) && <ViceCaptainBadge />}
                            {isPlayerWicketKeeper(bowlingTeam, bid) && <WicketKeeperBadge />}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {bowler?.bowlingStyle !== 'None'
                              ? bowler?.bowlingStyle
                              : bowler?.role}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num text-slate-200 tabular-nums">
                      {formatOvers(stat.ballsBowled)}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num text-slate-300 tabular-nums">
                      {stat.maidens}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num text-slate-200 tabular-nums">
                      {stat.runsConceded}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num font-bold text-amber-400 tabular-nums">
                      {stat.wickets}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num text-emerald-300 tabular-nums">
                      {calculateEconomy(stat.runsConceded, stat.ballsBowled)}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num text-slate-400 tabular-nums">
                      {stat.wides}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num text-slate-400 tabular-nums">
                      {stat.noBalls}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {bowlingBenchPlayers.length > 0 && (
          <div className="px-4 py-2.5 bg-[#101916] border-t border-white/10 text-xs text-sky-300/90">
            <span className="font-medium">{t.benchBadge} ({bowlingTeam.shortName}): </span>
            {bowlingBenchPlayers.map((p) => p.name).join(', ')}
          </div>
        )}
      </div>

      {/* Runs Per Over Chart + Over-by-Over Breakdown */}
      {allOvers.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 rounded-2xl bg-[#0e1613] border border-white/10 p-4 sm:p-5">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-white">{t.rpoTitle}</h3>
              <p className="text-xs text-slate-400">{t.rpoSub}</p>
            </div>

            <div className="h-44 flex items-end gap-2 pt-6 pb-2 border-b border-white/10 overflow-x-auto">
              {allOvers.map((ov) => {
                const heightPct = Math.max(
                  8,
                  Math.round((ov.runs / maxRunsInOver) * 100)
                );
                return (
                  <div
                    key={ov.overNumber}
                    className="flex-1 min-w-[26px] flex flex-col items-center justify-end h-full gap-1"
                  >
                    {ov.wickets > 0 && (
                      <span className="text-[10px] font-mono-num font-bold px-1 rounded bg-rose-600 text-white">
                        {ov.wickets > 1 ? `${ov.wickets}W` : 'W'}
                      </span>
                    )}
                    <span className="text-[11px] font-mono-num font-semibold text-slate-200 tabular-nums">
                      {ov.runs}
                    </span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[30px] rounded-t-md transition-all ${
                        ov.inProgress
                          ? 'bg-amber-500/80'
                          : ov.runs >= 10
                          ? 'bg-emerald-400'
                          : 'bg-emerald-600/80'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-2 pt-1.5 overflow-x-auto">
              {allOvers.map((ov) => (
                <div
                  key={ov.overNumber}
                  className="flex-1 min-w-[26px] text-center font-mono-num text-[11px] text-slate-400 tabular-nums"
                >
                  {ov.overNumber}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-[#0e1613] border border-white/10 p-4 sm:p-5">
            <h3 className="text-sm font-bold text-white mb-3">
              {t.overByOverTitle}
            </h3>
            <div className="max-h-64 overflow-y-auto divide-y divide-white/10 pr-1">
              {[...allOvers].reverse().map((ov) => {
                const bowler = getPlayerById(match.teams, ov.bowlerId);
                return (
                  <div key={ov.overNumber} className="py-2.5 first:pt-0">
                    <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                      <span className="font-semibold text-slate-200 truncate">
                        {ov.overNumber} {t.overNumberSuffix}{' '}
                        {ov.inProgress ? t.inProgressTag : ''}{' '}
                        <span className="text-slate-400 font-normal">
                          · {bowler?.name}
                        </span>
                      </span>
                      <span className="font-mono-num font-bold text-emerald-400 tabular-nums shrink-0">
                        {ov.runs} {t.runsWord}
                        {ov.wickets > 0
                          ? ` · ${ov.wickets} ${t.wicketsWord}`
                          : ''}
                        {ov.isMaiden ? ' · Maiden' : ''}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ov.deliveries.map((d) => {
                        const chipLabel = formatDeliveryChipLabel(d);
                        const isDot = chipLabel === '0';
                        return (
                          <span
                            key={d.id}
                            className={`min-w-[26px] text-center px-2 py-0.5 rounded text-[11px] font-mono-num border ${
                              d.isWicket
                                ? 'bg-rose-600/80 border-rose-400 text-white font-bold'
                                : d.runsOffBat === 4 || d.runsOffBat === 6
                                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300 font-bold'
                                : d.extraType === 'wide' || d.extraType === 'noball'
                                ? 'bg-amber-500/15 border-amber-400/40 text-amber-300 font-semibold'
                                : isDot
                                ? 'bg-[#121a17] border-white/15 text-slate-300 font-semibold'
                                : 'bg-[#15201c] border-white/10 text-slate-200'
                            }`}
                          >
                            {chipLabel}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Manhattan & Worm Charts */}
      <MatchChartsSection match={match} t={t} />

      {/* Auto-generated Ball-by-Ball Commentary */}
      <MatchCommentarySection match={match} innings={inn} t={t} />
    </div>
  );
}
