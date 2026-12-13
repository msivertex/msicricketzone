import { useState } from 'react';
import {
  Calendar,
  ClipboardList,
  FileDown,
  Loader2,
  Play,
  Trash2,
  Trophy,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import { MatchState } from '../types/cricket';
import { formatOvers, getTeamById } from '../utils/cricketEngine';
import { exportMatchScorecardPdf } from '../utils/pdfExporter';

interface MatchHistoryTabProps {
  activeMatchId: string;
  matches: MatchState[];
  t: Translations;
  onResumeMatch: (matchId: string) => void;
  onViewScorecard: (matchId: string) => void;
  onDeleteMatch: (matchId: string) => void;
}

export function MatchHistoryTab({
  activeMatchId,
  matches,
  t,
  onResumeMatch,
  onViewScorecard,
  onDeleteMatch,
}: MatchHistoryTabProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [exportingMatchId, setExportingMatchId] = useState<string | null>(null);

  const handleDownloadPdf = async (m: MatchState) => {
    setExportingMatchId(m.id);
    try {
      await exportMatchScorecardPdf(m, t);
    } finally {
      setExportingMatchId(null);
    }
  };

  const sortedMatches = [...matches].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-white">
          {t.historyTitle}
        </h2>
        <p className="text-xs sm:text-sm text-slate-400">{t.historySub}</p>
      </div>

      {sortedMatches.length === 0 ? (
        <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-8 text-center space-y-2">
          <Trophy className="w-8 h-8 text-emerald-400 mx-auto opacity-80" />
          <h3 className="text-base font-bold text-white">{t.noHistoryTitle}</h3>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            {t.noHistorySub}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {sortedMatches.map((m) => {
            const inn1 = m.innings[0];
            const inn2 = m.innings[1];
            const team1 = inn1 ? getTeamById(m.teams, inn1.battingTeamId) : m.teams[0];
            const team2 = inn1 ? getTeamById(m.teams, inn1.bowlingTeamId) : m.teams[1];
            const isActive = m.id === activeMatchId;
            const isConfirming = confirmDeleteId === m.id;
            const dateStr = new Date(m.createdAt).toLocaleDateString(undefined, {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });

            return (
              <div
                key={m.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3.5 transition-colors ${
                  isActive
                    ? 'bg-emerald-500/[0.06] border-emerald-500/40'
                    : 'bg-[#0e1613] border-white/10'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {dateStr}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {m.rules.oversLimit} {t.oversUnit}
                        </span>
                        {isActive && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold text-emerald-400">
                              {t.activeBadge}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
                        {m.title}
                      </h3>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded border text-[10px] font-bold shrink-0 ${
                        m.status === 'live'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                          : m.status === 'innings_break'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                          : 'bg-slate-700/40 text-slate-200 border-slate-600/50'
                      }`}
                    >
                      {m.status === 'live'
                        ? t.statusLive
                        : m.status === 'innings_break'
                        ? t.statusBreak
                        : t.statusCompleted}
                    </span>
                  </div>

                  {/* Team Scores */}
                  <div className="rounded-xl bg-[#131d19] border border-white/5 p-3 space-y-1.5 text-xs sm:text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white truncate">
                        {team1.name}
                      </span>
                      <span className="font-mono-num font-bold text-emerald-300 shrink-0 tabular-nums">
                        {inn1 ? `${inn1.runs}/${inn1.wickets} (${formatOvers(inn1.legalBalls)})` : '--'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-200 truncate">
                        {team2.name}
                      </span>
                      <span className="font-mono-num font-bold text-amber-300 shrink-0 tabular-nums">
                        {inn2 ? `${inn2.runs}/${inn2.wickets} (${formatOvers(inn2.legalBalls)})` : '--'}
                      </span>
                    </div>
                  </div>

                  {m.resultText && (
                    <p className="text-xs font-semibold text-emerald-300 truncate">
                      {m.resultText}
                    </p>
                  )}
                </div>

                {/* Confirmation Prompt or Actions */}
                {isConfirming ? (
                  <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 p-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="text-rose-200 font-medium">
                      {t.confirmDeleteMatch}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 rounded-lg bg-white/10 text-slate-200 cursor-pointer"
                      >
                        {t.no}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteMatch(m.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                      >
                        {t.yesDelete}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {m.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => onResumeMatch(m.id)}
                        className="flex-1 min-h-[42px] px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{t.resumeMatch}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onViewScorecard(m.id)}
                      className="flex-1 min-h-[42px] px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ClipboardList className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{t.openScorecard}</span>
                    </button>

                    <button
                      type="button"
                      disabled={exportingMatchId === m.id}
                      onClick={() => handleDownloadPdf(m)}
                      className="min-h-[42px] px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      aria-label={t.downloadPdf}
                    >
                      {exportingMatchId === m.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <FileDown className="w-3.5 h-3.5" />
                      )}
                      <span>PDF</span>
                    </button>

                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(m.id)}
                        className="min-h-[42px] min-w-[42px] rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors cursor-pointer"
                        aria-label={t.deleteMatch}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
