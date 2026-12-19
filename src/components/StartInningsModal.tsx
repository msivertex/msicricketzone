import { useState } from 'react';
import { X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { Team } from '../types/cricket';
import {
  getActivePlayingPlayers,
  isPlayerCaptain,
  isPlayerViceCaptain,
  isPlayerWicketKeeper,
} from '../utils/cricketEngine';

function formatRoleTags(team: Team, playerId: string): string {
  const tags: string[] = [];
  if (isPlayerCaptain(team, playerId)) tags.push('C');
  else if (isPlayerViceCaptain(team, playerId)) tags.push('VC');
  if (isPlayerWicketKeeper(team, playerId)) tags.push('WK');
  return tags.length > 0 ? ` (${tags.join(', ')})` : '';
}

interface StartInningsModalProps {
  title: string;
  subtitle: string;
  t: Translations;
  battingTeam: Team;
  bowlingTeam: Team;
  playersPerSide: number;
  onClose: () => void;
  onStart: (strikerId: string, nonStrikerId: string, bowlerId: string) => void;
}

export function StartInningsModal({
  title,
  subtitle,
  t,
  battingTeam,
  bowlingTeam,
  playersPerSide,
  onClose,
  onStart,
}: StartInningsModalProps) {
  const batSquad = getActivePlayingPlayers(battingTeam, playersPerSide);
  const bowlSquad = getActivePlayingPlayers(bowlingTeam, playersPerSide);

  const [strikerId, setStrikerId] = useState(batSquad[0]?.id ?? '');
  const [nonStrikerId, setNonStrikerId] = useState(batSquad[1]?.id ?? '');
  const [bowlerId, setBowlerId] = useState(
    bowlSquad.find((p) => p.role === 'Bowler' || p.role === 'All-rounder')
      ?.id ??
      bowlSquad[0]?.id ??
      ''
  );

  const isValid =
    Boolean(strikerId) &&
    Boolean(nonStrikerId) &&
    Boolean(bowlerId) &&
    strikerId !== nonStrikerId;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#0e1613] border border-white/15 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white">{title}</h3>
            <p className="text-xs text-slate-400">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 cursor-pointer"
            aria-label={t.cancel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-emerald-300 mb-1.5">
              {t.opener1Label} — {battingTeam.shortName}
            </label>
            <select
              value={strikerId}
              onChange={(e) => setStrikerId(e.target.value)}
              className="w-full min-h-[44px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-emerald-400"
            >
              {batSquad.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                  {formatRoleTags(battingTeam, p.id)} ({p.role})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {t.opener2Label} — {battingTeam.shortName}
            </label>
            <select
              value={nonStrikerId}
              onChange={(e) => setNonStrikerId(e.target.value)}
              className="w-full min-h-[44px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-emerald-400"
            >
              {batSquad.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                  {formatRoleTags(battingTeam, p.id)} ({p.role})
                </option>
              ))}
            </select>
            {strikerId === nonStrikerId && (
              <p className="text-xs text-rose-400 mt-1">
                {t.differentOpenersError}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-amber-300 mb-1.5">
              {t.openingBowlerLabel} — {bowlingTeam.shortName}
            </label>
            <select
              value={bowlerId}
              onChange={(e) => setBowlerId(e.target.value)}
              className="w-full min-h-[44px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-amber-400"
            >
              {bowlSquad.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                  {formatRoleTags(bowlingTeam, p.id)} (
                  {p.bowlingStyle !== 'None' ? p.bowlingStyle : p.role})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[48px] rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-sm font-semibold text-slate-200 cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              disabled={!isValid}
              onClick={() => onStart(strikerId, nonStrikerId, bowlerId)}
              className="flex-[2] min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-sm font-bold text-slate-950 cursor-pointer"
            >
              {t.startPlay}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
