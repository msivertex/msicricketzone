import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Crown, SlidersHorizontal, Users, X } from 'lucide-react';
import {
  AppLanguage,
  formatLocalizedNumber,
  Translations,
} from '../i18n/translations';
import { MatchRules, MatchToss, Player, Team } from '../types/cricket';
import { MATCH_OVER_PRESETS } from '../utils/cricketEngine';
import { CaptainBadge, ViceCaptainBadge, WicketKeeperBadge } from './CaptainBadge';
import { CoinTossStage } from './CoinTossStage';
import {
  DraftSquadAssignment,
  SelectPlayersModal,
} from './SelectPlayersModal';

type WizardStep = 'squads' | 'toss' | 'openers';

const PLAYING_SIZES = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

interface NewMatchModalProps {
  teams: [Team, Team];
  playerPool: Player[];
  currentRules: MatchRules;
  language: AppLanguage;
  t: Translations;
  onClose: () => void;
  onCreateMatch: (params: {
    title: string;
    tournamentName?: string;
    oversLimit: number;
    playersPerSide: number;
    teams: [Team, Team];
    toss: MatchToss | null;
    battingTeamId: string;
    bowlingTeamId: string;
    strikerId: string;
    nonStrikerId: string;
    bowlerId: string;
  }) => void;
}

function buildEmptyDraft(fallbackSize: number): DraftSquadAssignment {
  const size = Math.max(6, Math.min(15, fallbackSize));
  return {
    playingIds: [],
    benchIds: [],
    captainId: '',
    viceCaptainId: '',
    wicketKeeperId: '',
    playingSize: size,
  };
}

function formatRoleTags(team: Team, playerId: string): string {
  const tags: string[] = [];
  if (team.captainId === playerId) tags.push('C');
  else if (team.viceCaptainId === playerId) tags.push('VC');
  if (team.wicketKeeperId === playerId) tags.push('WK');
  return tags.length > 0 ? ` (${tags.join(', ')})` : '';
}

