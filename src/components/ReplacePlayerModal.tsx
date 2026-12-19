import { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Shield, X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { MatchState, Player } from '../types/cricket';
import {
  getActivePlayingPlayers,
  isPlayerCaptain,
  isPlayerViceCaptain,
  isPlayerWicketKeeper,
} from '../utils/cricketEngine';
import { CaptainBadge, ViceCaptainBadge, WicketKeeperBadge } from './CaptainBadge';
import { PlayerAvatar } from './PlayerAvatar';

interface ReplacePlayerModalProps {
  match: MatchState;
  playerPool: Player[];
  t: Translations;
  onClose: () => void;
  onReplacePlayer: (params: {
    teamId: string;
    outgoingPlayerId: string;
    incomingPlayer: Player;
    transferRoles: boolean;
  }) => void;
  onUpdateTeamLeadership: (
    teamId: string,
    captainId: string,
    viceCaptainId?: string,
    wicketKeeperId?: string
  ) => void;
}

export function ReplacePlayerModal({
  match,
  playerPool,
  t,
  onClose,
  onReplacePlayer,
  onUpdateTeamLeadership,
}: ReplacePlayerModalProps) {
  const [tab, setTab] = useState<'replace' | 'roles'>('replace');
  const [selectedTeamId, setSelectedTeamId] = useState<string>(match.teams[0].id);
  const [outgoingId, setOutgoingId] = useState<string>('');
  const [incomingId, setIncomingId] = useState<string>('');
  const [transferRoles, setTransferRoles] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedTeam =
    match.teams.find((tm) => tm.id === selectedTeamId) ?? match.teams[0];

  const activeXiPlayers = useMemo(
    () => getActivePlayingPlayers(selectedTeam, match.rules.playersPerSide),
    [selectedTeam, match.rules.playersPerSide]
  );

  const activeXiIds = useMemo(
    () => new Set(activeXiPlayers.map((p) => p.id)),
    [activeXiPlayers]
  );

  // Team's own bench players (not in active Playing XI)
  const benchPlayers = useMemo(
    () => selectedTeam.players.filter((p) => !activeXiIds.has(p.id)),
    [selectedTeam.players, activeXiIds]
  );

  // Free players are those in the full pool who are NOT in either team in this match
  const inMatchPlayerIds = useMemo(() => {
    const ids = new Set<string>();
    for (const tm of match.teams) {
      for (const p of tm.players) ids.add(p.id);
    }
    return ids;
  }, [match.teams]);

  const freePlayers = useMemo(
    () => playerPool.filter((p) => !inMatchPlayerIds.has(p.id)),
    [playerPool, inMatchPlayerIds]
  );

  const incomingPlayers = useMemo(
    () => [...benchPlayers, ...freePlayers],
    [benchPlayers, freePlayers]
  );

  const inn = match.innings[match.currentInningsIndex];

  const canConfirmReplace =
    Boolean(outgoingId) &&
    Boolean(incomingId) &&
    activeXiIds.has(outgoingId) &&
    incomingPlayers.some((p) => p.id === incomingId);

  const handleConfirmReplace = () => {
    if (!canConfirmReplace) return;
    const incomingPlayer = incomingPlayers.find((p) => p.id === incomingId);
    if (!incomingPlayer) return;
    onReplacePlayer({
      teamId: selectedTeam.id,
      outgoingPlayerId: outgoingId,
      incomingPlayer,
      transferRoles,
    });
    setOutgoingId('');
    setIncomingId('');
    setFeedback(t.replaceSuccessNote);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.replacePlayerTitle}
    >
      <div className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#0e1613] border border-white/15 shadow-2xl">
        <div className="sticky top-0 z-10 px-5 py-4 bg-[#0e1613]/95 backdrop-blur-md border-b border-white/10 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <ArrowLeftRight className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="truncate">{t.replacePlayerTitle}</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{t.replacePlayerSub}</p>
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

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0a110e] border border-white/10">
            <button
              type="button"
              onClick={() => {
                setTab('replace');
                setFeedback(null);
              }}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                tab === 'replace'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.replacePlayerTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('roles');
                setFeedback(null);
              }}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                tab === 'roles'
                  ? 'bg-teal-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.teamRolesTab}
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {feedback && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-3.5 py-2.5 text-xs font-semibold text-emerald-200 flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          {/* Team Selector */}
          <div className="grid grid-cols-2 gap-2">
            {match.teams.map((tm) => {
              const active = tm.id === selectedTeam.id;
              return (
                <button
                  key={tm.id}
                  type="button"
                  onClick={() => {
                    setSelectedTeamId(tm.id);
                    setOutgoingId('');
                    setIncomingId('');
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer min-w-0 ${
                    active
                      ? tm.accent === 'amber'
                        ? 'bg-amber-500/15 border-amber-400 text-white'
                        : 'bg-emerald-500/15 border-emerald-400 text-white'
                      : 'bg-[#141f1b] border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  <div className="text-[10px] font-mono-num font-bold opacity-80">
                    {tm.shortName}
                  </div>
                  <div className="text-xs font-bold truncate">{tm.name}</div>
                </button>
              );
            })}
          </div>

          {tab === 'replace' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t.outgoingPlayerLabel}
                </label>
                <select
                  value={outgoingId}
                  onChange={(e) => {
                    setOutgoingId(e.target.value);
                    setFeedback(null);
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-emerald-400"
                >
                  <option value="">-- {t.chooseLabel} --</option>
                  {activeXiPlayers.map((p) => {
                    const tags: string[] = [];
                    if (isPlayerCaptain(selectedTeam, p.id)) tags.push('C');
                    else if (isPlayerViceCaptain(selectedTeam, p.id)) tags.push('VC');
                    if (isPlayerWicketKeeper(selectedTeam, p.id)) tags.push('WK');
                    if (
                      inn &&
                      !inn.isCompleted &&
                      (inn.strikerId === p.id || inn.nonStrikerId === p.id)
                    ) {
                      tags.push('Batting');
                    }
                    if (inn && !inn.isCompleted && inn.currentBowlerId === p.id) {
                      tags.push('Bowling');
                    }
                    return (
                      <option key={p.id} value={p.id}>
                        {p.name}
                        {tags.length > 0 ? ` (${tags.join(', ')})` : ''} — {p.role}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-semibold text-emerald-300">
                    {t.incomingPlayerLabel}
                  </label>
                  <span className="text-[11px] font-mono-num text-slate-400 shrink-0">
                    {benchPlayers.length} {t.benchCountSuffix} · {freePlayers.length}{' '}
                    {t.freePlayersCountSuffix}
                  </span>
                </div>

                {incomingPlayers.length === 0 ? (
                  <div className="rounded-xl bg-[#141f1b] border border-white/10 p-4 text-xs text-amber-200 leading-relaxed">
                    {t.noFreePlayersHint}
                  </div>
                ) : (
                  <div className="max-h-64 overflow-y-auto space-y-3 pr-1">
                    {benchPlayers.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300 px-0.5">
                          {t.benchGroupLabel} ({benchPlayers.length})
                        </div>
                        {benchPlayers.map((p) => {
                          const active = incomingId === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setIncomingId(p.id);
                                setFeedback(null);
                              }}
                              className={`w-full min-h-[50px] px-3 py-2 rounded-xl border flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                                active
                                  ? 'bg-sky-500/15 border-sky-400 text-white'
                                  : 'bg-[#141f1b] hover:bg-[#1b2923] border-white/10 text-slate-200'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <PlayerAvatar
                                  player={p}
                                  accent={selectedTeam.accent}
                                  size="sm"
                                />
                                <div className="min-w-0">
                                  <div className="text-sm font-semibold truncate">{p.name}</div>
                                  <div className="text-[11px] text-slate-400 truncate">
                                    {p.role} · {t.ageLabel} {p.age}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="px-1.5 py-0.5 rounded-md bg-sky-500/20 border border-sky-400/35 text-[10px] font-bold text-sky-200">
                                  {t.benchShortBadge}
                                </span>
                                <span
                                  className={`text-[11px] font-bold ${
                                    active ? 'text-sky-300' : 'text-slate-500'
                                  }`}
                                >
                                  {active ? t.selectedLabel : t.chooseLabel}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {freePlayers.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 px-0.5">
                          {t.freeGroupLabel} ({freePlayers.length})
                        </div>
                        {freePlayers.map((p) => {
                          const active = incomingId === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setIncomingId(p.id);
                                setFeedback(null);
                              }}
                              className={`w-full min-h-[50px] px-3 py-2 rounded-xl border flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                                active
                                  ? 'bg-emerald-500/15 border-emerald-400 text-white'
                                  : 'bg-[#141f1b] hover:bg-[#1b2923] border-white/10 text-slate-200'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <PlayerAvatar
                                  player={p}
                                  accent={selectedTeam.accent}
                                  size="sm"
                                />
                                <div className="min-w-0">
                                  <div className="text-sm font-semibold truncate">{p.name}</div>
                                  <div className="text-[11px] text-slate-400 truncate">
                                    {p.role} · {t.ageLabel} {p.age}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/35 text-[10px] font-bold text-emerald-200">
                                  {t.freeBadge}
                                </span>
                                <span
                                  className={`text-[11px] font-bold ${
                                    active ? 'text-emerald-300' : 'text-slate-500'
                                  }`}
                                >
                                  {active ? t.selectedLabel : t.chooseLabel}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2.5 rounded-xl bg-[#131e1a] border border-white/10 px-3 py-2.5 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={transferRoles}
                  onChange={(e) => setTransferRoles(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 rounded"
                />
                <span>{t.transferRolesLabel}</span>
              </label>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 min-h-[46px] rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-slate-200 cursor-pointer"
                >
                  {t.closeLabel}
                </button>
                <button
                  type="button"
                  disabled={!canConfirmReplace}
                  onClick={handleConfirmReplace}
                  className="flex-[2] min-h-[46px] rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-sm font-bold text-slate-950 cursor-pointer"
                >
                  {t.confirmReplaceBtn}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#131e1a] border border-white/10 p-3.5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Shield className="w-4 h-4 text-teal-400" />
                  <span>{selectedTeam.name}</span>
                  <div className="flex items-center gap-1 ml-auto">
                    {selectedTeam.captainId && <CaptainBadge />}
                    {selectedTeam.viceCaptainId && <ViceCaptainBadge />}
                    {selectedTeam.wicketKeeperId && <WicketKeeperBadge />}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-amber-300 mb-1">
                    {t.captainLabel} (C)
                  </label>
                  <select
                    value={selectedTeam.captainId ?? ''}
                    onChange={(e) => {
                      const nextCap = e.target.value;
                      const nextVc =
                        selectedTeam.viceCaptainId === nextCap
                          ? undefined
                          : selectedTeam.viceCaptainId;
                      onUpdateTeamLeadership(
                        selectedTeam.id,
                        nextCap,
                        nextVc,
                        selectedTeam.wicketKeeperId
                      );
                      setFeedback(t.rolesSavedNote);
                    }}
                    className="w-full min-h-[42px] rounded-xl bg-[#0e1613] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="">{t.notSelected}</option>
                    {selectedTeam.players.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-sky-300 mb-1">
                    {t.viceCaptainLabel} (VC)
                  </label>
                  <select
                    value={selectedTeam.viceCaptainId ?? ''}
                    onChange={(e) => {
                      const nextVc = e.target.value || undefined;
                      const nextCap =
                        nextVc && selectedTeam.captainId === nextVc
                          ? ''
                          : selectedTeam.captainId ?? '';
                      onUpdateTeamLeadership(
                        selectedTeam.id,
                        nextCap,
                        nextVc,
                        selectedTeam.wicketKeeperId
                      );
                      setFeedback(t.rolesSavedNote);
                    }}
                    className="w-full min-h-[42px] rounded-xl bg-[#0e1613] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-sky-400"
                  >
                    <option value="">{t.notSelected}</option>
                    {selectedTeam.players
                      .filter((p) => p.id !== selectedTeam.captainId)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.role})
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-teal-300 mb-1">
                    {t.wicketKeeperLabel} (WK)
                  </label>
                  <select
                    value={selectedTeam.wicketKeeperId ?? ''}
                    onChange={(e) => {
                      const nextWk = e.target.value || undefined;
                      onUpdateTeamLeadership(
                        selectedTeam.id,
                        selectedTeam.captainId ?? '',
                        selectedTeam.viceCaptainId,
                        nextWk
                      );
                      setFeedback(t.rolesSavedNote);
                    }}
                    className="w-full min-h-[42px] rounded-xl bg-[#0e1613] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-teal-400"
                  >
                    <option value="">{t.notSelected}</option>
                    {selectedTeam.players.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[46px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-sm font-bold text-slate-950 cursor-pointer"
              >
                {t.doneLabel}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
