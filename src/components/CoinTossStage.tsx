import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { BRAND_LOGO_URL } from '../constants/brand';
import { Translations } from '../i18n/translations';
import { MatchToss } from '../types/cricket';

interface CoinTossStageProps {
  team1: { id: string; name: string; shortName: string };
  team2: { id: string; name: string; shortName: string };
  initialToss: MatchToss | null;
  t: Translations;
  onComplete: (toss: MatchToss) => void;
  onSkip: () => void;
}

export function CoinTossStage({
  team1,
  team2,
  initialToss,
  t,
  onComplete,
  onSkip,
}: CoinTossStageProps) {
  const [callerTeamId, setCallerTeamId] = useState<string>(
    initialToss?.callerTeamId ?? team1.id
  );
  const [call, setCall] = useState<'heads' | 'tails'>(
    initialToss?.call ?? 'heads'
  );
  const [flipping, setFlipping] = useState(false);
  const [flipSeed, setFlipSeed] = useState(0);
  const [landedResult, setLandedResult] = useState<'heads' | 'tails' | null>(
    initialToss?.result ?? null
  );
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const callerTeam = callerTeamId === team1.id ? team1 : team2;
  const otherTeam = callerTeamId === team1.id ? team2 : team1;

  const winnerTeam =
    landedResult === null
      ? null
      : landedResult === call
      ? callerTeam
      : otherTeam;

  const handleFlip = () => {
    if (flipping) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    const nextResult: 'heads' | 'tails' =
      Math.random() < 0.5 ? 'heads' : 'tails';
    setFlipping(true);
    setLandedResult(nextResult);
    setFlipSeed((n) => n + 1);

    timerRef.current = window.setTimeout(() => {
      setFlipping(false);
    }, 1850);
  };

  const handleResetFlip = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setFlipping(false);
    setLandedResult(null);
  };

  const handleDecision = (decision: 'bat' | 'bowl') => {
    if (!winnerTeam || !landedResult) return;
    onComplete({
      callerTeamId,
      call,
      result: landedResult,
      winnerTeamId: winnerTeam.id,
      decision,
    });
  };

  const coinTransformClass = flipping
    ? landedResult === 'tails'
      ? 'animate-coin-tails'
      : 'animate-coin-heads'
    : '';

  const restingTransformStyle =
    !flipping && landedResult === 'tails'
      ? 'rotateY(180deg)'
      : 'rotateY(0deg)';

  return (
    <div className="space-y-4">
      <div className="text-center space-y-1">
        <h4 className="text-base sm:text-lg font-bold text-white flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{t.tossTitle}</span>
        </h4>
        <p className="text-xs text-slate-400">{t.tossSub}</p>
      </div>

      {/* Calling Team Selection */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-2">
          {t.whoCallsToss}
        </label>
        <div className="grid grid-cols-2 gap-2">
          {[team1, team2].map((tm, idx) => {
            const active = callerTeamId === tm.id;
            return (
              <button
                key={tm.id}
                type="button"
                disabled={flipping}
                onClick={() => {
                  setCallerTeamId(tm.id);
                  if (!flipping) setLandedResult(null);
                }}
                className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-60 min-w-0 ${
                  active
                    ? idx === 0
                      ? 'bg-emerald-500/20 border-emerald-400 text-white'
                      : 'bg-amber-500/20 border-amber-400 text-white'
                    : 'bg-[#15201c] border-white/10 text-slate-300 hover:bg-[#1c2b25]'
                }`}
              >
                <div className="text-[10px] font-mono-num uppercase tracking-wider opacity-80">
                  {tm.shortName}
                </div>
                <div className="text-xs sm:text-sm font-bold truncate">
                  {tm.name}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Heads or Tails Selector */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-2">
          {t.chooseCallLabel} ({callerTeam.shortName})
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { id: 'heads' as const, label: t.headsLabel, sub: 'MSI Crest' },
              { id: 'tails' as const, label: t.tailsLabel, sub: 'Cricket Side' },
            ]
          ).map((side) => {
            const active = call === side.id;
            return (
              <button
                key={side.id}
                type="button"
                disabled={flipping}
                onClick={() => {
                  setCall(side.id);
                  if (!flipping) setLandedResult(null);
                }}
                className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2 ${
                  active
                    ? 'bg-amber-400 text-slate-950 border-amber-200'
                    : 'bg-[#15201c] border-white/10 text-slate-200 hover:bg-[#1c2b25]'
                }`}
              >
                <span>{side.label}</span>
                <span
                  className={`text-[10px] font-normal ${
                    active ? 'text-slate-800' : 'text-slate-400'
                  }`}
                >
                  ({side.sub})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Animated Coin Arena */}
      <div className="rounded-2xl bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.12),rgba(8,14,12,0.95)_70%)] border border-amber-400/20 pt-14 pb-6 px-4 flex flex-col items-center justify-center min-h-[215px]">
        <div className="coin-stage relative flex flex-col items-center justify-center">
          <div
            key={flipSeed}
            className={`coin-3d w-28 h-28 sm:w-32 sm:h-32 ${coinTransformClass}`}
            style={!flipping ? { transform: restingTransformStyle } : undefined}
          >
            {/* HEADS Face */}
            <div className="coin-face flex flex-col items-center justify-center bg-gradient-to-br from-amber-200 via-amber-400 to-amber-700 border-[4px] border-amber-100/80 shadow-[0_0_28px_rgba(251,191,36,0.4),inset_0_2px_10px_rgba(255,255,255,0.65)] p-2">
              <img
                src={BRAND_LOGO_URL}
                alt="Heads"
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-amber-900/40 shadow-inner"
              />
              <span className="font-display text-xs sm:text-sm font-extrabold tracking-widest text-slate-950 mt-1 leading-none">
                {t.headsLabel}
              </span>
            </div>

            {/* TAILS Face */}
            <div className="coin-face coin-face-tails flex flex-col items-center justify-center bg-gradient-to-br from-emerald-200 via-emerald-500 to-emerald-900 border-[4px] border-emerald-100/80 shadow-[0_0_28px_rgba(16,185,129,0.4),inset_0_2px_10px_rgba(255,255,255,0.55)] p-2">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-slate-950/85 border-2 border-amber-300/70 flex items-center justify-center">
                <Trophy className="w-6 h-6 sm:w-7 sm:h-7 text-amber-300" />
              </div>
              <span className="font-display text-xs sm:text-sm font-extrabold tracking-widest text-white mt-1 leading-none">
                {t.tailsLabel}
              </span>
            </div>
          </div>

          {/* Ground Contact Shadow */}
          <div
            key={`shadow_${flipSeed}`}
            className={`w-24 h-3.5 rounded-full bg-black/70 blur-sm mt-5 ${
              flipping ? 'animate-coin-shadow' : ''
            }`}
          />
        </div>

        {/* Status / Winner Readout */}
        {flipping ? (
          <div className="mt-2 text-sm font-bold text-amber-300 animate-pulse">
            {t.flippingLabel}
          </div>
        ) : winnerTeam && landedResult ? (
          <div className="mt-3 text-center space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-xs font-mono-num text-emerald-200">
              <span>{landedResult === 'heads' ? t.headsLabel : t.tailsLabel}!</span>
              <span aria-hidden="true">·</span>
              <span>
                {callerTeam.shortName} called{' '}
                {call === 'heads' ? t.headsLabel : t.tailsLabel}
              </span>
            </div>
            <div className="text-base sm:text-lg font-bold text-white pt-1">
              <span className="text-amber-400">{winnerTeam.name}</span> —{' '}
              {t.tossWinnerLabel}!
            </div>
          </div>
        ) : null}
      </div>

      {/* Flip Trigger OR Bat/Bowl Decision */}
      {winnerTeam && !flipping ? (
        <div className="space-y-3">
          <div className="text-center text-xs font-semibold text-slate-300">
            {winnerTeam.name}: {t.chooseDecisionLabel}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleDecision('bat')}
              className="min-h-[52px] rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-display text-xl font-extrabold tracking-wider transition-all cursor-pointer shadow-lg shadow-emerald-950/50"
            >
              {t.batChoice}
            </button>
            <button
              type="button"
              onClick={() => handleDecision('bowl')}
              className="min-h-[52px] rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-950 font-display text-xl font-extrabold tracking-wider transition-all cursor-pointer shadow-lg shadow-amber-950/50"
            >
              {t.bowlChoice}
            </button>
          </div>
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={handleResetFlip}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 py-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.reflipBtn}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <button
            type="button"
            disabled={flipping}
            onClick={handleFlip}
            className="w-full min-h-[52px] rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-emerald-500 hover:brightness-110 active:scale-[0.98] disabled:opacity-60 text-slate-950 font-bold text-sm sm:text-base transition-all cursor-pointer shadow-lg"
          >
            {flipping ? t.flippingLabel : t.flipCoinBtn}
          </button>
          <div className="flex justify-center">
            <button
              type="button"
              disabled={flipping}
              onClick={onSkip}
              className="text-xs text-slate-400 hover:text-emerald-300 py-1 cursor-pointer disabled:opacity-40"
            >
              {t.skipTossBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