export function NewMatchModal({
  teams,
  playerPool,
  currentRules,
  language,
  t,
  onClose,
  onCreateMatch,
}: NewMatchModalProps) {
  const [step, setStep] = useState<WizardStep>('squads');
  const [checklistOpen, setChecklistOpen] = useState(false);

  const [tournament, setTournament] = useState('');
  const [title, setTitle] = useState(`Friendly Match · T${currentRules.oversLimit}`);
  const [oversLimit, setOversLimit] = useState(currentRules.oversLimit);
  const [customOpen, setCustomOpen] = useState(false);
  const [customOversInput, setCustomOversInput] = useState(
    String(currentRules.oversLimit)
  );
  const [customOversError, setCustomOversError] = useState(false);

  const isCustomOversActive = !MATCH_OVER_PRESETS.some(
    (ov) => ov === oversLimit
  );

  const handleApplyCustomOvers = () => {
    const parsed = Number(customOversInput.trim());
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 50 || !Number.isInteger(parsed)) {
      setCustomOversError(true);
      return;
    }
    setCustomOversError(false);
    setOversLimit(parsed);
    setCustomOpen(false);
  };

  const [team1Name, setTeam1Name] = useState(teams[0].name);
  const [team1Short, setTeam1Short] = useState(teams[0].shortName);
  const [team2Name, setTeam2Name] = useState(teams[1].name);
  const [team2Short, setTeam2Short] = useState(teams[1].shortName);

  const [draft1, setDraft1] = useState<DraftSquadAssignment>(() =>
    buildEmptyDraft(currentRules.playersPerSide)
  );
  const [draft2, setDraft2] = useState<DraftSquadAssignment>(() =>
    buildEmptyDraft(currentRules.playersPerSide)
  );

  const [toss, setToss] = useState<MatchToss | null>(null);
  const [battingTeamId, setBattingTeamId] = useState(teams[0].id);

  const poolMap = useMemo(() => {
    const m = new Map<string, Player>();
    for (const p of playerPool) m.set(p.id, p);
    for (const tm of teams) {
      for (const p of tm.players) {
        if (!m.has(p.id)) m.set(p.id, p);
      }
    }
    return m;
  }, [playerPool, teams]);

  const builtTeam1: Team = useMemo(() => {
    const playing = draft1.playingIds
      .map((id) => poolMap.get(id))
      .filter((p): p is Player => Boolean(p));
    const bench = draft1.benchIds
      .map((id) => poolMap.get(id))
      .filter((p): p is Player => Boolean(p));
    return {
      ...teams[0],
      name: team1Name.trim() || teams[0].name,
      shortName: (team1Short.trim() || teams[0].shortName).toUpperCase().slice(0, 6),
      players: [...playing, ...bench],
      playingSize: draft1.playingSize,
      captainId: draft1.captainId || playing[0]?.id,
      viceCaptainId:
        draft1.viceCaptainId &&
        draft1.viceCaptainId !== (draft1.captainId || playing[0]?.id)
          ? draft1.viceCaptainId
          : undefined,
      wicketKeeperId:
        draft1.wicketKeeperId && playing.some((p) => p.id === draft1.wicketKeeperId)
          ? draft1.wicketKeeperId
          : undefined,
      benchPlayerIds: bench.map((p) => p.id),
    };
  }, [teams, draft1, poolMap, team1Name, team1Short]);

  const builtTeam2: Team = useMemo(() => {
    const playing = draft2.playingIds
      .map((id) => poolMap.get(id))
      .filter((p): p is Player => Boolean(p));
    const bench = draft2.benchIds
      .map((id) => poolMap.get(id))
      .filter((p): p is Player => Boolean(p));
    return {
      ...teams[1],
      name: team2Name.trim() || teams[1].name,
      shortName: (team2Short.trim() || teams[1].shortName).toUpperCase().slice(0, 6),
      players: [...playing, ...bench],
      playingSize: draft2.playingSize,
      captainId: draft2.captainId || playing[0]?.id,
      viceCaptainId:
        draft2.viceCaptainId &&
        draft2.viceCaptainId !== (draft2.captainId || playing[0]?.id)
          ? draft2.viceCaptainId
          : undefined,
      wicketKeeperId:
        draft2.wicketKeeperId && playing.some((p) => p.id === draft2.wicketKeeperId)
          ? draft2.wicketKeeperId
          : undefined,
      benchPlayerIds: bench.map((p) => p.id),
    };
  }, [teams, draft2, poolMap, team2Name, team2Short]);

  const builtTeams: [Team, Team] = [builtTeam1, builtTeam2];
  const battingTeam =
    builtTeams.find((tm) => tm.id === battingTeamId) ?? builtTeam1;
  const bowlingTeam =
    builtTeams.find((tm) => tm.id !== battingTeam.id) ?? builtTeam2;

  const batPlayingPlayers = battingTeam.players.filter(
    (p) => !(battingTeam.benchPlayerIds ?? []).includes(p.id)
  );
  const bowlPlayingPlayers = bowlingTeam.players.filter(
    (p) => !(bowlingTeam.benchPlayerIds ?? []).includes(p.id)
  );

  const [strikerId, setStrikerId] = useState(batPlayingPlayers[0]?.id ?? '');
  const [nonStrikerId, setNonStrikerId] = useState(
    batPlayingPlayers[1]?.id ?? ''
  );
  const [bowlerId, setBowlerId] = useState(
    bowlPlayingPlayers.find(
      (p) => p.role === 'Bowler' || p.role === 'All-rounder'
    )?.id ??
      bowlPlayingPlayers[0]?.id ??
      ''
  );

  const syncOpenersForBattingSide = (
    nextBattingTeamId: string,
    t1: Team = builtTeam1,
    t2: Team = builtTeam2
  ) => {
    setBattingTeamId(nextBattingTeamId);
    const nextBat = nextBattingTeamId === t1.id ? t1 : t2;
    const nextBowl = nextBattingTeamId === t1.id ? t2 : t1;
    const nextBatPlaying = nextBat.players.filter(
      (p) => !(nextBat.benchPlayerIds ?? []).includes(p.id)
    );
    const nextBowlPlaying = nextBowl.players.filter(
      (p) => !(nextBowl.benchPlayerIds ?? []).includes(p.id)
    );
    setStrikerId(nextBatPlaying[0]?.id ?? '');
    setNonStrikerId(nextBatPlaying[1]?.id ?? '');
    setBowlerId(
      nextBowlPlaying.find(
        (p) => p.role === 'Bowler' || p.role === 'All-rounder'
      )?.id ??
        nextBowlPlaying[0]?.id ??
        ''
    );
  };

  const handleSizeChange = (side: 'team1' | 'team2', newSize: number) => {
    if (side === 'team1') {
      setDraft1((prev) => {
        if (prev.playingIds.length > newSize) {
          const keep = prev.playingIds.slice(0, newSize);
          const overflow = prev.playingIds.slice(newSize);
          return {
            ...prev,
            playingSize: newSize,
            playingIds: keep,
            benchIds: [...overflow, ...prev.benchIds],
            captainId: keep.includes(prev.captainId)
              ? prev.captainId
              : keep[0] ?? '',
            viceCaptainId:
              keep.includes(prev.viceCaptainId) &&
              prev.viceCaptainId !==
                (keep.includes(prev.captainId) ? prev.captainId : keep[0] ?? '')
                ? prev.viceCaptainId
                : '',
            wicketKeeperId: keep.includes(prev.wicketKeeperId)
              ? prev.wicketKeeperId
              : '',
          };
        }
        return { ...prev, playingSize: newSize };
      });
    } else {
      setDraft2((prev) => {
        if (prev.playingIds.length > newSize) {
          const keep = prev.playingIds.slice(0, newSize);
          const overflow = prev.playingIds.slice(newSize);
          return {
            ...prev,
            playingSize: newSize,
            playingIds: keep,
            benchIds: [...overflow, ...prev.benchIds],
            captainId: keep.includes(prev.captainId)
              ? prev.captainId
              : keep[0] ?? '',
            viceCaptainId:
              keep.includes(prev.viceCaptainId) &&
              prev.viceCaptainId !==
                (keep.includes(prev.captainId) ? prev.captainId : keep[0] ?? '')
                ? prev.viceCaptainId
                : '',
            wicketKeeperId: keep.includes(prev.wicketKeeperId)
              ? prev.wicketKeeperId
              : '',
          };
        }
        return { ...prev, playingSize: newSize };
      });
    }
  };

  const squadsValid =
    draft1.playingIds.length >= 2 && draft2.playingIds.length >= 2;

  const resolvedStriker = batPlayingPlayers.some((p) => p.id === strikerId)
    ? strikerId
    : batPlayingPlayers[0]?.id ?? '';
  const resolvedNonStriker =
    batPlayingPlayers.some((p) => p.id === nonStrikerId) &&
    nonStrikerId !== resolvedStriker
      ? nonStrikerId
      : batPlayingPlayers.find((p) => p.id !== resolvedStriker)?.id ?? '';
  const resolvedBowler = bowlPlayingPlayers.some((p) => p.id === bowlerId)
    ? bowlerId
    : bowlPlayingPlayers.find(
        (p) => p.role === 'Bowler' || p.role === 'All-rounder'
      )?.id ??
      bowlPlayingPlayers[0]?.id ??
      '';

  const canStart =
    squadsValid &&
    Boolean(resolvedStriker) &&
    Boolean(resolvedNonStriker) &&
    Boolean(resolvedBowler) &&
    resolvedStriker !== resolvedNonStriker &&
    oversLimit >= 1;

  const handleTossComplete = (completedToss: MatchToss) => {
    setToss(completedToss);
    const nextBattingTeamId =
      completedToss.decision === 'bat'
        ? completedToss.winnerTeamId
        : completedToss.winnerTeamId === builtTeam1.id
        ? builtTeam2.id
        : builtTeam1.id;
    syncOpenersForBattingSide(nextBattingTeamId);
    setStep('openers');
  };

  const handleFinalStart = () => {
    if (!canStart) return;
    const cleanTourney = tournament.trim().slice(0, 100);
    const cleanMatch = title.trim() || `${oversLimit} ${t.oversUnit}`;
    const playersPerSide = Math.max(
      draft1.playingSize,
      draft2.playingSize,
      batPlayingPlayers.length,
      bowlPlayingPlayers.length
    );
    onCreateMatch({
      title: cleanMatch,
      tournamentName: cleanTourney || undefined,
      oversLimit,
      playersPerSide: Math.max(6, Math.min(15, playersPerSide)),
      teams: [builtTeam1, builtTeam2],
      toss,
      battingTeamId: battingTeam.id,
      bowlingTeamId: bowlingTeam.id,
      strikerId: resolvedStriker,
      nonStrikerId: resolvedNonStriker,
      bowlerId: resolvedBowler,
    });
  };

  const captain1 = poolMap.get(draft1.captainId);
  const captain2 = poolMap.get(draft2.captainId);
  const viceCaptain1 = draft1.viceCaptainId ? poolMap.get(draft1.viceCaptainId) : undefined;
  const viceCaptain2 = draft2.viceCaptainId ? poolMap.get(draft2.viceCaptainId) : undefined;
  const wicketKeeper1 = draft1.wicketKeeperId ? poolMap.get(draft1.wicketKeeperId) : undefined;
  const wicketKeeper2 = draft2.wicketKeeperId ? poolMap.get(draft2.wicketKeeperId) : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.newMatchTitle}
    >
      <div className="w-full sm:max-w-xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#0e1613] border border-white/15 shadow-2xl">
        {/* Sticky Header + Wizard Steps */}
        <div className="sticky top-0 z-10 px-4 sm:px-5 pt-4 pb-3 bg-[#0e1613]/95 backdrop-blur-md border-b border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {t.newMatchTitle}
              </h3>
              <p className="text-xs text-slate-400">{t.newMatchSub}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 cursor-pointer shrink-0"
              aria-label={t.cancel}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'squads' as const, label: t.stepSetup },
                { id: 'toss' as const, label: t.stepToss },
                { id: 'openers' as const, label: t.stepOpeners },
              ]
            ).map((s) => {
              const active = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={s.id !== 'squads' && !squadsValid}
                  onClick={() => setStep(s.id)}
                  className={`min-h-[34px] rounded-lg border text-xs font-bold transition-colors cursor-pointer disabled:opacity-35 ${
                    active
                      ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                      : 'bg-[#15201c] text-slate-300 border-white/10 hover:text-white'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {/* STEP 1: Match Details, Team Sizes (6-15) & Dynamic Squad Checklist */}
          {step === 'squads' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 bn-text">
                    {t.tournamentNameLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={tournament}
                    onChange={(e) => setTournament(e.target.value)}
                    placeholder={t.tournamentNamePlaceholder}
                    className="w-full min-h-[42px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {t.matchNameLabel}
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300 bn-text">
                    {t.oversCountLabel}
                  </label>
                  <span className="text-xs font-bold text-emerald-400 bn-text">
                    {t.currentLabel}: {formatLocalizedNumber(oversLimit, language)}{' '}
                    {t.oversUnit}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {MATCH_OVER_PRESETS.map((ov) => (
                    <button
                      key={ov}
                      type="button"
                      onClick={() => {
                        setOversLimit(ov);
                        setCustomOversInput(String(ov));
                        setCustomOversError(false);
                        setCustomOpen(false);
                      }}
                      className={`min-h-[42px] px-1.5 rounded-lg border text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer bn-text transition-colors ${
                        oversLimit === ov && !customOpen
                          ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                          : 'bg-[#15201c] hover:bg-[#1c2b25] text-slate-200 border-white/10'
                      }`}
                    >
                      {formatLocalizedNumber(ov, language)} {t.oversUnit}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-expanded={customOpen}
                    onClick={() => {
                      setCustomOversInput(String(oversLimit));
                      setCustomOversError(false);
                      setCustomOpen((prev) => !prev);
                    }}
                    className={`min-h-[42px] px-1.5 rounded-lg border text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer bn-text transition-colors flex items-center justify-center gap-1 ${
                      customOpen || isCustomOversActive
                        ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                        : 'bg-[#15201c] hover:bg-[#1c2b25] text-emerald-300 border-emerald-500/35'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {isCustomOversActive && !customOpen
                        ? `${formatLocalizedNumber(oversLimit, language)} ${t.oversUnit}`
                        : t.customOversLabel}
                    </span>
                  </button>
                </div>

                {customOpen && (
                  <div className="mt-2 p-2.5 rounded-xl bg-[#121c18] border border-emerald-500/35 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="new-match-custom-overs-input"
                        className="text-[11px] font-semibold text-emerald-300 bn-text"
                      >
                        {t.customOversInputLabel}
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomOpen(false);
                          setCustomOversError(false);
                        }}
                        aria-label={t.closeLabel}
                        className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        id="new-match-custom-overs-input"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={50}
                        step={1}
                        autoFocus
                        value={customOversInput}
                        onChange={(e) => {
                          setCustomOversInput(e.target.value);
                          if (customOversError) setCustomOversError(false);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleApplyCustomOvers();
                          }
                        }}
                        className="flex-1 min-w-0 min-h-[40px] rounded-lg bg-[#0c1411] border border-white/15 px-3 font-mono-num text-sm font-bold text-white focus:outline-none focus:border-emerald-400"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCustomOvers}
                        className="min-h-[40px] px-3.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold whitespace-nowrap cursor-pointer bn-text"
                      >
                        {t.applyLabel}
                      </button>
                    </div>
                    {customOversError && (
                      <p className="text-[11px] text-rose-400 font-medium bn-text">
                        {t.invalidOversWarn}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Team 1 & Team 2 Cards with Editable Names + Playing Size (6-15) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(
                  [
                    {
                      key: 'team1' as const,
                      label: t.team1Label,
                      name: team1Name,
                      short: team1Short,
                      setName: setTeam1Name,
                      setShort: setTeam1Short,
                      draft: draft1,
                      captain: captain1,
                      viceCaptain: viceCaptain1,
                      wicketKeeper: wicketKeeper1,
                      borderClass: 'border-emerald-500/35',
                      textClass: 'text-emerald-300',
                    },
                    {
                      key: 'team2' as const,
                      label: t.team2Label,
                      name: team2Name,
                      short: team2Short,
                      setName: setTeam2Name,
                      setShort: setTeam2Short,
                      draft: draft2,
                      captain: captain2,
                      viceCaptain: viceCaptain2,
                      wicketKeeper: wicketKeeper2,
                      borderClass: 'border-amber-500/35',
                      textClass: 'text-amber-300',
                    },
                  ]
                ).map((tm) => (
                  <div
                    key={tm.key}
                    className={`rounded-xl bg-[#121c18] border ${tm.borderClass} p-3 space-y-2.5`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[11px] font-bold ${tm.textClass}`}>
                        {tm.label}
                      </span>
                      <span className="text-[11px] text-slate-300 bn-text">
                        {formatLocalizedNumber(tm.draft.playingIds.length, language)}/
                        {formatLocalizedNumber(tm.draft.playingSize, language)}{' '}
                        {t.playingCountSuffix}
                        {tm.draft.benchIds.length > 0
                          ? ` · +${formatLocalizedNumber(tm.draft.benchIds.length, language)}`
                          : ''}
                      </span>
                    </div>

                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={tm.name}
                        onChange={(e) => tm.setName(e.target.value)}
                        aria-label={`${tm.label} name`}
                        className="flex-1 min-w-0 min-h-[38px] rounded-lg bg-[#0c1411] border border-white/10 px-2.5 text-xs font-semibold text-white focus:outline-none focus:border-emerald-400"
                      />
                      <input
                        type="text"
                        maxLength={6}
                        value={tm.short}
                        onChange={(e) => tm.setShort(e.target.value.toUpperCase())}
                        aria-label={`${tm.label} code`}
                        className="w-16 min-h-[38px] rounded-lg bg-[#0c1411] border border-white/10 px-1.5 text-center font-mono-num text-xs font-bold uppercase text-white focus:outline-none focus:border-emerald-400"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[11px] text-slate-400 shrink-0 bn-text">
                        {t.playersPerSideLabel}
                      </label>
                      <select
                        value={tm.draft.playingSize}
                        onChange={(e) =>
                          handleSizeChange(tm.key, Number(e.target.value))
                        }
                        className="min-h-[34px] rounded-lg bg-[#0c1411] border border-white/15 px-2 text-xs font-bold text-white bn-text"
                      >
                        {PLAYING_SIZES.map((n) => (
                          <option key={n} value={n}>
                            {formatLocalizedNumber(n, language)} {t.playersUnit}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1 pt-1 border-t border-white/5">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-300 min-w-0">
                        <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span className="text-slate-400 shrink-0">{t.captainLabel}:</span>
                        {tm.captain ? (
                          <span className="font-semibold text-white flex items-center gap-1 min-w-0">
                            <span className="truncate">{tm.captain.name}</span>
                            <CaptainBadge />
                          </span>
                        ) : (
                          <span className="text-slate-500">{t.notSelected}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-300 min-w-0">
                        <span className="text-slate-400 shrink-0">{t.viceCaptainLabel}:</span>
                        {tm.viceCaptain ? (
                          <span className="font-semibold text-white flex items-center gap-1 min-w-0">
                            <span className="truncate">{tm.viceCaptain.name}</span>
                            <ViceCaptainBadge />
                          </span>
                        ) : (
                          <span className="text-slate-500">{t.notSelected}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-300 min-w-0">
                        <span className="text-slate-400 shrink-0">{t.wicketKeeperLabel}:</span>
                        {tm.wicketKeeper ? (
                          <span className="font-semibold text-white flex items-center gap-1 min-w-0">
                            <span className="truncate">{tm.wicketKeeper.name}</span>
                            <WicketKeeperBadge />
                          </span>
                        ) : (
                          <span className="text-slate-500">{t.notSelected}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Select Players Checklist Button */}
              <button
                type="button"
                onClick={() => setChecklistOpen(true)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-white/5 hover:bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>
                  {t.selectPlayersBtn} ({poolMap.size})
                </span>
              </button>

              {!squadsValid && (
                <p className="text-xs text-rose-400 text-center">
                  {t.notEnoughPlayersWarn}
                </p>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 min-h-[48px] rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-slate-200 cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="button"
                  disabled={!squadsValid}
                  onClick={() => setStep('toss')}
                  className="flex-[2] min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-sm font-bold text-slate-950 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{t.stepToss}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}

          {/* STEP 2: Interactive Animated Coin Toss */}
          {step === 'toss' && (
            <>
              <CoinTossStage
                team1={{
                  id: builtTeam1.id,
                  name: builtTeam1.name,
                  shortName: builtTeam1.shortName,
                }}
                team2={{
                  id: builtTeam2.id,
                  name: builtTeam2.name,
                  shortName: builtTeam2.shortName,
                }}
                initialToss={toss}
                t={t}
                onComplete={handleTossComplete}
                onSkip={() => {
                  setToss(null);
                  setStep('openers');
                }}
              />
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setStep('squads')}
                  className="min-h-[42px] px-4 rounded-xl border border-white/15 bg-white/5 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t.backLabel}</span>
                </button>
              </div>
            </>
          )}

          {/* STEP 3: Openers & Final Start */}
          {step === 'openers' && (
            <>
              {toss && (
                <div className="rounded-xl bg-amber-500/15 border border-amber-400/35 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 font-semibold text-center">
                  {
                    (toss.winnerTeamId === builtTeam1.id
                      ? builtTeam1
                      : builtTeam2
                    ).name
                  }{' '}
                  {toss.decision === 'bat' ? t.tossWonBat : t.tossWonBowl}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t.battingFirstLabel}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {builtTeams.map((tm) => {
                    const active = tm.id === battingTeam.id;
                    const cap = poolMap.get(tm.captainId ?? '');
                    const vc = tm.viceCaptainId ? poolMap.get(tm.viceCaptainId) : undefined;
                    return (
                      <button
                        key={tm.id}
                        type="button"
                        onClick={() => syncOpenersForBattingSide(tm.id)}
                        className={`min-h-[54px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer min-w-0 ${
                          active
                            ? 'bg-emerald-500/20 border-emerald-400 text-white font-bold'
                            : 'bg-[#15201c] border-white/10 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 text-[11px] font-mono-num opacity-80">
                          <span>{tm.shortName}</span>
                          <span>
                            {tm.players.length - (tm.benchPlayerIds?.length ?? 0)}{' '}
                            {t.playersUnit}
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm truncate">{tm.name}</div>
                        {(cap || vc || tm.wicketKeeperId) && (
                          <div className="text-[10px] truncate mt-0.5 flex flex-wrap gap-x-2">
                            {cap && <span className="text-amber-300">C: {cap.name}</span>}
                            {vc && <span className="text-sky-300">VC: {vc.name}</span>}
                            {tm.wicketKeeperId && poolMap.get(tm.wicketKeeperId) && (
                              <span className="text-teal-300">
                                WK: {poolMap.get(tm.wicketKeeperId)!.name}
                              </span>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-emerald-300 mb-1.5">
                    {t.opener1Label} ({battingTeam.shortName})
                  </label>
                  <select
                    value={resolvedStriker}
                    onChange={(e) => setStrikerId(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm text-white"
                  >
                    {batPlayingPlayers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                        {formatRoleTags(battingTeam, p.id)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {t.opener2Label} ({battingTeam.shortName})
                  </label>
                  <select
                    value={resolvedNonStriker}
                    onChange={(e) => setNonStrikerId(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm text-white"
                  >
                    {batPlayingPlayers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                        {formatRoleTags(battingTeam, p.id)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-300 mb-1.5">
                  {t.openingBowlerLabel} ({bowlingTeam.shortName})
                </label>
                <select
                  value={resolvedBowler}
                  onChange={(e) => setBowlerId(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl bg-[#15201c] border border-white/15 px-3 text-sm text-white"
                >
                  {bowlPlayingPlayers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                      {formatRoleTags(bowlingTeam, p.id)} ({p.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('toss')}
                  className="flex-1 min-h-[48px] rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t.backLabel}</span>
                </button>
                <button
                  type="button"
                  disabled={!canStart}
                  onClick={handleFinalStart}
                  className="flex-[2] min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-sm font-bold text-slate-950 cursor-pointer"
                >
                  {t.startMatch}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {checklistOpen && (
        <SelectPlayersModal
          playerPool={Array.from(poolMap.values())}
          team1Name={team1Name}
          team1Short={team1Short || teams[0].shortName}
          team2Name={team2Name}
          team2Short={team2Short || teams[1].shortName}
          team1={draft1}
          team2={draft2}
          language={language}
          t={t}
          onChange={(next1, next2) => {
            setDraft1(next1);
            setDraft2(next2);
          }}
          onClose={() => setChecklistOpen(false)}
        />
      )}
    </div>
  );
}
