interface CaptainBadgeProps {
  className?: string;
}

export function CaptainBadge({ className = '' }: CaptainBadgeProps) {
  return (
    <span
      title="Captain"
      aria-label="Captain"
      className={`inline-flex items-center justify-center w-4 h-4 rounded-full bg-amber-400 text-slate-950 font-mono-num text-[10px] font-extrabold leading-none shrink-0 ${className}`}
    >
      C
    </span>
  );
}

export function ViceCaptainBadge({ className = '' }: CaptainBadgeProps) {
  return (
    <span
      title="Vice Captain"
      aria-label="Vice Captain"
      className={`inline-flex items-center justify-center px-1 h-4 rounded-full bg-sky-400 text-slate-950 font-mono-num text-[9px] font-extrabold leading-none shrink-0 ${className}`}
    >
      VC
    </span>
  );
}

export function WicketKeeperBadge({ className = '' }: CaptainBadgeProps) {
  return (
    <span
      title="Wicket Keeper"
      aria-label="Wicket Keeper"
      className={`inline-flex items-center justify-center px-1 h-4 rounded-full bg-teal-400 text-slate-950 font-mono-num text-[9px] font-extrabold leading-none shrink-0 ${className}`}
    >
      WK
    </span>
  );
}

