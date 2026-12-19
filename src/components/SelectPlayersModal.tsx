import { useMemo, useState } from 'react';
import { Check, Crown, Lock, Search, Shield, Users, X } from 'lucide-react';
import {
  AppLanguage,
  formatLocalizedNumber,
  Translations,
} from '../i18n/translations';
import { Player } from '../types/cricket';
import { CaptainBadge, ViceCaptainBadge, WicketKeeperBadge } from './CaptainBadge';
import { PlayerAvatar } from './PlayerAvatar';

export interface DraftSquadAssignment {
  playingIds: string[];
  benchIds: string[];
  captainId: string;
  viceCaptainId: string;
  wicketKeeperId: string;
  playingSize: number;
}

interface SelectPlayersModalProps {
  playerPool: Player[];
  team1Name: string;
  team1Short: string;
  team2Name: string;
  team2Short: string;
  team1: DraftSquadAssignment;
  team2: DraftSquadAssignment;
  language: AppLanguage;
  t: Translations;
  onChange: (team1: DraftSquadAssignment, team2: DraftSquadAssignment) => void;
  onClose: () => void;
}

export function SelectPlayersModal({
  playerPool,
  team1Name,
  team1Short,
  team2Name,
  team2Short,
  team1,
  team2,
  language,
  t,
  onChange,
  onClose,
}: SelectPlayersModalProps) {
  const [activeSide, setActiveSide] = useState<'team1' | 'team2'>('team1');
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'selected' | 'pool'>('all');

  const currentTeam = activeSide === 'team1' ? team1 : team2;
  const otherTeam = activeSide === 'team1' ? team2 : team1;

  const currentPlayingSet = useMemo(
    () => new Set(currentTeam.playingIds),
    [currentTeam.playingIds]
  );
  const currentBenchSet = useMemo(
    () => new Set(currentTeam.benchIds),
    [currentTeam.benchIds]
  );
  const otherAllSet = useMemo(
    () => new Set([...otherTeam.playingIds, ...otherTeam.benchIds]),
    [otherTeam.playingIds, otherTeam.benchIds]
  );

  const filteredPool = useMemo(() => {
    const q = query.trim().toLowerCase();
    return playerPool.filter((p) => {
      const inCurrent =
        currentPlayingSet.has(p.id) || currentBenchSet.has(p.id);
      const inOther = otherAllSet.has(p.id);
      if (filterMode === 'selected' && !inCurrent) return false;
      if (filterMode === 'pool' && (inCurrent || inOther)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        String(p.jerseyNumber).includes(q)
      );
    });
  }, [playerPool, query, filterMode, currentPlayingSet, currentBenchSet, otherAllSet]);

  const updateSides = (
    nextCurrent: DraftSquadAssignment,
    nextOther: DraftSquadAssignment
  ) => {
    if (activeSide === 'team1') {
      onChange(nextCurrent, nextOther);
    } else {
      onChange(nextOther, nextCurrent);
    }
  };

  const togglePlaying = (playerId: string) => {
    // Hard lock: never steal or remove a player already assigned to the other team
    if (otherAllSet.has(playerId)) return;

    const nextPlaying = currentTeam.playingIds.filter((id) => id !== playerId);
    const nextBench = currentTeam.benchIds.filter((id) => id !== playerId);

    const isAlreadyPlaying = currentPlayingSet.has(playerId);
    if (!isAlreadyPlaying) {
      if (nextPlaying.length >= currentTeam.playingSize) {
        // Put in bench if playing quota is full so user never loses a selection
        nextBench.push(playerId);
      } else {
        nextPlaying.push(playerId);
      }
    }

    const nextCaptain =
      currentTeam.captainId === playerId && isAlreadyPlaying
        ? nextPlaying[0] ?? ''
        : currentTeam.captainId || nextPlaying[0] || '';
    const nextViceCaptain =
      currentTeam.viceCaptainId === playerId && isAlreadyPlaying
        ? ''
        : currentTeam.viceCaptainId === nextCaptain
        ? ''
        : currentTeam.viceCaptainId;

    const nextWicketKeeper =
      currentTeam.wicketKeeperId === playerId && isAlreadyPlaying
        ? ''
        : currentTeam.wicketKeeperId;

    updateSides(
      {
        ...currentTeam,
        playingIds: nextPlaying,
        benchIds: nextBench,
        captainId: nextCaptain,
        viceCaptainId: nextViceCaptain,
        wicketKeeperId: nextWicketKeeper,
      },
      otherTeam
    );
  };

  const toggleBench = (playerId: string) => {
    // Hard lock: never steal or remove a player already assigned to the other team
    if (otherAllSet.has(playerId)) return;

    const isBench = currentBenchSet.has(playerId);
    const nextPlaying = currentTeam.playingIds.filter((id) => id !== playerId);
    const nextBench = currentTeam.benchIds.filter((id) => id !== playerId);

    if (isBench) {
      // Promote from bench to playing if room, otherwise unassign
      if (nextPlaying.length < currentTeam.playingSize) {
        nextPlaying.push(playerId);
      }
    } else {
      nextBench.push(playerId);
    }

    const nextCaptain =
      currentTeam.captainId === playerId && !isBench
        ? nextPlaying[0] ?? ''
        : currentTeam.captainId || nextPlaying[0] || '';
    const nextViceCaptain =
      currentTeam.viceCaptainId === playerId && !isBench
        ? ''
        : currentTeam.viceCaptainId === nextCaptain
        ? ''
        : currentTeam.viceCaptainId;

    const nextWicketKeeper =
      currentTeam.wicketKeeperId === playerId && !isBench
        ? ''
        : currentTeam.wicketKeeperId;

    updateSides(
      {
        ...currentTeam,
        playingIds: nextPlaying,
        benchIds: nextBench,
        captainId: nextCaptain,
        viceCaptainId: nextViceCaptain,
        wicketKeeperId: nextWicketKeeper,
      },
      otherTeam
    );
  };

  const setCaptain = (playerId: string) => {
    // Hard lock: never steal or remove a player already assigned to the other team
    if (otherAllSet.has(playerId)) return;

    // Ensure captain is in this side's playing squad
    const nextPlaying = [...currentTeam.playingIds];
    const nextBench = currentTeam.benchIds.filter((id) => id !== playerId);

    if (!nextPlaying.includes(playerId)) {
      if (nextPlaying.length >= currentTeam.playingSize) {
        const demoted = nextPlaying.pop();
        if (demoted) nextBench.push(demoted);
      }
      nextPlaying.push(playerId);
    }

    const nextViceCaptain =
      currentTeam.viceCaptainId === playerId || !nextPlaying.includes(currentTeam.viceCaptainId)
        ? ''
        : currentTeam.viceCaptainId;

    updateSides(
      {
        ...currentTeam,
        playingIds: nextPlaying,
        benchIds: nextBench,
        captainId: playerId,
        viceCaptainId: nextViceCaptain,
      },
      otherTeam
    );
  };

  const toggleViceCaptain = (playerId: string) => {
    if (otherAllSet.has(playerId)) return;
    if (currentTeam.captainId === playerId) return;

    if (currentTeam.viceCaptainId === playerId) {
      updateSides(
        {
          ...currentTeam,
          viceCaptainId: '',
        },
        otherTeam
      );
      return;
    }

    const nextPlaying = [...currentTeam.playingIds];
    const nextBench = currentTeam.benchIds.filter((id) => id !== playerId);

    if (!nextPlaying.includes(playerId)) {
      if (nextPlaying.length >= currentTeam.playingSize) {
        const demoted = nextPlaying.pop();
        if (demoted) nextBench.push(demoted);
      }
      nextPlaying.push(playerId);
    }

    const nextCaptain = nextPlaying.includes(currentTeam.captainId)
      ? currentTeam.captainId
      : nextPlaying.find((id) => id !== playerId) ?? '';

    updateSides(
      {
        ...currentTeam,
        playingIds: nextPlaying,
        benchIds: nextBench,
        captainId: nextCaptain,
        viceCaptainId: playerId,
      },
      otherTeam
    );
  };

  const toggleWicketKeeper = (playerId: string) => {
    if (otherAllSet.has(playerId)) return;

    if (currentTeam.wicketKeeperId === playerId) {
      updateSides(
        {
          ...currentTeam,
          wicketKeeperId: '',
        },
        otherTeam
      );
      return;
    }

    const nextPlaying = [...currentTeam.playingIds];
    const nextBench = currentTeam.benchIds.filter((id) => id !== playerId);

    if (!nextPlaying.includes(playerId)) {
      if (nextPlaying.length >= currentTeam.playingSize) {
        const demoted = nextPlaying.pop();
        if (demoted) nextBench.push(demoted);
      }
      nextPlaying.push(playerId);
    }

    updateSides(
      {
        ...currentTeam,
        playingIds: nextPlaying,
        benchIds: nextBench,
        captainId: currentTeam.captainId || nextPlaying[0] || '',
        wicketKeeperId: playerId,
      },
      otherTeam
    );
  };

  const clearCurrentTeam = () => {
    updateSides(
      {
        ...currentTeam,
        playingIds: [],
        benchIds: [],
        captainId: '',
        viceCaptainId: '',
        wicketKeeperId: '',
      },
      otherTeam
    );
  };

  const unassignedCount = playerPool.filter(
    (p) =>
      !team1.playingIds.includes(p.id) &&
      !team1.benchIds.includes(p.id) &&
      !team2.playingIds.includes(p.id) &&
      !team2.benchIds.includes(p.id)
  ).length;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.checklistTitle}
    >
      <div className="w-full sm:max-w-2xl max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#0e1613] border border-white/15 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">{t.checklistTitle}</span>
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-400 truncate">
              {t.checklistSub}
            </p>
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

        {/* Team Tabs */}
        <div className="px-4 sm:px-5 pt-3.5 pb-2.5 space-y-3 border-b border-white/10 shrink-0 bg-[#0b120f]">
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                {
                  key: 'team1' as const,
                  name: team1Name,
                  short: team1Short,
                  data: team1,
                  accent: 'emerald',
                },
                {
                  key: 'team2' as const,
                  name: team2Name,
                  short: team2Short,
                  data: team2,
                  accent: 'amber',
                },
              ]
            ).map((side) => {
              const active = activeSide === side.key;
              return (
                <button
                  key={side.key}
                  type="button"
                  onClick={() => setActiveSide(side.key)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer min-w-0 ${
                    active
                      ? side.accent === 'emerald'
                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                        : 'bg-amber-500/15 border-amber-400 text-white'
                      : 'bg-[#121b18] border-white/10 text-slate-300 hover:bg-[#17231e]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-bold truncate">
                      {side.name || side.short}
                    </span>
                    <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/10 shrink-0">
                      {side.short}
                    </span>
                  </div>
                  <div className="text-[11px] bn-text mt-1 text-slate-300">
                    <span
                      className={`font-mono-num ${
                        side.accent === 'emerald'
                          ? 'text-emerald-300 font-bold'
                          : 'text-amber-300 font-bold'
                      }`}
                    >
                      {formatLocalizedNumber(side.data.playingIds.length, language)}/
                      {formatLocalizedNumber(side.data.playingSize, language)}
                    </span>{' '}
                    {t.playingCountSuffix}
                    {side.data.benchIds.length > 0 && (
                      <span className="text-sky-300">
                        {' '}
                        · +{formatLocalizedNumber(side.data.benchIds.length, language)}{' '}
                        {t.benchCountSuffix}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlayersPlaceholder}
                className="w-full min-h-[38px] rounded-xl bg-[#15201c] border border-white/10 pl-9 pr-3 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div className="inline-flex p-0.5 rounded-xl bg-[#131d19] border border-white/10 shrink-0 self-start">
              {(
                [
                  {
                    id: 'all',
                    label: `${t.allPlayersFilter} (${formatLocalizedNumber(playerPool.length, language)})`,
                  },
                  {
                    id: 'selected',
                    label: `${
                      activeSide === 'team1' ? team1Short : team2Short
                    } (${formatLocalizedNumber(currentTeam.playingIds.length + currentTeam.benchIds.length, language)})`,
                  },
                  {
                    id: 'pool',
                    label: `${t.unassignedLabel} (${formatLocalizedNumber(unassignedCount, language)})`,
                  },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterMode(f.id)}
                  className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                    filterMode === f.id
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            {(currentTeam.playingIds.length > 0 || currentTeam.benchIds.length > 0) && (
              <button
                type="button"
                onClick={clearCurrentTeam}
                className="min-h-[34px] px-2.5 rounded-lg border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 text-[11px] font-semibold text-rose-200 whitespace-nowrap cursor-pointer shrink-0 self-start"
              >
                {t.clearTeamSelection}
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Player Pool Checklist */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
          {filteredPool.map((p) => {
            const isPlaying = currentPlayingSet.has(p.id);
            const isBench = currentBenchSet.has(p.id);
            const isOtherPlaying = otherTeam.playingIds.includes(p.id);
            const isOtherBench = otherTeam.benchIds.includes(p.id);
            const isOther = isOtherPlaying || isOtherBench;
            const isCap = currentTeam.captainId === p.id && isPlaying;
            const isOtherCap = otherTeam.captainId === p.id && isOtherPlaying;
            const isVC = currentTeam.viceCaptainId === p.id && isPlaying && !isCap;
            const isOtherVC =
              otherTeam.viceCaptainId === p.id && isOtherPlaying && !isOtherCap;
            const isWK = currentTeam.wicketKeeperId === p.id && isPlaying;
            const isOtherWK = otherTeam.wicketKeeperId === p.id && isOtherPlaying;

            return (
              <div
                key={p.id}
                className={`rounded-xl border p-2.5 sm:p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors ${
                  isPlaying
                    ? activeSide === 'team1'
                      ? 'bg-emerald-500/10 border-emerald-500/40'
                      : 'bg-amber-500/10 border-amber-500/40'
                    : isBench
                    ? 'bg-sky-500/10 border-sky-500/35'
                    : isOther
                    ? 'bg-[#101714] border-white/5 opacity-80'
                    : 'bg-[#131d19] border-white/10 hover:border-white/20'
                }`}
              >
                <button
                  type="button"
                  disabled={isOther}
                  onClick={() => togglePlaying(p.id)}
                  title={isOther ? t.lockedInOtherTeamHint : undefined}
                  aria-disabled={isOther}
                  className={`flex items-center gap-2.5 min-w-0 flex-1 text-left ${
                    isOther ? 'cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      isPlaying
                        ? activeSide === 'team1'
                          ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                          : 'bg-amber-500 border-amber-300 text-slate-950'
                        : isBench
                        ? 'bg-sky-500 border-sky-300 text-slate-950'
                        : isOther
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                        : 'bg-[#0b120f] border-white/25'
                    }`}
                  >
                    {(isPlaying || isBench) && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    {isOther && <Lock className="w-3 h-3" />}
                  </div>

                  <PlayerAvatar
                    player={p}
                    accent={
                      activeSide === 'team2' || (isOther && activeSide === 'team1')
                        ? 'amber'
                        : 'emerald'
                    }
                    size="sm"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <span
                        className={`text-xs sm:text-sm font-bold truncate ${
                          isOther ? 'text-slate-400' : 'text-white'
                        }`}
                      >
                        {p.name}
                      </span>
                      {(isCap || isOtherCap) && <CaptainBadge />}
                      {(isVC || isOtherVC) && <ViceCaptainBadge />}
                      {(isWK || isOtherWK) && <WicketKeeperBadge />}
                      {isOther && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/40 text-[10px] font-bold text-rose-200 bn-text shrink-0 whitespace-nowrap">
                          <Lock className="w-2.5 h-2.5 shrink-0" />
                          <span>
                            {t.lockedLabel} ·{' '}
                            {activeSide === 'team1'
                              ? language === 'bn'
                                ? t.team2Label
                                : team2Short
                              : language === 'bn'
                              ? t.team1Label
                              : team1Short}
                            {isOtherBench ? ` · ${t.benchShortLabel}` : ''}
                          </span>
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate bn-text">
                      {p.role} · {t.ageLabel}{' '}
                      {formatLocalizedNumber(p.age, language)} · #
                      {formatLocalizedNumber(p.jerseyNumber, language)}
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                  <button
                    type="button"
                    disabled={isOther}
                    onClick={() => toggleBench(p.id)}
                    title={isOther ? t.lockedInOtherTeamHint : undefined}
                    className={`min-h-[32px] px-2.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap bn-text ${
                      isOther
                        ? 'bg-white/[0.03] border-white/5 text-slate-500 cursor-not-allowed opacity-60'
                        : isBench
                        ? 'bg-sky-500 text-slate-950 border-sky-300 font-bold cursor-pointer'
                        : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 cursor-pointer'
                    }`}
                  >
                    <Shield className="w-3 h-3 shrink-0" />
                    <span>{isBench ? t.benchBadge : t.benchShortLabel}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isOther}
                    onClick={() => setCaptain(p.id)}
                    title={isOther ? t.lockedInOtherTeamHint : t.setCaptain}
                    className={`min-h-[32px] px-2.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-colors whitespace-nowrap bn-text ${
                      isOther
                        ? 'bg-white/[0.03] border-white/5 text-slate-500 cursor-not-allowed opacity-60'
                        : isCap
                        ? 'bg-amber-400 text-slate-950 border-amber-200 cursor-pointer'
                        : 'bg-white/5 hover:bg-amber-500/20 border-white/10 text-amber-300 cursor-pointer'
                    }`}
                  >
                    <Crown className="w-3 h-3 shrink-0" />
                    <span>{isCap ? 'C' : t.setCaptain}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isOther || isCap}
                    onClick={() => toggleViceCaptain(p.id)}
                    title={
                      isOther
                        ? t.lockedInOtherTeamHint
                        : isVC
                        ? t.clearViceCaptain
                        : t.setViceCaptain
                    }
                    className={`min-h-[32px] px-2.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-colors whitespace-nowrap bn-text ${
                      isOther || isCap
                        ? 'bg-white/[0.03] border-white/5 text-slate-500 cursor-not-allowed opacity-60'
                        : isVC
                        ? 'bg-sky-400 text-slate-950 border-sky-200 cursor-pointer'
                        : 'bg-white/5 hover:bg-sky-500/20 border-white/10 text-sky-300 cursor-pointer'
                    }`}
                  >
                    <span>{isVC ? 'VC' : t.setViceCaptain}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isOther}
                    onClick={() => toggleWicketKeeper(p.id)}
                    title={
                      isOther
                        ? t.lockedInOtherTeamHint
                        : isWK
                        ? t.clearWicketKeeper
                        : t.setWicketKeeper
                    }
                    className={`min-h-[32px] px-2.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-colors whitespace-nowrap bn-text ${
                      isOther
                        ? 'bg-white/[0.03] border-white/5 text-slate-500 cursor-not-allowed opacity-60'
                        : isWK
                        ? 'bg-teal-400 text-slate-950 border-teal-200 cursor-pointer'
                        : 'bg-white/5 hover:bg-teal-500/20 border-white/10 text-teal-300 cursor-pointer'
                    }`}
                  >
                    <span>{isWK ? 'WK' : t.setWicketKeeper}</span>
                  </button>
                </div>
              </div>
            );
          })}

          {filteredPool.length === 0 && (
            <div className="rounded-xl bg-[#131d19] border border-white/10 p-6 text-center text-xs text-slate-400 bn-text">
              {t.noPlayersMatchFilter}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3 border-t border-white/10 bg-[#0b120f] flex items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] sm:text-xs text-slate-300 bn-text truncate">
            <span className="text-emerald-300 font-bold">
              {team1Short}: {formatLocalizedNumber(team1.playingIds.length, language)}/
              {formatLocalizedNumber(team1.playingSize, language)}
            </span>
            {team1.benchIds.length > 0 && (
              <span className="text-sky-300">
                {' '}
                (+{formatLocalizedNumber(team1.benchIds.length, language)})
              </span>
            )}
            <span className="mx-2 text-slate-600">|</span>
            <span className="text-amber-300 font-bold">
              {team2Short}: {formatLocalizedNumber(team2.playingIds.length, language)}/
              {formatLocalizedNumber(team2.playingSize, language)}
            </span>
            {team2.benchIds.length > 0 && (
              <span className="text-sky-300">
                {' '}
                (+{formatLocalizedNumber(team2.benchIds.length, language)})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm cursor-pointer shrink-0"
          >
            {t.doneLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
