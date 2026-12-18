import React, { useState } from 'react';
import {
  AlertTriangle,
  Edit2,
  FileDown,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AppLanguage,
  formatSquadShortfallWarning,
  getMatchesWord,
  Translations,
} from '../i18n/translations';
import {
  BattingStyle,
  BowlingStyle,
  MatchState,
  Player,
  PlayerRole,
  Team,
} from '../types/cricket';
import {
  formatOvers,
  getPlayerCareerStats,
  getSquadShortfall,
  isPlayerCaptain,
  isPlayerOnBench,
  isPlayerViceCaptain,
} from '../utils/cricketEngine';
import { CaptainBadge, ViceCaptainBadge } from './CaptainBadge';
import { PlayerAvatar } from './PlayerAvatar';
import { PlayerProfileModal } from './PlayerProfileModal';

interface SquadDirectoryTabProps {
  match: MatchState;
  allMatches: MatchState[];
  language: AppLanguage;
  t: Translations;
  onUpdateTeam: (teamId: string, name: string, shortName: string) => void;
  onUpdateTeamLeadership: (
    teamId: string,
    captainId: string,
    viceCaptainId?: string
  ) => void;
  onSavePlayer: (teamId: string, player: Player, isNew: boolean) => void;
  onDeletePlayer: (teamId: string, playerId: string) => void;
}

const ROLES: PlayerRole[] = ['Batsman', 'Bowler', 'All-rounder', 'Wicket-keeper'];
const BATTING_STYLES: BattingStyle[] = ['Right-hand Bat', 'Left-hand Bat'];
const BOWLING_STYLES: BowlingStyle[] = [
  'None',
  'Right-arm Fast',
  'Left-arm Fast',
  'Right-arm Offbreak',
  'Left-arm Orthodox',
  'Right-arm Legbreak',
];

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 200;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

