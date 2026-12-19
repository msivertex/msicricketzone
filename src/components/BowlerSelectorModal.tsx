import { X } from 'lucide-react';
import {
  AppLanguage,
  formatBowlerLimitReached,
  Translations,
} from '../i18n/translations';
import { MatchState } from '../types/cricket';
import {
  calculateEconomy,
  formatOvers,
  getActivePlayingPlayers,
  getBowlerCompletedOvers,
  getTeamById,
  isPlayerCaptain,
  isPlayerViceCaptain,
  isPlayerWicketKeeper,
} from '../utils/cricketEngine';
import { CaptainBadge, ViceCaptainBadge, WicketKeeperBadge } from './CaptainBadge';
import { PlayerAvatar } from './PlayerAvatar';

interface BowlerSelectorModalProps {
  match: MatchState;
  language: AppLanguage;
  t: Translations;
  isEndOfOver: boolean;
  onClose: () => void;
  onSelectBowler: (bowlerId: string) => void;
}

export function BowlerSelectorModal({
  match,
  language,
  t,
  isEndOfOver,
  onClose,
  onSelectBowler,
}: BowlerSelectorModalProps) {
  const inn = match.innings[match.currentInningsIndex];
  if (!inn) return null;

  const bowlingTeam = getTeamById(match.teams, inn.bowlingTeamId);
  const eligibleBowlers = getActivePlayingPlayers(
    bowlingTeam,
    match.rules.playersPerSide
  );

  const showNextOverWording =
    isEndOfOver && inn.needsNextBowler && inn.legalBalls > 0;
  const restrictedBowlerId = showNextOverWording ? inn.lastOverBowlerId : null;
  const modalTitle = showNextOverWording
    ? t.nextBowlerTitle
    : t.changeBowlerTitle;
  const modalSubtitle = showNextOverWording
    ? t.selectBowlerNextSub
    : inn.deliveries.length === 0
    ? t.pickBowlerSub
    : t.selectBowlerCurrentSub;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={modalTitle}
    >
      <div className="w-full sm:max-w-lg max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#0e1613] border border-white/15 shadow-2xl">
        <div className="sticky top-0 z-10 px-5 py-4 bg-[#0e1613]/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              {modalTitle}
            </h3>
            <p className="text-xs text-slate-400">
              {modalSubtitle} {bowlingTeam.name}
            </p>
          </div>
          {!showNextOverWording && (
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 cursor-pointer"
              aria-label={t.cancel}
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="p-4 sm:p-5 space-y-2.5">
          {eligibleBowlers.map((p) => {
            const stat = inn.bowlerStats[p.id];
            const isRestricted = restrictedBowlerId === p.id;
            const maxOversLimit =
              typeof match.rules.maxOversPerBowler === 'number' &&
              match.rules.maxOversPerBowler > 0
                ? match.rules.maxOversPerBowler
                : null;
            const completedOversBowled = getBowlerCompletedOvers(inn, p.id);
            const isLimitReached =
              maxOversLimit !== null && completedOversBowled >= maxOversLimit;
            const isDisabled = isRestricted || isLimitReached;
            const isCurrent = !isEndOfOver && inn.currentBowlerId === p.id;

            return (
              <button
                key={p.id}
                type="button"
                disabled={isDisabled}
                onClick={() => onSelectBowler(p.id)}
                className={`w-full min-h-[60px] p-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  isCurrent
                    ? 'bg-emerald-500/15 border-emerald-400 text-white'
                    : 'bg-[#15201c] hover:bg-[#1c2b25] border-white/10 text-slate-100'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <PlayerAvatar
                    player={p}
                    accent={bowlingTeam.accent}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold flex items-center gap-1.5 min-w-0">
                      <span className="truncate">{p.name}</span>
                      {isPlayerCaptain(bowlingTeam, p.id) && <CaptainBadge />}
                      {isPlayerViceCaptain(bowlingTeam, p.id) &&
                        !isPlayerCaptain(bowlingTeam, p.id) && <ViceCaptainBadge />}
                      {isPlayerWicketKeeper(bowlingTeam, p.id) && <WicketKeeperBadge />}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {p.bowlingStyle !== 'None' ? p.bowlingStyle : p.role} ·{' '}
                      {t.ageLabel} {p.age}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  {isLimitReached && maxOversLimit !== null ? (
                    <span className="text-[11px] font-semibold text-rose-400">
                      {formatBowlerLimitReached(
                        completedOversBowled,
                        maxOversLimit,
                        language
                      )}
                    </span>
                  ) : isRestricted ? (
                    <span className="text-[11px] font-medium text-amber-400">
                      {t.bowledLastOver}
                    </span>
                  ) : stat ? (
                    <div className="font-mono-num text-xs tabular-nums">
                      <div className="text-white font-bold">
                        {formatOvers(stat.ballsBowled)}-{stat.maidens}-
                        {stat.runsConceded}-{stat.wickets}
                      </div>
                      <div className="text-[11px] text-emerald-400">
                        ECO {calculateEconomy(stat.runsConceded, stat.ballsBowled)}
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-400">
                      {t.chooseLabel}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
