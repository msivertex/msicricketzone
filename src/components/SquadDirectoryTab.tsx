import React, { useMemo, useState } from 'react';
import { ChevronRight, Plus, Search, Upload, X } from 'lucide-react';
import {
  AppLanguage,
  formatLocalizedNumber,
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
import { collectPlayerPool } from '../utils/cricketEngine';
import { PlayerAvatar } from './PlayerAvatar';
import { PlayerProfileModal } from './PlayerProfileModal';

interface SquadDirectoryTabProps {
  match: MatchState;
  allMatches: MatchState[];
  customPlayers?: Player[];
  explicitRolePlayerIds?: string[];
  hasActiveMatch?: boolean;
  language: AppLanguage;
  t: Translations;
  onSavePlayer: (player: Player, isNew: boolean) => void;
  onDeletePlayer: (playerId: string) => void;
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
  customPlayers = [],
  explicitRolePlayerIds = [],
  hasActiveMatch = false,
  language,
  t,
  onSavePlayer,
  onDeletePlayer,
}: SquadDirectoryTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [profilePlayer, setProfilePlayer] = useState<Player | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [pName, setPName] = useState('');
  const [pAge, setPAge] = useState(24);
  const [pJersey, setPJersey] = useState(10);
  const [pRole, setPRole] = useState<PlayerRole | ''>('');
  const [pBatStyle, setPBatStyle] = useState<BattingStyle>('Right-hand Bat');
  const [pBowlStyle, setPBowlStyle] = useState<BowlingStyle>('None');
  const [pPhotoUrl, setPPhotoUrl] = useState('');

  const explicitRoleSet = useMemo(
    () => new Set(explicitRolePlayerIds),
    [explicitRolePlayerIds]
  );

  const hasExplicitRole = (player: Player): boolean =>
    Boolean(player.roleSetByUser || explicitRoleSet.has(player.id));

  // Deduplicate matches including active match for accurate lifetime career stats
  const uniqueMatches = useMemo(
    () => [match, ...allMatches.filter((m) => m.id !== match.id)],
    [match, allMatches]
  );

  // Unified single serial list of ALL players (no fixed team split)
  const allPlayers = useMemo(
    () => collectPlayerPool(match, uniqueMatches, customPlayers),
    [match, uniqueMatches, customPlayers]
  );

  const activeInnings = match.innings[match.currentInningsIndex];
  const protectedPlayerIds = useMemo(
    () =>
      new Set<string>(
        hasActiveMatch && match.status === 'live'
          ? ([
              activeInnings?.strikerId,
              activeInnings?.nonStrikerId,
              activeInnings?.currentBowlerId,
            ].filter(Boolean) as string[])
          : []
      ),
    [hasActiveMatch, match.status, activeInnings]
  );

  const findActiveTeamForPlayer = (playerId: string): Team | null => {
    if (!hasActiveMatch) return null;
    return match.teams.find((tm) => tm.players.some((p) => p.id === playerId)) ?? null;
  };

  const openAddPlayer = () => {
    setEditingPlayer(null);
    setPName('');
    setPAge(24);
    setPJersey(allPlayers.length + 1);
    setPRole('');
    setPBatStyle('Right-hand Bat');
    setPBowlStyle('None');
    setPPhotoUrl('');
    setModalOpen(true);
  };

  const openEditPlayer = (p: Player) => {
    setProfilePlayer(null);
    setEditingPlayer(p);
    setPName(p.name);
    setPAge(p.age);
    setPJersey(p.jerseyNumber);
    setPRole(hasExplicitRole(p) ? p.role : '');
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

    const roleIsExplicit = pRole !== '';
    const player: Player = {
      id:
        editingPlayer?.id ??
        `pool_p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: pName.trim(),
      age: Math.max(10, Math.min(75, Number(pAge) || 24)),
      jerseyNumber: Math.max(0, Math.min(999, Number(pJersey) || 0)),
      role: roleIsExplicit ? pRole : (editingPlayer?.role ?? 'All-rounder'),
      roleSetByUser: roleIsExplicit,
      battingStyle: pBatStyle,
      bowlingStyle: pBowlStyle,
      photoUrl: pPhotoUrl.trim(),
    };

    onSavePlayer(player, !editingPlayer);
    setModalOpen(false);
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredEntries = allPlayers
    .map((player, index) => ({ player, serial: index + 1 }))
    .filter(({ player }) =>
      q
        ? player.name.toLowerCase().includes(q) ||
          (hasExplicitRole(player) && player.role.toLowerCase().includes(q)) ||
          String(player.jerseyNumber).includes(q)
        : true
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5">
            <span>{t.squadsTitle}</span>
            <span className="px-2 py-0.5 rounded-lg bg-white/10 font-mono-num text-xs font-bold text-emerald-300">
              {formatLocalizedNumber(allPlayers.length, language)}
            </span>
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

      {/* Unified Search Box */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.searchPlayersPlaceholder}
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

      {/* Single Unified Serial Players List */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-8 text-center space-y-3">
          <Search className="w-7 h-7 text-slate-500 mx-auto" />
          <p className="text-sm font-semibold text-slate-200">
            {t.noPlayersMatchFilter}
          </p>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="min-h-[40px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              {t.clearSearchLabel}
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-[#0e1613] border border-white/10 overflow-hidden divide-y divide-white/5">
          {filteredEntries.map(({ player, serial }) => {
            const activeTeam = findActiveTeamForPlayer(player.id);
            const showRole = hasExplicitRole(player);

            return (
              <button
                key={player.id}
                type="button"
                onClick={() => setProfilePlayer(player)}
                className="w-full px-3.5 sm:px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.04] active:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="w-8 text-xs font-mono-num font-semibold text-slate-500 tabular-nums shrink-0 text-right">
                    #{formatLocalizedNumber(serial, language)}
                  </span>
                  <PlayerAvatar
                    player={player}
                    accent={activeTeam?.accent ?? 'emerald'}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-sm sm:text-base font-bold text-white truncate">
                        {player.name}
                      </span>
                    </div>
                    {showRole && (
                      <div className="text-xs text-slate-400 truncate mt-0.5">
                        {player.role}
                      </div>
                    )}
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
              </button>
            );
          })}
        </div>
      )}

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
                aria-label={t.closeLabel}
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
                    role: pRole || 'All-rounder',
                    battingStyle: pBatStyle,
                    bowlingStyle: pBowlStyle,
                    photoUrl: pPhotoUrl,
                    jerseyNumber: pJersey,
                  }}
                  accent="emerald"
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
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    {t.roleLabel}
                  </label>
                  <span className="text-[11px] text-slate-500">
                    {pRole ? pRole : t.notSelected}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {ROLES.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setPRole((prev) => (prev === r ? '' : r))}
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
          team={findActiveTeamForPlayer(profilePlayer.id)}
          allMatches={uniqueMatches}
          t={t}
          onClose={() => setProfilePlayer(null)}
          onEdit={(p) => openEditPlayer(p)}
          onDelete={(p) => onDeletePlayer(p.id)}
          canDelete={
            !protectedPlayerIds.has(profilePlayer.id) && allPlayers.length > 2
          }
        />
      )}
    </div>
  );
}