export function SquadDirectoryTab({
  match,
  allMatches,
  language,
  t,
  onUpdateTeam,
  onUpdateTeamLeadership,
  onSavePlayer,
  onDeletePlayer,
}: SquadDirectoryTabProps) {
  const [activeTeamId, setActiveTeamId] = useState<string>(match.teams[0].id);
  const [editingTeam, setEditingTeam] = useState(false);
  const [teamNameDraft, setTeamNameDraft] = useState('');
  const [teamShortDraft, setTeamShortDraft] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [profilePlayer, setProfilePlayer] = useState<Player | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [pName, setPName] = useState('');
  const [pAge, setPAge] = useState(24);
  const [pJersey, setPJersey] = useState(10);
  const [pRole, setPRole] = useState<PlayerRole>('Batsman');
  const [pBatStyle, setPBatStyle] = useState<BattingStyle>('Right-hand Bat');
  const [pBowlStyle, setPBowlStyle] = useState<BowlingStyle>('None');
  const [pPhotoUrl, setPPhotoUrl] = useState('');

  const activeTeam: Team =
    match.teams.find((tItem) => tItem.id === activeTeamId) ?? match.teams[0];

  const activeInnings = match.innings[match.currentInningsIndex];
  const protectedPlayerIds = new Set<string>(
    [
      activeInnings?.strikerId,
      activeInnings?.nonStrikerId,
      activeInnings?.currentBowlerId,
    ].filter(Boolean) as string[]
  );

  // Deduplicate matches including active match for accurate lifetime career stats
  const uniqueMatches = [
    match,
    ...allMatches.filter((m) => m.id !== match.id),
  ];

  const openTeamEditor = () => {
    setTeamNameDraft(activeTeam.name);
    setTeamShortDraft(activeTeam.shortName);
    setEditingTeam(true);
  };

  const saveTeamDetails = () => {
    if (!teamNameDraft.trim() || !teamShortDraft.trim()) return;
    onUpdateTeam(
      activeTeam.id,
      teamNameDraft.trim(),
      teamShortDraft.trim().toUpperCase().slice(0, 6)
    );
    setEditingTeam(false);
  };

  const openAddPlayer = () => {
    setEditingPlayer(null);
    setPName('');
    setPAge(24);
    setPJersey(activeTeam.players.length + 1);
    setPRole('All-rounder');
    setPBatStyle('Right-hand Bat');
    setPBowlStyle('None');
    setPPhotoUrl('');
    setModalOpen(true);
  };

  const openEditPlayer = (p: Player) => {
    setEditingPlayer(p);
    setPName(p.name);
    setPAge(p.age);
    setPJersey(p.jerseyNumber);
    setPRole(p.role);
    setPBatStyle(p.battingStyle);
    setPBowlStyle(p.bowlingStyle);
    setPPhotoUrl(p.photoUrl);
    setModalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setPPhotoUrl(dataUrl);
    } catch {
      // ignore invalid image
    }
  };

  const handleSubmitPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;

    const player: Player = {
      id:
        editingPlayer?.id ??
        `${activeTeam.id}_p_${Date.now()}_${Math.random()
          .toString(36)
          .slice(2, 6)}`,
      name: pName.trim(),
      age: Math.max(10, Math.min(75, Number(pAge) || 24)),
      jerseyNumber: Math.max(0, Math.min(999, Number(pJersey) || 0)),
      role: pRole,
      battingStyle: pBatStyle,
      bowlingStyle: pBowlStyle,
      photoUrl: pPhotoUrl.trim(),
    };

    onSavePlayer(activeTeam.id, player, !editingPlayer);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            {t.squadsTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">{t.squadsSub}</p>
        </div>

        <button
          type="button"
          onClick={openAddPlayer}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors self-start sm:self-auto whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.addPlayer}</span>
        </button>
      </div>

      {/* Team Switcher */}
      <div className="grid grid-cols-2 gap-2.5">
        {match.teams.map((teamItem) => {
          const active = teamItem.id === activeTeam.id;
          return (
            <button
              key={teamItem.id}
              type="button"
              onClick={() => {
                setActiveTeamId(teamItem.id);
                setEditingTeam(false);
              }}
              className={`min-h-[56px] px-3.5 sm:px-4 py-2.5 rounded-xl border text-left transition-all cursor-pointer min-w-0 ${
                active
                  ? teamItem.accent === 'amber'
                    ? 'bg-amber-500/15 border-amber-400 text-white'
                    : 'bg-emerald-500/15 border-emerald-400 text-white'
                  : 'bg-[#0e1613] hover:bg-[#141f1b] border-white/10 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-num text-xs font-bold px-1.5 py-0.5 rounded bg-white/10">
                  {teamItem.shortName}
                </span>
                <span className="text-xs text-slate-400 font-mono-num">
                  {teamItem.players.length} {t.playersUnit}
                </span>
              </div>
              <div className="text-xs sm:text-sm font-bold truncate mt-1">
                {teamItem.name}
              </div>
            </button>
          );
        })}
      </div>

      {/* Squad Shortfall Warning Banner */}
      {(() => {
        const shortTeams = match.teams.filter(
          (tm) => getSquadShortfall(tm, match.rules.playersPerSide) > 0
        );
        if (shortTeams.length === 0) return null;
        return (
          <div
            role="alert"
            className="rounded-xl bg-amber-500/12 border border-amber-400/40 px-3.5 py-2.5 space-y-1"
          >
            {shortTeams.map((tm) => (
              <div
                key={tm.id}
                className="flex items-start gap-2 text-xs font-medium text-amber-200 leading-snug"
              >
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  {formatSquadShortfallWarning(
                    tm.name,
                    tm.players.length,
                    match.rules.playersPerSide,
                    language
                  )}
                </span>
              </div>
            ))}
          </div>
        );
      })()}

      {/* Team Info Editor Bar */}
      <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-4 space-y-3.5">
        {editingTeam ? (
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            <div className="flex-1">
              <label className="block text-xs text-slate-400 mb-1">
                {t.teamFullName}
              </label>
              <input
                type="text"
                value={teamNameDraft}
                onChange={(e) => setTeamNameDraft(e.target.value)}
                className="w-full min-h-[42px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div className="w-full sm:w-28">
              <label className="block text-xs text-slate-400 mb-1">
                {t.teamShortCode}
              </label>
              <input
                type="text"
                maxLength={6}
                value={teamShortDraft}
                onChange={(e) => setTeamShortDraft(e.target.value)}
                className="w-full min-h-[42px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm font-mono-num uppercase text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditingTeam(false)}
                className="min-h-[42px] px-3 rounded-xl border border-white/15 text-xs text-slate-300 cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={saveTeamDetails}
                className="min-h-[42px] px-4 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs cursor-pointer"
              >
                {t.save}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs text-slate-400">
                {t.selectedTeamLabel} · {activeTeam.shortName}
              </div>
              <div className="text-base sm:text-lg font-bold text-white truncate">
                {activeTeam.name}
              </div>
            </div>
            <button
              type="button"
              onClick={openTeamEditor}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>{t.editTeamName}</span>
            </button>
          </div>
        )}

        {/* Manual Captain & Vice Captain Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-white/10">
          <div>
            <label
              htmlFor="squad-captain-select"
              className="block text-[11px] font-semibold text-amber-300 mb-1"
            >
              {t.captainLabel} (C)
            </label>
            <select
              id="squad-captain-select"
              value={activeTeam.captainId ?? ''}
              onChange={(e) => {
                const nextCap = e.target.value;
                const nextVc =
                  activeTeam.viceCaptainId === nextCap
                    ? undefined
                    : activeTeam.viceCaptainId;
                onUpdateTeamLeadership(activeTeam.id, nextCap, nextVc);
              }}
              className="w-full min-h-[40px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-400"
            >
              <option value="">{t.notSelected}</option>
              {activeTeam.players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.role})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="squad-vice-captain-select"
              className="block text-[11px] font-semibold text-sky-300 mb-1"
            >
              {t.viceCaptainLabel} (VC)
            </label>
            <select
              id="squad-vice-captain-select"
              value={activeTeam.viceCaptainId ?? ''}
              onChange={(e) => {
                const nextVc = e.target.value || undefined;
                const nextCap =
                  nextVc && activeTeam.captainId === nextVc
                    ? ''
                    : activeTeam.captainId ?? '';
                onUpdateTeamLeadership(activeTeam.id, nextCap, nextVc);
              }}
              className="w-full min-h-[40px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-xs sm:text-sm text-white focus:outline-none focus:border-sky-400"
            >
              <option value="">{t.notSelected}</option>
              {activeTeam.players
                .filter((p) => p.id !== activeTeam.captainId)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.role})
                  </option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {/* Player Search Box (works for both teams) */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.squadSearchPlaceholder}
          className="w-full min-h-[44px] pl-10 pr-10 rounded-xl bg-[#0e1613] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label={t.clearSearchLabel}
            className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Players List Grid */}
      {(() => {
        const q = searchQuery.trim().toLowerCase();
        const filteredEntries = activeTeam.players
          .map((player, index) => ({ player, index }))
          .filter(({ player }) =>
            q ? player.name.toLowerCase().includes(q) : true
          );
        const otherTeam = match.teams.find((tm) => tm.id !== activeTeam.id);
        const hasOtherTeamMatch =
          q.length > 0 &&
          Boolean(
            otherTeam?.players.some((p) => p.name.toLowerCase().includes(q))
          );

        if (filteredEntries.length === 0) {
          return (
            <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-8 text-center space-y-3">
              <Search className="w-7 h-7 text-slate-500 mx-auto" />
              <p className="text-sm font-semibold text-slate-200">
                {hasOtherTeamMatch
                  ? t.viewerOtherTeamMatchHint
                  : t.noPlayersMatchFilter}
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="min-h-[40px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                {t.clearSearchLabel}
              </button>
            </div>
          );
        }

        return (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {filteredEntries.map(({ player, index }) => {
              const stats = getPlayerCareerStats(uniqueMatches, player.id);
              const isProtected = protectedPlayerIds.has(player.id);
              const isConfirmingDelete = deleteConfirmId === player.id;

          return (
            <div
              key={player.id}
              className="rounded-2xl bg-[#0e1613] border border-white/10 p-3.5 sm:p-4 flex flex-col justify-between gap-3 min-w-0"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <PlayerAvatar
                    player={player}
                    accent={activeTeam.accent}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs font-mono-num text-slate-500 shrink-0">
                        #{index + 1}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-white truncate">
                        {player.name}
                      </h3>
                      {isPlayerCaptain(activeTeam, player.id) && <CaptainBadge />}
                      {isPlayerViceCaptain(activeTeam, player.id) &&
                        !isPlayerCaptain(activeTeam, player.id) && <ViceCaptainBadge />}
                      {isPlayerOnBench(activeTeam, index, match.rules.playersPerSide) && (
                        <span className="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-500/35 text-[9px] font-bold text-sky-300 uppercase shrink-0">
                          {t.benchShortLabel}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 truncate">
                      {t.ageLabel} {player.age} · {player.role}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {player.battingStyle}
                      {player.bowlingStyle !== 'None'
                        ? ` · ${player.bowlingStyle}`
                        : ''}
                    </div>
                  </div>
                </div>
              </div>

              {isConfirmingDelete && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 p-3 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                  <span className="text-rose-200 font-medium">
                    {t.confirmDeletePlayer}
                  </span>
                  <div className="flex gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(null)}
                      className="min-h-[40px] px-3.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 font-semibold cursor-pointer"
                    >
                      {t.no}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeletePlayer(activeTeam.id, player.id);
                        setDeleteConfirmId(null);
                      }}
                      className="min-h-[40px] px-3.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
                    >
                      {t.yesDelete}
                    </button>
                  </div>
                </div>
              )}

              {/* Career Stats Strip */}
              <div className="pt-2.5 border-t border-white/10">
                <div className="text-[10px] text-slate-400 mb-1.5 flex items-center justify-between">
                  <span>{t.careerStatsTitle}</span>
                  <span className="font-mono-num text-slate-300">
                    {stats.matches} {getMatchesWord(stats.matches, t)}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-center font-mono-num tabular-nums">
                  <div className="rounded-lg bg-[#131d19] py-1.5 px-1">
                    <div className="text-[10px] text-slate-400 truncate">
                      {t.runsBallsLabel}
                    </div>
                    <div className="text-xs font-bold text-white">
                      {stats.runs} ({stats.balls})
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#131d19] py-1.5 px-1">
                    <div className="text-[10px] text-slate-400 truncate">
                      {t.highestLabel}
                    </div>
                    <div className="text-xs font-bold text-emerald-300">
                      {stats.highest}
                      {stats.notOut && stats.balls > 0 ? '*' : ''}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#131d19] py-1.5 px-1">
                    <div className="text-[10px] text-slate-400 truncate">
                      {t.wicketsLabel}
                    </div>
                    <div className="text-xs font-bold text-amber-400">
                      {stats.wickets}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#131d19] py-1.5 px-1">
                    <div className="text-[10px] text-slate-400 truncate">
                      {t.bowlingBestLabel}
                    </div>
                    <div className="text-xs font-bold text-slate-200 truncate">
                      {stats.ballsBowled > 0
                        ? `${formatOvers(stats.ballsBowled)}-${stats.runsConceded}-${stats.wickets}`
                        : '--'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Spacious Action Buttons: Profile, Edit, Delete */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setProfilePlayer(player)}
                  className="flex-1 min-h-[44px] px-3 rounded-xl bg-white/5 hover:bg-emerald-500/15 border border-white/10 hover:border-emerald-500/35 text-xs font-semibold text-emerald-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FileDown className="w-4 h-4 shrink-0" />
                  <span>{t.viewProfilePdf}</span>
                </button>

                <button
                  type="button"
                  onClick={() => openEditPlayer(player)}
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
                  aria-label={player.name}
                >
                  <Edit2 className="w-4 h-4" />
                </button>

                {!isProtected && activeTeam.players.length > 2 && (
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteConfirmId(
                        isConfirmingDelete ? null : player.id
                      )
                    }
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 flex items-center justify-center text-slate-400 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                    aria-label={t.deleteMatch}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
              );
            })}
          </div>
        );
      })()}

      {/* Add / Edit Player Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingPlayer ? t.editPlayerTitle : t.addPlayerTitle}
        >
          <form
            onSubmit={handleSubmitPlayer}
            className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#0e1613] border border-white/15 shadow-2xl"
          >
            <div className="sticky top-0 z-10 px-5 py-4 bg-[#0e1613]/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-white">
                {editingPlayer ? t.editPlayerTitle : t.addPlayerTitle}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center gap-4">
                <PlayerAvatar
                  player={{
                    id: 'preview',
                    name: pName || 'Player',
                    age: pAge,
                    role: pRole,
                    battingStyle: pBatStyle,
                    bowlingStyle: pBowlStyle,
                    photoUrl: pPhotoUrl,
                    jerseyNumber: pJersey,
                  }}
                  accent={activeTeam.accent}
                  size="lg"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <label className="min-h-[40px] px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{t.uploadPhoto}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                    </label>
                    {pPhotoUrl && (
                      <button
                        type="button"
                        onClick={() => setPPhotoUrl('')}
                        className="min-h-[40px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 cursor-pointer"
                      >
                        {t.removePhoto}
                      </button>
                    )}
                  </div>
                  <input
                    type="url"
                    placeholder={t.photoUrlPlaceholder}
                    value={pPhotoUrl.startsWith('data:') ? '' : pPhotoUrl}
                    onChange={(e) => setPPhotoUrl(e.target.value)}
                    className="w-full min-h-[38px] rounded-lg bg-[#15201c] border border-white/10 px-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t.playerNameLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {t.ageLabel}
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={75}
                    value={pAge}
                    onChange={(e) => setPAge(Number(e.target.value))}
                    className="w-full min-h-[44px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm font-mono-num text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {t.jerseyLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={pJersey}
                    onChange={(e) => setPJersey(Number(e.target.value))}
                    className="w-full min-h-[44px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm font-mono-num text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t.roleLabel}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {ROLES.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setPRole(r)}
                      className={`min-h-[42px] rounded-xl border text-xs font-semibold cursor-pointer ${
                        pRole === r
                          ? 'bg-emerald-500 text-slate-950 border-emerald-300 font-bold'
                          : 'bg-[#15201c] text-slate-200 border-white/10'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {t.batStyleLabel}
                  </label>
                  <select
                    value={pBatStyle}
                    onChange={(e) =>
                      setPBatStyle(e.target.value as BattingStyle)
                    }
                    className="w-full min-h-[44px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-emerald-400"
                  >
                    {BATTING_STYLES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {t.bowlStyleLabel}
                  </label>
                  <select
                    value={pBowlStyle}
                    onChange={(e) =>
                      setPBowlStyle(e.target.value as BowlingStyle)
                    }
                    className="w-full min-h-[44px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-emerald-400"
                  >
                    {BOWLING_STYLES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 min-h-[48px] rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-slate-200 cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-[2] min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-sm font-bold text-slate-950 cursor-pointer"
                >
                  {t.save}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {profilePlayer && (
        <PlayerProfileModal
          player={profilePlayer}
          team={activeTeam}
          allMatches={uniqueMatches}
          t={t}
          onClose={() => setProfilePlayer(null)}
        />
      )}
    </div>
  );
}
