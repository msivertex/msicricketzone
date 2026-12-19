import {
  ArrowRight,
  History,
  Play,
  Settings,
  Shield,
  Users,
} from 'lucide-react';
import { AppLanguage, formatLocalizedNumber, Translations } from '../i18n/translations';
import { MatchState, Team } from '../types/cricket';
import { formatMatchResultDisplay, formatOvers, getTeamById } from '../utils/cricketEngine';

interface StartMatchHomeProps {
  teams: [Team, Team];
  recentMatches: MatchState[];
  isSignedIn: boolean;
  language: AppLanguage;
  t: Translations;
  onStartMatch: () => void;
  onOpenSquads: () => void;
  onOpenSetup: () => void;
  onOpenHistory: () => void;
  onResumeMatch: (matchId: string) => void;
  onViewScorecard: (matchId: string) => void;
}

export function StartMatchHome({
  teams,
  recentMatches,
  isSignedIn,
  language,
  t,
  onStartMatch,
  onOpenSquads,
  onOpenSetup,
  onOpenHistory,
  onResumeMatch,
  onViewScorecard,
}: StartMatchHomeProps) {
  const isBn = language === 'bn';
  const [teamA, teamB] = teams;

  const heading = isBn ? 'ম্যাচ শুরু করতে প্রস্তুত' : 'Ready to Score';
  const subheading = isBn
    ? 'ম্যাচ শুরু করতে দল, ওভার ও ওপেনার নির্ধারণ করুন। স্কোয়াড পুল আগে থেকেই প্রস্তুত আছে।'
    : 'Choose your teams, overs, and openers to begin. Your default squads are ready as a pool.';
  const poolTitle = isBn ? 'প্রস্তুত স্কোয়াড পুল' : 'Ready Squad Pool';
  const playersWord = isBn ? 'জন খেলোয়াড়' : 'players';
  const recentTitle = isBn ? 'সাম্প্রতিক ম্যাচ' : 'Recent Matches';
  const resumeLabel = isBn ? 'চালু করুন' : 'Resume';
  const viewScorecardLabel = isBn ? 'স্কোরকার্ড' : 'Scorecard';
  const guestNote = isBn
    ? 'গেস্ট মোড — শুধু এই ডিভাইসে থাকে (০/০ থেকে শুরু)। ক্লাউড সেভ ও লাইভ লিংক শেয়ারের জন্য Google দিয়ে সাইন ইন করুন।'
    : 'Guest mode — local only (starts fresh). Sign in with Google for cloud save & live link sharing.';
  const viewAllLabel = isBn ? 'সব দেখুন' : 'View all';

  return (
    <div className="max-w-2xl mx-auto py-4 sm:py-10 px-1 space-y-5">
      {/* Main Start Match Card */}
      <section className="rounded-3xl bg-[#0e1613] border border-emerald-500/25 p-6 sm:p-8 shadow-2xl shadow-black/50 text-center space-y-6">
        <div className="space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center mx-auto">
            <Play className="w-6 h-6 text-emerald-400 fill-emerald-400/25 ml-0.5" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {heading}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
            {subheading}
          </p>
        </div>

        <button
          type="button"
          onClick={onStartMatch}
          className="w-full sm:w-auto sm:min-w-[240px] min-h-[52px] px-7 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-bold text-base inline-flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
        >
          <Play className="w-5 h-5 fill-slate-950" />
          <span>{t.startMatch}</span>
        </button>

        {/* Ready Squad Pool Summary (pool only — no running match) */}
        <div className="pt-2 border-t border-white/10 space-y-3 text-left">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {poolTitle}
            </span>
            <button
              type="button"
              onClick={onOpenSquads}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{t.navSquads}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[teamA, teamB].map((tm) => {
              const isAmber = tm.accent === 'amber';
              return (
                <button
                  key={tm.id}
                  type="button"
                  onClick={onOpenSquads}
                  className="rounded-2xl bg-[#131e1a] hover:bg-[#182620] border border-white/10 px-4 py-3 flex items-center gap-3 text-left transition-colors cursor-pointer"
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono-num text-xs font-bold shrink-0 border ${
                      isAmber
                        ? 'bg-amber-500/15 border-amber-400/35 text-amber-300'
                        : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                    }`}
                  >
                    {tm.shortName}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-white truncate">
                      {tm.name}
                    </div>
                    <div className="text-xs text-slate-400 font-mono-num">
                      {formatLocalizedNumber(tm.players.length, language)} {playersWord}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Menu Navigation */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenSquads}
            className="min-h-[44px] px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-200 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Users className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{t.navSquads}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSetup}
            className="min-h-[44px] px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-200 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{t.navSetup}</span>
          </button>
        </div>

        {!isSignedIn && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5 text-[11px] sm:text-xs text-amber-200/95 flex items-start gap-2 text-left leading-relaxed">
            <Shield className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>{guestNote}</span>
          </div>
        )}
      </section>

      {/* Signed-in user's own past/saved matches (never auto-opened) */}
      {isSignedIn && recentMatches.length > 0 && (
        <section className="rounded-2xl bg-[#0e1613] border border-white/10 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
              <History className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{recentTitle}</span>
            </div>
            <button
              type="button"
              onClick={onOpenHistory}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer"
            >
              {viewAllLabel}
            </button>
          </div>
          <div className="space-y-2">
            {recentMatches.slice(0, 3).map((m) => {
              const inn = m.innings[m.currentInningsIndex] ?? m.innings[0];
              const bt = inn ? getTeamById(m.teams, inn.battingTeamId) : m.teams[0];
              const result = m.status === 'completed' ? formatMatchResultDisplay(m, language) : null;
              return (
                <div
                  key={m.id}
                  className="rounded-xl bg-[#131e1a] border border-white/10 px-3.5 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    {m.tournamentName?.trim() && (
                      <div className="text-[10px] font-semibold text-amber-300 truncate">
                        {m.tournamentName.trim()}
                      </div>
                    )}
                    <div className="text-xs sm:text-sm font-bold text-white truncate">
                      {m.title}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono-num truncate">
                      {result
                        ? result
                        : inn
                        ? `${bt.shortName} ${inn.runs}/${inn.wickets} (${formatOvers(inn.legalBalls)}/${m.rules.oversLimit})`
                        : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {m.status === 'completed' ? (
                      <button
                        type="button"
                        onClick={() => onViewScorecard(m.id)}
                        className="min-h-[34px] px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 cursor-pointer"
                      >
                        {viewScorecardLabel}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onResumeMatch(m.id)}
                        className="min-h-[34px] px-3 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-xs font-semibold text-emerald-300 cursor-pointer"
                      >
                        {resumeLabel}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
