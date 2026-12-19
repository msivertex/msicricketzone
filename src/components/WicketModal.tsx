import { useState } from 'react';
import { X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { DismissalType, MatchState } from '../types/cricket';
import {
  getActivePlayingPlayers,
  getAvailableBatters,
  getPlayerById,
  getTeamById,
  isPlayerCaptain,
  isPlayerViceCaptain,
  isPlayerWicketKeeper,
} from '../utils/cricketEngine';
import { CaptainBadge, ViceCaptainBadge, WicketKeeperBadge } from './CaptainBadge';
import { PlayerAvatar } from './PlayerAvatar';

interface WicketModalProps {
  match: MatchState;
  t: Translations;
  onClose: () => void;
  onConfirm: (payload: {
    dismissalType: DismissalType;
    dismissedSide: 'striker' | 'nonStriker';
    fielderId?: string;
    runsOffBat: number;
    nextBatterId?: string;
  }) => void;
}

const DISMISSAL_TYPES: { type: DismissalType; bn: string }[] = [
  { type: 'Bowled', bn: 'বোল্ড' },
  { type: 'Caught', bn: 'ক্যাচ' },
  { type: 'LBW', bn: 'এলবিডব্লিউ' },
  { type: 'Run Out', bn: 'রান আউট' },
  { type: 'Stumped', bn: 'স্টাম্পড' },
  { type: 'Hit Wicket', bn: 'হিট উইকেট' },
];

export function WicketModal({ match, t, onClose, onConfirm }: WicketModalProps) {
  const inn = match.innings[match.currentInningsIndex];
  if (!inn) return null;

  const battingTeam = getTeamById(match.teams, inn.battingTeamId);
  const bowlingTeam = getTeamById(match.teams, inn.bowlingTeamId);

  const striker = getPlayerById(match.teams, inn.strikerId);
  const nonStriker = getPlayerById(match.teams, inn.nonStrikerId);

  const activeBatSquad = getActivePlayingPlayers(
    battingTeam,
    match.rules.playersPerSide
  );
  const activeBowlSquad = getActivePlayingPlayers(
    bowlingTeam,
    match.rules.playersPerSide
  );
  const maxWickets = Math.max(1, activeBatSquad.length - 1);
  const isFinalWicket = inn.wickets + 1 >= maxWickets;

  const availableBatters = getAvailableBatters(
    inn,
    battingTeam,
    match.rules.playersPerSide
  );

  const [dismissalType, setDismissalType] = useState<DismissalType | null>(null);
  const [dismissedSide, setDismissedSide] = useState<'striker' | 'nonStriker'>(
    'striker'
  );
  const [fielderId, setFielderId] = useState<string>('');
  const [runsOffBat, setRunsOffBat] = useState<number>(0);
  const [nextBatterId, setNextBatterId] = useState<string>(
    availableBatters[0]?.id ?? ''
  );

  const needsFielder =
    dismissalType === 'Caught' ||
    dismissalType === 'Stumped' ||
    dismissalType === 'Run Out';

  const canConfirm =
    dismissalType !== null && (isFinalWicket || Boolean(nextBatterId));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.wicketModalTitle}
    >
      <div className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#0e1613] border border-white/15 shadow-2xl">
        <div className="sticky top-0 z-10 px-5 py-4 bg-[#0e1613]/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              {t.wicketModalTitle}
            </h3>
            <p className="text-xs text-slate-400">{t.wicketModalSub}</p>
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

        <div className="p-5 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              {t.dismissalTypeLabel}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {DISMISSAL_TYPES.map((item) => {
                const active = dismissalType === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => {
                      setDismissalType(item.type);
                      if (item.type !== 'Run Out') {
                        setDismissedSide('striker');
                        setRunsOffBat(0);
                      }
                      if (item.type === 'Stumped' && bowlingTeam.wicketKeeperId) {
                        setFielderId(bowlingTeam.wicketKeeperId);
                      } else if (item.type === 'Caught' && fielderId === bowlingTeam.wicketKeeperId && !dismissalType) {
                        setFielderId('');
                      }
                    }}
                    className={`min-h-[48px] px-2.5 py-2 rounded-xl border text-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-rose-600 text-white border-rose-400 font-bold'
                        : 'bg-[#15201c] hover:bg-[#1c2a24] text-slate-200 border-white/10'
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-semibold">
                      {item.type}
                    </div>
                    <div
                      className={`text-[10px] ${
                        active ? 'text-rose-100' : 'text-slate-400'
                      }`}
                    >
                      {item.bn}
                    </div>
                  </button>
                );
              })}
            </div>
            {!dismissalType && (
              <p className="mt-2 text-[11px] font-medium text-amber-300 bn-text">
                {t.selectDismissalPrompt}
              </p>
            )}
          </div>

          {dismissalType === 'Run Out' && (
            <div className="space-y-3 rounded-xl bg-[#131e1a] border border-white/10 p-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  {t.whoIsOutLabel}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDismissedSide('striker')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs font-semibold cursor-pointer ${
                      dismissedSide === 'striker'
                        ? 'bg-rose-600/25 border-rose-400 text-white'
                        : 'bg-[#0e1613] border-white/10 text-slate-300'
                    }`}
                  >
                    <div className="text-[10px] text-emerald-400">
                      {t.strikerBadge}
                    </div>
                    <div className="truncate">{striker?.name}</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDismissedSide('nonStriker')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs font-semibold cursor-pointer ${
                      dismissedSide === 'nonStriker'
                        ? 'bg-rose-600/25 border-rose-400 text-white'
                        : 'bg-[#0e1613] border-white/10 text-slate-300'
                    }`}
                  >
                    <div className="text-[10px] text-slate-400">
                      {t.nonStrikerLabel}
                    </div>
                    <div className="truncate">{nonStriker?.name}</div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  {t.runsBeforeOutLabel}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 1, 2, 3].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRunsOffBat(r)}
                      className={`min-h-[40px] rounded-lg border font-mono-num text-sm font-bold cursor-pointer ${
                        runsOffBat === r
                          ? 'bg-amber-500 text-slate-950 border-amber-300'
                          : 'bg-[#0e1613] text-slate-300 border-white/10'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {needsFielder && (
            <div className="rounded-xl bg-[#131e1a] border border-white/10 p-3.5 space-y-2">
              <label className="block text-xs font-semibold text-slate-200">
                {dismissalType === 'Caught'
                  ? `${t.catcherLabel} (${bowlingTeam.shortName})`
                  : dismissalType === 'Stumped'
                  ? `${t.wicketKeeperLabel} (${bowlingTeam.shortName})`
                  : t.fielderOptionalLabel}
              </label>
              <select
                value={fielderId}
                onChange={(e) => setFielderId(e.target.value)}
                className={`w-full min-h-[44px] rounded-xl bg-[#15201c] border px-3 text-sm text-white focus:outline-none ${
                  dismissalType === 'Caught' && !fielderId
                    ? 'border-amber-400/60 focus:border-amber-300'
                    : 'border-white/15 focus:border-emerald-400'
                }`}
              >
                <option value="">
                  {dismissalType === 'Caught'
                    ? `-- ${t.catcherHint} --`
                    : t.selectOptional}
                </option>
                {activeBowlSquad.map((p) => {
                  const tags: string[] = [];
                  if (isPlayerCaptain(bowlingTeam, p.id)) tags.push('C');
                  else if (isPlayerViceCaptain(bowlingTeam, p.id)) tags.push('VC');
                  if (isPlayerWicketKeeper(bowlingTeam, p.id)) tags.push('WK');
                  const tagText = tags.length > 0 ? ` (${tags.join(', ')})` : '';
                  const isBowler = p.id === inn.currentBowlerId;
                  return (
                    <option key={p.id} value={p.id}>
                      {p.name}
                      {tagText}
                      {dismissalType === 'Caught' && isBowler ? ' — c & b' : ''} ({p.role})
                    </option>
                  );
                })}
              </select>
              {dismissalType === 'Caught' && !fielderId && (
                <p className="text-[11px] text-amber-300/90 bn-text">
                  {t.catcherSkippedHint}
                </p>
              )}
              {dismissalType === 'Stumped' && bowlingTeam.wicketKeeperId && (
                <p className="text-[11px] text-teal-300/90 bn-text">
                  {t.keeperStumpHint}
                </p>
              )}
            </div>
          )}

          {isFinalWicket ? (
            <div className="rounded-xl bg-amber-500/15 border border-amber-500/35 p-3.5 text-sm text-amber-200">
              {t.finalWicketNotice}
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                {t.nextBatterLabel}
              </label>
              <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
                {availableBatters.map((p) => {
                  const selected = nextBatterId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setNextBatterId(p.id)}
                      className={`w-full min-h-[52px] p-2.5 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-emerald-500/15 border-emerald-400 text-white'
                          : 'bg-[#15201c] hover:bg-[#1b2923] border-white/10 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PlayerAvatar
                          player={p}
                          accent={battingTeam.accent}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold flex items-center gap-1.5 min-w-0">
                            <span className="truncate">{p.name}</span>
                            {isPlayerCaptain(battingTeam, p.id) && <CaptainBadge />}
                            {isPlayerViceCaptain(battingTeam, p.id) &&
                              !isPlayerCaptain(battingTeam, p.id) && <ViceCaptainBadge />}
                            {isPlayerWicketKeeper(battingTeam, p.id) && <WicketKeeperBadge />}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {p.role} · {t.ageLabel} {p.age}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-semibold shrink-0 ${
                          selected ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        {selected ? t.selectedLabel : t.chooseLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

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
              disabled={!canConfirm}
              onClick={() => {
                if (!dismissalType) return;
                onConfirm({
                  dismissalType,
                  dismissedSide,
                  fielderId: fielderId || undefined,
                  runsOffBat: dismissalType === 'Run Out' ? runsOffBat : 0,
                  nextBatterId: isFinalWicket ? undefined : nextBatterId,
                });
              }}
              className="flex-[2] min-h-[48px] rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-sm font-bold text-white cursor-pointer"
            >
              {t.confirmWicket}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
