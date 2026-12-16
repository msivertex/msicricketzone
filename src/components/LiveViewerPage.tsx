import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { Loader2, Radio, Trophy } from 'lucide-react';
import { BRAND_LOGO_URL } from '../constants/brand';
import { db } from '../firebase';
import { getTranslations } from '../i18n/translations';
import { LiveSharePayload } from '../services/liveShareService';
import { formatOvers } from '../utils/cricketEngine';
import { BrandWordmark } from './BrandWordmark';
import { CaptainBadge } from './CaptainBadge';

interface LiveViewerPageProps {
  shareId: string;
}

function getChipStyle(label: string): string {
  const upper = label.toUpperCase();
  if (upper.includes('W') && !upper.startsWith('WD')) {
    return 'bg-rose-600/90 text-white border-rose-400/60 font-bold';
  }
  if (label === '6') {
    return 'bg-emerald-500 text-slate-950 border-emerald-300 font-bold';
  }
  if (label === '4') {
    return 'bg-emerald-600/35 text-emerald-200 border-emerald-400/50 font-bold';
  }
  if (upper.startsWith('WD') || upper.startsWith('NB')) {
    return 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-semibold';
  }
  if (upper.startsWith('LB') || upper.startsWith('B')) {
    return 'bg-sky-500/15 text-sky-300 border-sky-500/35 font-semibold';
  }
  if (label === '0' || label === '•') {
    return 'bg-[#16211c] text-slate-400 border-white/10';
  }
  return 'bg-[#1a2822] text-slate-100 border-white/15 font-semibold';
}

