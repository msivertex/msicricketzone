import { useState } from 'react';
import { AlertTriangle, ArrowLeftRight, RotateCcw, X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { ExtraType, MatchState, ScoringInput } from '../types/cricket';

interface ScoringConsoleProps {
  match: MatchState;
  t: Translations;
  canUndo: boolean;
  onScore: (input: ScoringInput) => void;
  onOpenWicketModal: () => void;
  onOpenBowlerModal: () => void;
  onUndo: () => void;
  onSwapStrike: () => void;
}

export function ScoringConsole({
  match,
  t,
  canUndo,
  onScore,
  onOpenWicketModal,
  onOpenBowlerModal,
  onUndo,
  onSwapStrike,
}: ScoringConsoleProps) {
  const [activeExtra, setActiveExtra] = useState<ExtraType | null>(null);

  const inn = match.innings[match.currentInningsIndex];
  const isDisabled = match.status !== 'live' || !inn || inn.isCompleted;
  const needsBowler = Boolean(inn?.needsNextBowler);

  const handleRunTap = (runs: number) => {
    setActiveExtra(null);
    onScore({ runsOffBat: runs });
  };

  const handleExtraSelect = (type: ExtraType) => {
    setActiveExtra((prev) => (prev === type ? null : type));
  };

  const commitWide = (additionalRuns: number) => {
    setActiveExtra(null);
    onScore({ extraType: 'wide', extraAdditionalRuns: additionalRuns });
  };

  const commitNoBall = (runsOffBat: number) => {
    setActiveExtra(null);
    onScore({ extraType: 'noball', runsOffBat });
  };

  const commitByeOrLegBye = (type: 'bye' | 'legbye', runs: number) => {
    setActiveExtra(null);
    onScore({ extraType: type, extraAdditionalRuns: runs });
  };

  const isFreeHitActive =
    match.status === 'live' &&
    Boolean(match.rules.freeHitOnNoBall && inn?.isFreeHit);

  return (
    <div
      className={`rounded-xl sm:rounded-2xl bg-[#0e1613] border p-2 sm:p-5 space-y-2 sm:space-y-4 ${
        isFreeHitActive ? 'border-amber-400/60' : 'border-white/10'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-xs sm:text-base font-bold text-white truncate leading-tight">
            {t.consoleTitle}
          </h2>
          <p className="hidden sm:block text-xs text-slate-400 truncate">
            {t.consoleSub}
          </p>
        </div>
        {isFreeHitActive && (
          <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[10px] sm:text-[11px] tracking-wider uppercase whitespace-nowrap shrink-0">
            {t.freeHitBadge}
          </span>
        )}
      </div>

      {/* Prompt if Over Just Finished and Bowler Required */}
      {needsBowler && match.status === 'live' && (
        <div className="rounded-xl bg-amber-500/15 border border-amber-500/40 p-2.5 sm:p-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-amber-200 text-xs sm:text-sm font-medium min-w-0">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="truncate">{t.overFinishedPrompt}</span>
          </div>
          <button
            type="button"
            onClick={onOpenBowlerModal}
            className="min-h-[36px] sm:min-h-[42px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.pickBowler}
          </button>
        </div>
      )}

      {/* Main Run Buttons Grid */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
        {[
          { val: 0, label: '0', sub: t.dotBall, style: 'bg-[#15201c] hover:bg-[#1c2b25] text-slate-200 border-white/10' },
          { val: 1, label: '1', sub: t.singleRun, style: 'bg-[#15201c] hover:bg-[#1c2b25] text-white border-white/15' },
          { val: 2, label: '2', sub: t.doubleRun, style: 'bg-[#15201c] hover:bg-[#1c2b25] text-white border-white/15' },
          { val: 3, label: '3', sub: t.tripleRun, style: 'bg-[#15201c] hover:bg-[#1c2b25] text-white border-white/15' },
          {
            val: 4,
            label: '4',
            sub: t.fourRun,
            style:
              'bg-emerald-600/25 hover:bg-emerald-600/35 text-emerald-300 border-emerald-500/45',
          },
          {
            val: 6,
            label: '6',
            sub: t.sixRun,
            style:
              'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-300 font-bold',
          },
        ].map((btn) => (
          <button
            key={btn.val}
            type="button"
            disabled={isDisabled || needsBowler}
            onClick={() => handleRunTap(btn.val)}
            className={`min-h-[2.8rem] sm:min-h-[70px] rounded-xl border flex flex-col items-center justify-center transition-all active:scale-[0.96] disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${btn.style}`}
          >
            <span className="font-display text-[1.3rem] sm:text-4xl font-bold leading-none tabular-nums">
              {btn.label}
            </span>
            <span className="text-[9.5px] sm:text-[11px] opacity-85 mt-0.5 sm:mt-1 whitespace-nowrap leading-none">
              {btn.sub}
            </span>
          </button>
        ))}
      </div>

      {/* Extras Selector Bar */}
      <div>
        <div className="hidden sm:block text-xs font-medium text-slate-400 mb-1.5">
          {t.extrasSection}
        </div>
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
          {(
            [
              { id: 'wide', label: t.wideLabel, sub: t.wideSub },
              { id: 'noball', label: t.noBallLabel, sub: t.noBallSub },
              { id: 'bye', label: t.byeLabel, sub: t.byeSub },
              { id: 'legbye', label: t.legByeLabel, sub: t.legByeSub },
            ] as const
          ).map((item) => {
            const isSelected = activeExtra === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={isDisabled || needsBowler}
                onClick={() => handleExtraSelect(item.id)}
                className={`min-h-[40px] sm:min-h-[48px] px-1 sm:px-1.5 py-1 sm:py-1.5 rounded-xl border text-center transition-all active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                    : 'bg-[#141f1b] hover:bg-[#1a2823] text-amber-200 border-amber-500/25'
                }`}
              >
                <div className="text-[11px] sm:text-xs font-semibold leading-tight truncate">
                  {item.label}
                </div>
                <div
                  className={`text-[9.5px] sm:text-[10px] leading-tight mt-0.5 truncate ${
                    isSelected ? 'text-slate-900' : 'text-slate-400'
                  }`}
                >
                  {item.sub}
                </div>
              </button>
            );
          })}
        </div>

        {/* Inline Extra Sub-Options */}
        {activeExtra && !isDisabled && !needsBowler && (
          <div className="mt-2 rounded-xl bg-[#131e1a] border border-amber-500/30 p-2.5 sm:p-3">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-amber-300">
                {activeExtra === 'wide' && t.widePrompt}
                {activeExtra === 'noball' && t.noBallPrompt}
                {activeExtra === 'bye' && t.byePrompt}
                {activeExtra === 'legbye' && t.legByePrompt}
              </span>
              <button
                type="button"
                onClick={() => setActiveExtra(null)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
                aria-label={t.cancel}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeExtra === 'wide' && (
              <div className="grid grid-cols-5 gap-1.5">
                {[0, 1, 2, 3, 4].map((add) => (
                  <button
                    key={add}
                    type="button"
                    onClick={() => commitWide(add)}
                    className="min-h-[40px] sm:min-h-[42px] px-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 border border-amber-500/35 text-amber-200 font-mono-num text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    {add === 0 ? 'WD(1)' : `WD+${add}`}
                  </button>
                ))}
              </div>
            )}

            {activeExtra === 'noball' && (
              <div className="grid grid-cols-5 gap-1.5">
                {[0, 1, 2, 4, 6].map((batRuns) => (
                  <button
                    key={batRuns}
                    type="button"
                    onClick={() => commitNoBall(batRuns)}
                    className="min-h-[40px] sm:min-h-[42px] px-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 border border-amber-500/35 text-amber-200 font-mono-num text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    {batRuns === 0 ? 'NB' : `NB+${batRuns}`}
                  </button>
                ))}
              </div>
            )}

            {(activeExtra === 'bye' || activeExtra === 'legbye') && (
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => commitByeOrLegBye(activeExtra, r)}
                    className="min-h-[40px] sm:min-h-[42px] rounded-lg bg-sky-500/15 hover:bg-sky-500/30 border border-sky-500/35 text-sky-200 font-mono-num text-xs font-bold cursor-pointer"
                  >
                    {activeExtra === 'bye' ? `B +${r}` : `LB +${r}`}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Single Wicket, Swap Strike & Undo Action Bar */}
      <div className="grid grid-cols-12 gap-1.5 sm:gap-2">
        <button
          type="button"
          disabled={isDisabled || needsBowler}
          onClick={() => {
            setActiveExtra(null);
            onOpenWicketModal();
          }}
          className="col-span-6 min-h-[44px] sm:min-h-[52px] rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none text-white font-bold text-xs sm:text-sm tracking-wide flex items-center justify-center transition-all cursor-pointer px-2 whitespace-nowrap"
        >
          <span>{t.wicketButton}</span>
        </button>

        <button
          type="button"
          disabled={match.status !== 'live' || !inn?.strikerId || !inn?.nonStrikerId}
          onClick={onSwapStrike}
          className="col-span-3 min-h-[44px] sm:min-h-[52px] rounded-xl bg-[#16201c] hover:bg-[#1e2c26] active:scale-[0.98] disabled:opacity-35 disabled:pointer-events-none border border-white/15 text-emerald-300 font-semibold text-[11px] sm:text-xs flex items-center justify-center gap-1 transition-all cursor-pointer px-1.5 whitespace-nowrap"
        >
          <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
          <span>{t.swapStrike}</span>
        </button>

        <button
          type="button"
          disabled={!canUndo}
          onClick={onUndo}
          className="col-span-3 min-h-[44px] sm:min-h-[52px] rounded-xl bg-[#16201c] hover:bg-[#1e2c26] active:scale-[0.98] disabled:opacity-35 disabled:pointer-events-none border border-white/15 text-slate-200 font-semibold text-[11px] sm:text-xs flex items-center justify-center gap-1 transition-all cursor-pointer px-1.5 whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{t.undo}</span>
        </button>
      </div>
    </div>
  );
}
