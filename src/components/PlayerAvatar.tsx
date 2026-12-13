import { useState } from 'react';
import { Player } from '../types/cricket';

interface PlayerAvatarProps {
  player?: Player;
  accent?: 'emerald' | 'amber';
  size?: 'sm' | 'md' | 'lg';
}

export function PlayerAvatar({
  player,
  accent = 'emerald',
  size = 'md',
}: PlayerAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-9 h-9 text-xs'
      : size === 'lg'
      ? 'w-14 h-14 text-base'
      : 'w-10 h-10 sm:w-12 sm:h-12 text-xs sm:text-sm';

  const initials = player?.name
    ? player.name
        .replace(/\(.*?\)/g, '')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
    : '?';

  const bgGradient =
    accent === 'amber'
      ? 'bg-gradient-to-br from-amber-500/25 via-amber-900/30 to-slate-900 text-amber-300 border-amber-500/30'
      : 'bg-gradient-to-br from-emerald-500/25 via-emerald-900/30 to-slate-900 text-emerald-300 border-emerald-500/30';

  if (player?.photoUrl && !imgFailed) {
    return (
      <div
        className={`${dims} relative shrink-0 rounded-xl overflow-hidden border border-white/15 bg-slate-900`}
      >
        <img
          src={player.photoUrl}
          alt={player.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className={`${dims} relative shrink-0 rounded-xl border ${bgGradient} flex items-center justify-center font-display font-bold tracking-wide select-none`}
      aria-label={player?.name ?? 'Player avatar'}
    >
      <span>{initials}</span>
      {player?.jerseyNumber ? (
        <span className="absolute -bottom-0.5 -right-0.5 px-1 text-[9px] leading-tight font-mono-num bg-[#070b09] text-slate-300 rounded border border-white/10">
          {player.jerseyNumber}
        </span>
      ) : null}
    </div>
  );
}
