import { useEffect, useState } from 'react';
import { DEFAULT_PLAYER_AVATAR_URL } from '../constants/brand';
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
  const customPhotoUrl = player?.photoUrl?.trim() || '';

  useEffect(() => {
    setImgFailed(false);
  }, [customPhotoUrl]);

  const dims =
    size === 'sm'
      ? 'w-9 h-9 text-xs'
      : size === 'lg'
      ? 'w-14 h-14 text-base'
      : 'w-10 h-10 sm:w-12 sm:h-12 text-xs sm:text-sm';

  const ringClass =
    accent === 'amber' ? 'border-amber-500/40' : 'border-emerald-500/40';

  const useCustomPhoto = Boolean(customPhotoUrl) && !imgFailed;

  return (
    <div
      className={`${dims} relative shrink-0 rounded-full overflow-hidden border ${ringClass} bg-[#082419]`}
    >
      <img
        src={useCustomPhoto ? customPhotoUrl : DEFAULT_PLAYER_AVATAR_URL}
        alt={player?.name ?? 'Player avatar'}
        referrerPolicy={useCustomPhoto ? 'no-referrer' : undefined}
        onError={() => {
          if (useCustomPhoto) setImgFailed(true);
        }}
        className={
          useCustomPhoto
            ? 'w-full h-full object-cover object-top'
            : 'w-full h-full object-cover object-center scale-[1.04]'
        }
      />
    </div>
  );
}
