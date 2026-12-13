import { useState } from 'react';
import { MessageSquareText } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { DeliveryEvent, InningsState, MatchState } from '../types/cricket';
import {
  buildInningsOvers,
  formatDeliveryChipLabel,
  getPlayerById,
} from '../utils/cricketEngine';

interface MatchCommentarySectionProps {
  match: MatchState;
  innings: InningsState;
  t: Translations;
}

function getBallOutcomeText(
  d: DeliveryEvent,
  dismissedName: string | undefined,
  t: Translations
): string {
  const parts: string[] = [];

  if (d.extraType === 'wide') {
    const extraAdd = Math.max(0, d.totalRuns - (d.extraRuns > 0 ? 1 : 0));
    parts.push(
      extraAdd > 0
        ? `${t.commentaryWide} (+${d.totalRuns} ${t.commentaryRuns})`
        : t.commentaryWide
    );
  } else if (d.extraType === 'noball') {
    if (d.runsOffBat === 6) {
      parts.push(`${t.commentaryNoBall}, ${t.commentarySix}`);
    } else if (d.runsOffBat === 4) {
      parts.push(`${t.commentaryNoBall}, ${t.commentaryFour}`);
    } else if (d.runsOffBat > 0) {
      parts.push(
        `${t.commentaryNoBall} (+${d.runsOffBat} ${
          d.runsOffBat === 1 ? t.commentarySingle : t.commentaryRuns
        })`
      );
    } else {
      parts.push(t.commentaryNoBall);
    }
  } else if (d.extraType === 'bye') {
    parts.push(
      `${t.commentaryBye} (${d.totalRuns} ${
        d.totalRuns === 1 ? t.runsWord : t.commentaryRuns
      })`
    );
  } else if (d.extraType === 'legbye') {
    parts.push(
      `${t.commentaryLegBye} (${d.totalRuns} ${
        d.totalRuns === 1 ? t.runsWord : t.commentaryRuns
      })`
    );
  } else if (!d.isWicket) {
    if (d.runsOffBat === 6) {
      parts.push(t.commentarySix);
    } else if (d.runsOffBat === 4) {
      parts.push(t.commentaryFour);
    } else if (d.totalRuns === 0) {
      parts.push(t.commentaryDotBall);
    } else if (d.totalRuns === 1) {
      parts.push(t.commentarySingle);
    } else {
      parts.push(`${d.totalRuns} ${t.commentaryRuns}`);
    }
  }

  if (d.isWicket) {
    const dismissal = d.dismissalType ?? t.commentaryOutWord;
    const outLabel = dismissedName
      ? `${t.commentaryWicket} (${dismissal} — ${dismissedName})`
      : `${t.commentaryWicket} (${dismissal})`;
    if (!d.extraType && d.totalRuns > 0) {
      parts.push(`${outLabel}, ${d.totalRuns} ${t.commentaryRuns}`);
    } else {
      parts.push(outLabel);
    }
  }

  return parts.join(' · ');
}

function getChipClasses(d: DeliveryEvent): string {
  if (d.isWicket) {
    return 'bg-rose-600/85 border-rose-400 text-white font-bold';
  }
  if (d.runsOffBat === 6) {
    return 'bg-emerald-500 border-emerald-300 text-slate-950 font-bold';
  }
  if (d.runsOffBat === 4) {
    return 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200 font-bold';
  }
  if (d.extraType === 'wide' || d.extraType === 'noball') {
    return 'bg-amber-500/15 border-amber-400/45 text-amber-300 font-semibold';
  }
  if (d.extraType === 'bye' || d.extraType === 'legbye') {
    return 'bg-sky-500/15 border-sky-400/40 text-sky-300 font-semibold';
  }
  if (d.totalRuns === 0) {
    return 'bg-[#121a17] border-white/15 text-slate-300 font-semibold';
  }
  return 'bg-[#182520] border-white/15 text-white font-semibold';
}