export function LiveViewerPage({ shareId }: LiveViewerPageProps) {
  const t = getTranslations('en');
  const [data, setData] = useState<LiveSharePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const ref = doc(db, 'liveShares', shareId);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        setLoading(false);
        setErrorMsg(null);
        if (!snap.exists()) {
          setNotFound(true);
          setData(null);
          return;
        }
        const raw = snap.data();
        setNotFound(false);
        setData({
          ...(raw as LiveSharePayload),
          updatedAtMs: raw.updatedAt?.toMillis ? raw.updatedAt.toMillis() : undefined,
        });
      },
      (err) => {
        console.error('Live viewer snapshot error:', err);
        setLoading(false);
        const code = (err as { code?: string })?.code ?? '';
        if (code === 'permission-denied') {
          setErrorMsg(
            'Unable to view this live score due to a Firestore permission error.'
          );
        } else {
          setErrorMsg(t.viewerErrorLabel);
        }
      }
    );
    return unsub;
  }, [shareId, t.viewerErrorLabel]);

  const accentText =
    data?.battingTeamAccent === 'amber' ? 'text-amber-400' : 'text-emerald-400';

  const statusLabel =
    data?.status === 'live'
      ? t.statusLive
      : data?.status === 'innings_break'
      ? t.statusBreak
      : t.statusCompleted;

  const statusStyle =
    data?.status === 'live'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
      : data?.status === 'innings_break'
      ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
      : 'bg-slate-700/40 text-slate-200 border-slate-600/50';

  const remainingBalls = data
    ? Math.max(0, data.oversLimit * 6 - data.legalBalls)
    : 0;
  const runsNeeded =
    data && data.target !== null ? Math.max(0, data.target - data.runs) : null;

  const legalBallsInOver = data
    ? data.thisOver.filter((lbl) => {
        const up = lbl.toUpperCase();
        return !up.startsWith('WD') && !up.startsWith('NB');
      }).length
    : 0;
  const remainingSlots = Math.max(0, 6 - legalBallsInOver);

  const updatedTimeStr = data?.updatedAtMs
    ? new Date(data.updatedAtMs).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  return (
    <div className="min-h-screen bg-[#070b09] text-slate-100 pb-8 overflow-x-hidden">
      {/* Minimal Read-Only Header (Untouched Brand Logo & Wordmark, zero account/edit controls) */}
      <header className="border-b border-white/10 bg-[#0a100d]">
        <div className="max-w-3xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src={BRAND_LOGO_URL}
              alt="MSI Cricket Zone"
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl object-cover border border-amber-400/40 shadow-sm shrink-0"
            />
            <BrandWordmark className="h-[26px] sm:h-8" />
          </div>

          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/15 text-[10px] font-bold tracking-wider text-slate-300 uppercase shrink-0">
            {t.viewerReadOnlyBadge}
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-3 sm:px-6 pt-4 sm:pt-6 space-y-3 sm:space-y-4">
        {loading && (
          <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-10 text-center space-y-3">
            <Loader2 className="w-7 h-7 text-emerald-400 animate-spin mx-auto" />
            <p className="text-sm text-slate-300">{t.viewerLoadingLabel}</p>
          </div>
        )}

        {!loading && errorMsg && (
          <div className="rounded-2xl bg-[#0e1613] border border-rose-500/35 p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-rose-300">{errorMsg}</p>
          </div>
        )}

        {!loading && !errorMsg && notFound && (
          <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-8 text-center space-y-2">
            <Radio className="w-8 h-8 text-amber-400 mx-auto opacity-80" />
            <h1 className="text-base sm:text-lg font-bold text-white">
              {t.viewerNotFoundTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
              {t.viewerNotFoundSub}
            </p>
          </div>
        )}

        {!loading && data && (
          <>
            {/* Scoreboard Card */}
            <section className="rounded-2xl bg-[#0e1613] border border-white/10 p-4 sm:p-5 shadow-xl shadow-black/40 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300 min-w-0">
                  <span
                    className={`px-2 py-0.5 rounded border text-[10px] sm:text-[11px] font-bold tracking-wide shrink-0 ${statusStyle}`}
                  >
                    {statusLabel}
                  </span>
                  <span className={`font-semibold ${accentText} shrink-0`}>
                    {data.currentInningsNumber === 1 ? t.innings1 : t.innings2}
                  </span>
                  <span aria-hidden="true" className="text-slate-600 shrink-0">
                    ·
                  </span>
                  <span className="truncate text-slate-300">{data.title}</span>
                </div>
                {data.status === 'live' && data.isFreeHit && (
                  <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[10px] tracking-wider uppercase shrink-0 animate-pulse">
                    {t.freeHitBadge}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  {data.tournamentName?.trim() && (
                    <div className="text-[11px] sm:text-xs font-semibold text-amber-300/90 truncate leading-tight mb-0.5">
                      {data.tournamentName.trim()}
                    </div>
                  )}
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded bg-white/10 text-slate-200 shrink-0">
                      {data.battingTeamShort}
                    </span>
                    <h1 className="text-base sm:text-2xl font-bold text-white truncate">
                      {data.battingTeamName}
                    </h1>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    {t.vs} {data.bowlingTeamName}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white tabular-nums leading-none">
                    {data.runs}
                    <span className="text-slate-500 mx-0.5">/</span>
                    <span className={accentText}>{data.wickets}</span>
                  </div>
                  <div className="text-xs sm:text-sm font-mono-num text-slate-300 tabular-nums mt-1">
                    <span className="text-white font-semibold">
                      {formatOvers(data.legalBalls)}
                    </span>
                    <span className="text-slate-500">
                      /{data.oversLimit}.0 {t.oversUnit}
                    </span>
                  </div>
                </div>
              </div>

              {/* Run Rate / Target Strip */}
              <div
                className={`grid gap-2 ${
                  data.currentInningsNumber === 2 && data.target !== null
                    ? 'grid-cols-3'
                    : 'grid-cols-2'
                }`}
              >
                <div className="rounded-xl bg-[#131e1a] border border-white/5 px-3 py-2">
                  <div className="text-[11px] text-slate-400">{t.crrLabel}</div>
                  <div className="font-mono-num text-base sm:text-lg font-bold text-emerald-400 tabular-nums">
                    {data.crr}
                  </div>
                </div>
                {data.currentInningsNumber === 2 && data.target !== null ? (
                  <>
                    <div className="rounded-xl bg-[#131e1a] border border-amber-500/20 px-3 py-2">
                      <div className="text-[11px] text-amber-300/80">
                        {t.targetLabel}
                      </div>
                      <div className="font-mono-num text-base sm:text-lg font-bold text-amber-400 tabular-nums">
                        {data.target}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#131e1a] border border-white/5 px-3 py-2">
                      <div className="text-[11px] text-slate-400">{t.rrrLabel}</div>
                      <div className="font-mono-num text-base sm:text-lg font-bold text-amber-300 tabular-nums">
                        {data.rrr}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl bg-[#131e1a] border border-white/5 px-3 py-2">
                    <div className="text-[11px] text-slate-400">
                      {t.extrasLabel}
                    </div>
                    <div className="font-mono-num text-base sm:text-lg font-bold text-slate-200 tabular-nums">
                      {data.extrasTotal}
                    </div>
                  </div>
                )}
              </div>

              {/* 2nd Innings Equation */}
              {data.status === 'live' &&
                data.currentInningsNumber === 2 &&
                runsNeeded !== null && (
                  <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="text-amber-300 font-medium">
                      {t.needRunsPrefix}{' '}
                      <strong className="font-mono-num text-white">
                        {runsNeeded}
                      </strong>{' '}
                      {t.runsWord} {t.ballsRemainingPrefix}{' '}
                      <strong className="font-mono-num text-white">
                        {remainingBalls}
                      </strong>{' '}
                      {t.ballsWord}
                    </span>
                    {data.firstInningsSummary && (
                      <span className="text-xs text-slate-400 font-mono-num">
                        {t.innings1}: {data.firstInningsSummary}
                      </span>
                    )}
                  </div>
                )}

              {/* Completed Result Banner */}
              {data.status === 'completed' && data.resultText && (
                <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/35 p-3 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                    <Trophy className="w-4 h-4 text-emerald-400" />
                  </div>
                  <p className="text-sm font-bold text-white leading-snug">
                    {/won by 0 runs?|[0০]\s*রানে\s*জয়ী/i.test(data.resultText)
                      ? data.runs === 0 && data.legalBalls === 0 && !data.firstInningsSummary
                        ? 'No result'
                        : 'Match tied'
                      : data.resultText}
                  </p>
                </div>
              )}
            </section>

            {/* Current Batters Card */}
            <section className="rounded-2xl bg-[#0e1613] border border-white/10 overflow-hidden">
              <div className="px-4 py-2.5 bg-[#121c18] border-b border-white/10">
                <h2 className="text-xs sm:text-sm font-semibold text-slate-200">
                  {t.battersTitle}
                </h2>
              </div>
              <div className="divide-y divide-white/10">
                {[
                  { item: data.striker, isStriker: true },
                  { item: data.nonStriker, isStriker: false },
                ].map(({ item, isStriker }, i) => (
                  <div
                    key={i}
                    className={`px-4 py-3 flex items-center justify-between gap-3 ${
                      isStriker && item ? 'bg-emerald-500/[0.06]' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm sm:text-base text-white flex items-center gap-1.5 min-w-0">
                        <span className="truncate">
                          {item?.name ?? t.notSelected}
                        </span>
                        {item?.isCaptain && <CaptainBadge />}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {isStriker ? (
                          <span className="font-bold text-emerald-400">
                            ★ {t.strikerBadge}
                          </span>
                        ) : (
                          <span>{t.nonStrikerLabel}</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono-num text-lg sm:text-xl font-bold text-white tabular-nums leading-tight">
                        {item?.runs ?? 0}
                        <span className="text-xs sm:text-sm font-normal text-slate-400 ml-1">
                          ({item?.balls ?? 0})
                        </span>
                      </div>
                      <div className="text-[11px] font-mono-num text-slate-400 tabular-nums">
                        4s:{item?.fours ?? 0} 6s:{item?.sixes ?? 0} SR:
                        <span className="text-emerald-300">
                          {item?.sr ?? '0.0'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Current Bowler & This Over */}
            <section className="rounded-2xl bg-[#0e1613] border border-white/10 overflow-hidden">
              <div className="px-4 py-2.5 bg-[#121c18] border-b border-white/10">
                <h2 className="text-xs sm:text-sm font-semibold text-slate-200">
                  {t.bowlerTitle}
                </h2>
              </div>
              <div className="p-4 space-y-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm sm:text-base text-white flex items-center gap-1.5 min-w-0">
                      <span className="truncate">
                        {data.bowler?.name ?? t.notSelected}
                      </span>
                      {data.bowler?.isCaptain && <CaptainBadge />}
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-2.5 sm:gap-3.5 text-center shrink-0 font-mono-num tabular-nums">
                    <div>
                      <div className="text-[10px] text-slate-400">O</div>
                      <div className="text-xs sm:text-sm font-bold text-white">
                        {data.bowler?.overs ?? '0.0'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">M</div>
                      <div className="text-xs sm:text-sm font-bold text-slate-300">
                        {data.bowler?.maidens ?? 0}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">R</div>
                      <div className="text-xs sm:text-sm font-bold text-slate-200">
                        {data.bowler?.runs ?? 0}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">W</div>
                      <div className="text-xs sm:text-sm font-bold text-amber-400">
                        {data.bowler?.wickets ?? 0}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">ECO</div>
                      <div className="text-xs sm:text-sm font-bold text-emerald-300">
                        {data.bowler?.eco ?? '0.00'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2 gap-2">
                    <span>
                      {t.thisOver} ({data.currentOverNumber} {t.overNumberSuffix})
                    </span>
                    <span className="font-mono-num text-slate-300">
                      {data.currentOverRuns} {t.runsWord}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    {data.thisOver.map((lbl, idx) => (
                      <div
                        key={`${idx}_${lbl}`}
                        className={`min-w-[34px] h-8 sm:h-9 px-2 rounded-lg border flex items-center justify-center font-mono-num text-xs tabular-nums ${getChipStyle(
                          lbl
                        )}`}
                      >
                        {lbl}
                      </div>
                    ))}
                    {Array.from({ length: remainingSlots }).map((_, idx) => (
                      <div
                        key={`empty_${idx}`}
                        className="w-8 sm:w-9 h-8 sm:h-9 rounded-lg border border-dashed border-white/15 bg-[#0a100e] flex items-center justify-center text-[11px] text-slate-600"
                      >
                        •
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Footer Status */}
            <footer className="flex items-center justify-between gap-2 px-1 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    data.status === 'live'
                      ? 'bg-emerald-400 animate-pulse'
                      : 'bg-slate-500'
                  }`}
                />
                {t.viewerUpdatingLabel}
              </span>
              {updatedTimeStr && (
                <span className="font-mono-num">
                  {t.viewerLastUpdated}: {updatedTimeStr}
                </span>
              )}
            </footer>
          </>
        )}
      </main>
    </div>
  );
}