export function MatchCommentarySection({
  match,
  innings,
  t,
}: MatchCommentarySectionProps) {
  const [newestFirst, setNewestFirst] = useState(true);
  const overs = buildInningsOvers(innings);

  const orderedOvers = newestFirst ? [...overs].reverse() : overs;

  return (
    <section className="rounded-2xl bg-[#0e1613] border border-white/10 overflow-hidden">
      <div className="px-4 py-3 bg-[#121c18] border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <MessageSquareText className="w-4 h-4 text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white truncate">
              {t.commentaryTitle}
            </h3>
            <p className="text-[11px] text-slate-400 truncate">
              {t.commentarySub}
            </p>
          </div>
        </div>

        {overs.length > 0 && (
          <div className="inline-flex p-0.5 rounded-lg bg-[#0a100d] border border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => setNewestFirst(true)}
              className={`min-h-[30px] px-2.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                newestFirst
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.commentaryNewestFirst}
            </button>
            <button
              type="button"
              onClick={() => setNewestFirst(false)}
              className={`min-h-[30px] px-2.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                !newestFirst
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.commentaryMatchOrder}
            </button>
          </div>
        )}
      </div>

      {overs.length === 0 ? (
        <div className="p-6 text-center text-xs sm:text-sm text-slate-400">
          {t.commentaryEmpty}
        </div>
      ) : (
        <div className="max-h-[420px] overflow-y-auto divide-y divide-white/10">
          {orderedOvers.map((ov) => {
            const ovBowler = getPlayerById(match.teams, ov.bowlerId);
            const orderedBalls = newestFirst
              ? [...ov.deliveries].reverse()
              : ov.deliveries;

            return (
              <div key={ov.overNumber} className="p-3 sm:p-4 space-y-2">
                {/* Over Header */}
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/5 text-xs">
                  <span className="font-bold text-emerald-300 truncate">
                    {ov.overNumber} {t.overNumberSuffix}{' '}
                    {ov.inProgress ? t.inProgressTag : ''}{' '}
                    <span className="font-normal text-slate-400">
                      · {ovBowler?.name ?? t.bowlerCol}
                    </span>
                  </span>
                  <span className="font-mono-num font-bold text-slate-200 tabular-nums shrink-0">
                    {ov.runs} {t.runsWord}
                    {ov.wickets > 0
                      ? ` · ${ov.wickets} ${t.wicketsWord}`
                      : ''}
                  </span>
                </div>

                {/* One line per ball */}
                <div className="space-y-1.5">
                  {orderedBalls.map((d) => {
                    const bowlerName =
                      getPlayerById(match.teams, d.bowlerId)?.name ?? t.bowlerCol;
                    const strikerName =
                      getPlayerById(match.teams, d.strikerId)?.name ?? t.batterCol;
                    const dismissedName = d.dismissedPlayerId
                      ? getPlayerById(match.teams, d.dismissedPlayerId)?.name
                      : undefined;
                    const ballNumberText = `${Math.max(0, d.overNumber - 1)}.${d.ballInOver}`;
                    const chipLabel = formatDeliveryChipLabel(d);
                    const outcomeText = getBallOutcomeText(d, dismissedName, t);

                    return (
                      <div
                        key={d.id}
                        className={`rounded-xl px-2.5 py-2 border flex items-center gap-2.5 text-xs leading-snug ${
                          d.isWicket
                            ? 'bg-rose-500/[0.07] border-rose-500/25'
                            : d.runsOffBat === 6
                            ? 'bg-emerald-500/[0.08] border-emerald-500/25'
                            : d.runsOffBat === 4
                            ? 'bg-emerald-500/[0.04] border-emerald-500/15'
                            : 'bg-[#121a17]/70 border-white/5'
                        }`}
                      >
                        <span className="font-mono-num font-bold text-slate-300 tabular-nums w-8 shrink-0">
                          {ballNumberText}
                        </span>

                        <span
                          className={`min-w-[34px] text-center px-1.5 py-0.5 rounded text-[11px] font-mono-num border shrink-0 ${getChipClasses(
                            d
                          )}`}
                        >
                          {chipLabel}
                        </span>

                        <div className="min-w-0 flex-1">
                          <span className="text-slate-300 font-medium">
                            {bowlerName} {t.commentaryToWord} {strikerName}
                          </span>
                          <span className="text-slate-500 mx-1">·</span>
                          <span
                            className={`font-semibold ${
                              d.isWicket
                                ? 'text-rose-300'
                                : d.runsOffBat === 4 || d.runsOffBat === 6
                                ? 'text-emerald-300'
                                : d.extraType === 'wide' || d.extraType === 'noball'
                                ? 'text-amber-300'
                                : d.extraType === 'bye' || d.extraType === 'legbye'
                                ? 'text-sky-300'
                                : 'text-slate-100'
                            }`}
                          >
                            {outcomeText}
                          </span>
                          {d.isFreeHit && (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-400/45 text-[9.5px] font-bold text-amber-300 uppercase align-middle whitespace-nowrap">
                              {t.commentaryFreeHitTag}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
