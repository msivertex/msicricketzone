import {
  BatterInningsStat,
  BowlerInningsStat,
  DeliveryEvent,
  DismissalType,
  InningsState,
  MatchRules,
  MatchSnapshot,
  MatchState,
  Player,
  ScoringInput,
  Team,
} from '../types/cricket';

export const MATCH_OVER_PRESETS = [6, 8, 10, 12, 14, 16, 20] as const;

export function formatOvers(legalBalls: number): string {
  const completed = Math.floor(legalBalls / 6);
  const rem = legalBalls % 6;
  return `${completed}.${rem}`;
}

export function calculateRunRate(runs: number, legalBalls: number): string {
  if (legalBalls === 0) return '0.00';
  return ((runs * 6) / legalBalls).toFixed(2);
}

export function calculateStrikeRate(runs: number, balls: number): string {
  if (balls === 0) return '0.0';
  return ((runs / balls) * 100).toFixed(1);
}

export function calculateEconomy(runsConceded: number, ballsBowled: number): string {
  if (ballsBowled === 0) return '0.00';
  return ((runsConceded * 6) / ballsBowled).toFixed(2);
}

export function getTeamById(teams: [Team, Team], id: string): Team {
  return teams[0].id === id ? teams[0] : teams[1];
}

export function getPlayerById(teams: [Team, Team], id: string | null): Player | undefined {
  if (!id) return undefined;
  return (
    teams[0].players.find((p) => p.id === id) ||
    teams[1].players.find((p) => p.id === id)
  );
}

export function getActivePlayingPlayers(team: Team, fallbackLimit: number): Player[] {
  const benchSet = new Set(team.benchPlayerIds ?? []);
  const limit = Math.max(2, Math.min(15, team.playingSize ?? fallbackLimit));
  return team.players.filter((p) => !benchSet.has(p.id)).slice(0, limit);
}

export function getBenchPlayers(team: Team): Player[] {
  const benchSet = new Set(team.benchPlayerIds ?? []);
  return team.players.filter((p) => benchSet.has(p.id));
}

export function isPlayerCaptain(team: Team, playerId: string | null | undefined): boolean {
  if (!playerId) return false;
  return team.captainId === playerId;
}

export function sortPlayersByPoolOrder(players: Player[]): Player[] {
  const getOrder = (p: Player): number => {
    const match = /^pool_(\d+)$/.exec(p.id);
    return match ? Number(match[1]) : 10_000 + (p.jerseyNumber || 0);
  };
  return [...players].sort((a, b) => getOrder(a) - getOrder(b));
}

export function collectPlayerPool(
  activeMatch: MatchState,
  allMatches: MatchState[]
): Player[] {
  const pool = new Map<string, Player>();
  const ordered = [
    activeMatch,
    ...allMatches.filter((m) => m.id !== activeMatch.id).sort((a, b) => b.createdAt - a.createdAt),
  ];
  for (const m of ordered) {
    for (const tm of m.teams) {
      for (const p of tm.players) {
        const existing = pool.get(p.id);
        if (!existing) {
          pool.set(p.id, { ...p });
        } else if (!existing.photoUrl && p.photoUrl) {
          pool.set(p.id, { ...existing, photoUrl: p.photoUrl });
        }
      }
    }
  }
  return sortPlayersByPoolOrder(Array.from(pool.values()));
}

export function formatTossSummary(match: MatchState): string | null {
  const toss = match.toss;
  if (!toss) return null;
  const winner = getTeamById(match.teams, toss.winnerTeamId);
  return `${winner.name} won the toss and elected to ${toss.decision}`;
}

export function createInitialInnings(params: {
  inningsNumber: 1 | 2;
  battingTeamId: string;
  bowlingTeamId: string;
  strikerId: string;
  nonStrikerId: string;
  bowlerId: string;
}): InningsState {
  const { inningsNumber, battingTeamId, bowlingTeamId, strikerId, nonStrikerId, bowlerId } =
    params;

  return {
    inningsNumber,
    battingTeamId,
    bowlingTeamId,
    runs: 0,
    wickets: 0,
    legalBalls: 0,
    extras: { wide: 0, noball: 0, bye: 0, legbye: 0 },
    strikerId,
    nonStrikerId,
    currentBowlerId: bowlerId,
    lastOverBowlerId: null,
    battingOrder: [strikerId, nonStrikerId],
    batterStats: {
      [strikerId]: createEmptyBatterStat(strikerId),
      [nonStrikerId]: createEmptyBatterStat(nonStrikerId),
    },
    bowlerOrder: [bowlerId],
    bowlerStats: {
      [bowlerId]: createEmptyBowlerStat(bowlerId),
    },
    fallOfWickets: [],
    deliveries: [],
    currentOverDeliveries: [],
    completedOvers: [],
    needsNextBowler: false,
    isCompleted: false,
  };
}

function createEmptyBatterStat(playerId: string): BatterInningsStat {
  return {
    playerId,
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    isOut: false,
    dismissalText: 'not out',
  };
}

function createEmptyBowlerStat(playerId: string): BowlerInningsStat {
  return {
    playerId,
    ballsBowled: 0,
    maidens: 0,
    runsConceded: 0,
    wickets: 0,
    wides: 0,
    noBalls: 0,
  };
}

function formatDismissalText(
  type: DismissalType,
  bowlerName: string,
  fielderName?: string
): string {
  const shortBowler = shortName(bowlerName);
  const shortFielder = fielderName ? shortName(fielderName) : '';
  switch (type) {
    case 'Bowled':
      return `b ${shortBowler}`;
    case 'LBW':
      return `lbw b ${shortBowler}`;
    case 'Caught':
      return shortFielder
        ? shortFielder === shortBowler
          ? `c & b ${shortBowler}`
          : `c ${shortFielder} b ${shortBowler}`
        : `c ? b ${shortBowler}`;
    case 'Stumped':
      return shortFielder
        ? `st ${shortFielder} b ${shortBowler}`
        : `st b ${shortBowler}`;
    case 'Run Out':
      return shortFielder ? `run out (${shortFielder})` : 'run out';
    case 'Hit Wicket':
      return `hit wicket b ${shortBowler}`;
    default:
      return 'out';
  }
}

function shortName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return fullName;
  return parts[parts.length - 1];
}

export function cloneMatchSnapshot(match: MatchState): MatchSnapshot {
  return JSON.parse(
    JSON.stringify({
      status: match.status,
      currentInningsIndex: match.currentInningsIndex,
      innings: match.innings,
      target: match.target,
      resultText: match.resultText,
    })
  );
}

export function applyDelivery(match: MatchState, input: ScoringInput): MatchState {
  if (match.status !== 'live') return match;
  const activeInnings = match.innings[match.currentInningsIndex];
  if (!activeInnings || activeInnings.isCompleted || activeInnings.needsNextBowler) {
    return match;
  }

  const strikerId = activeInnings.strikerId;
  const nonStrikerId = activeInnings.nonStrikerId;
  const bowlerId = activeInnings.currentBowlerId;
  if (!strikerId || !nonStrikerId || !bowlerId) return match;

  const cloned: MatchState = JSON.parse(JSON.stringify(match));
  const inn = cloned.innings[cloned.currentInningsIndex]!;
  const rules: MatchRules = cloned.rules;
  const battingTeamForMax = getTeamById(cloned.teams, inn.battingTeamId);
  const maxWickets = Math.max(
    1,
    getActivePlayingPlayers(battingTeamForMax, rules.playersPerSide).length - 1
  );

  const extraType = input.extraType ?? null;
  const runsOffBat = input.runsOffBat ?? 0;
  const extraAdd = input.extraAdditionalRuns ?? 0;

  let isLegal = true;
  let extraRuns = 0;
  let bowlerChargedRuns = runsOffBat;
  let label = `${runsOffBat}`;

  if (extraType === 'wide') {
    isLegal = false;
    const baseWide = rules.wideExtraRun ? 1 : 0;
    extraRuns = baseWide + extraAdd;
    bowlerChargedRuns = extraRuns;
    label = extraAdd > 0 ? `WD+${extraAdd}` : 'WD';
  } else if (extraType === 'noball') {
    isLegal = false;
    const baseNb = rules.noBallExtraRun ? 1 : 0;
    extraRuns = baseNb;
    // Note: runsOffBat may be > 0 on a no ball; extraAdd could be byes on NB if ever used, keep simple: runsOffBat goes to batter
    bowlerChargedRuns = baseNb + runsOffBat;
    label = runsOffBat > 0 ? `NB+${runsOffBat}` : 'NB';
  } else if (extraType === 'bye') {
    isLegal = true;
    extraRuns = extraAdd;
    bowlerChargedRuns = 0;
    label = `B${extraAdd}`;
  } else if (extraType === 'legbye') {
    isLegal = true;
    extraRuns = extraAdd;
    bowlerChargedRuns = 0;
    label = `LB${extraAdd}`;
  }

  const totalRuns = runsOffBat + extraRuns;
  if (input.isWicket) {
    if (extraType === 'wide') {
      label = extraAdd > 0 ? `WD+${extraAdd}+W` : 'WD+W';
    } else if (extraType === 'noball') {
      label = runsOffBat > 0 ? `NB+${runsOffBat}+W` : 'NB+W';
    } else if (totalRuns > 0) {
      label = `W+${totalRuns}`;
    } else {
      label = 'W';
    }
  }

  // Ensure batter & bowler stats entries exist
  if (!inn.batterStats[strikerId]) {
    inn.batterStats[strikerId] = createEmptyBatterStat(strikerId);
    inn.battingOrder.push(strikerId);
  }
  if (!inn.batterStats[nonStrikerId]) {
    inn.batterStats[nonStrikerId] = createEmptyBatterStat(nonStrikerId);
    inn.battingOrder.push(nonStrikerId);
  }
  if (!inn.bowlerStats[bowlerId]) {
    inn.bowlerStats[bowlerId] = createEmptyBowlerStat(bowlerId);
    inn.bowlerOrder.push(bowlerId);
  }

  const strikerStat = inn.batterStats[strikerId];
  const bowlerStat = inn.bowlerStats[bowlerId];

  // Update team totals & extras
  inn.runs += totalRuns;
  if (extraType === 'wide') inn.extras.wide += extraRuns;
  if (extraType === 'noball') inn.extras.noball += extraRuns;
  if (extraType === 'bye') inn.extras.bye += extraRuns;
  if (extraType === 'legbye') inn.extras.legbye += extraRuns;

  // Update batter stats
  if (extraType !== 'wide') {
    strikerStat.balls += 1;
  }
  if (runsOffBat > 0) {
    strikerStat.runs += runsOffBat;
    if (runsOffBat === 4) strikerStat.fours += 1;
    if (runsOffBat === 6) strikerStat.sixes += 1;
  }

  // Update bowler stats
  if (isLegal) {
    inn.legalBalls += 1;
    bowlerStat.ballsBowled += 1;
  }
  if (extraType === 'wide') bowlerStat.wides += 1;
  if (extraType === 'noball') bowlerStat.noBalls += 1;
  bowlerStat.runsConceded += bowlerChargedRuns;

  // Record delivery event
  const currentOverNumber = Math.floor((inn.legalBalls - (isLegal ? 1 : 0)) / 6) + 1;
  const ballInOver = isLegal ? ((inn.legalBalls - 1) % 6) + 1 : (inn.legalBalls % 6);

  const bowlerPlayer = getPlayerById(cloned.teams, bowlerId);
  const fielderPlayer = input.fielderId ? getPlayerById(cloned.teams, input.fielderId) : undefined;
  let dismissedPlayerId: string | undefined;

  if (input.isWicket && input.dismissalType) {
    dismissedPlayerId = input.dismissedSide === 'nonStriker' ? nonStrikerId : strikerId;
    const dismissedPlayer = getPlayerById(cloned.teams, dismissedPlayerId);
    const dismissalText = formatDismissalText(
      input.dismissalType,
      bowlerPlayer?.name ?? 'Bowler',
      fielderPlayer?.name
    );

    inn.wickets += 1;
    inn.batterStats[dismissedPlayerId].isOut = true;
    inn.batterStats[dismissedPlayerId].dismissalText = dismissalText;

    if (input.dismissalType !== 'Run Out') {
      bowlerStat.wickets += 1;
    }

    inn.fallOfWickets.push({
      wicketNumber: inn.wickets,
      score: inn.runs,
      oversText: formatOvers(inn.legalBalls),
      playerId: dismissedPlayerId,
      playerName: dismissedPlayer?.name ?? 'Batter',
      dismissalText,
    });
  }

  const event: DeliveryEvent = {
    id: `del_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    overNumber: currentOverNumber,
    ballInOver,
    strikerId,
    nonStrikerId,
    bowlerId,
    runsOffBat,
    extraType,
    extraRuns,
    bowlerChargedRuns,
    totalRuns,
    isLegal,
    isWicket: Boolean(input.isWicket),
    ...(input.dismissalType ? { dismissalType: input.dismissalType } : {}),
    ...(dismissedPlayerId ? { dismissedPlayerId } : {}),
    ...(input.fielderId ? { fielderId: input.fielderId } : {}),
    label,
  };

  inn.deliveries.push(event);
  inn.currentOverDeliveries.push(event);

  // Handle incoming batter if wicket fell and not all out
  if (input.isWicket && dismissedPlayerId) {
    if (inn.wickets >= maxWickets) {
      if (dismissedPlayerId === inn.strikerId) inn.strikerId = null;
      else inn.nonStrikerId = null;
    } else if (input.nextBatterId) {
      if (!inn.batterStats[input.nextBatterId]) {
        inn.batterStats[input.nextBatterId] = createEmptyBatterStat(input.nextBatterId);
        inn.battingOrder.push(input.nextBatterId);
      }
      if (dismissedPlayerId === inn.strikerId) {
        inn.strikerId = input.nextBatterId;
      } else {
        inn.nonStrikerId = input.nextBatterId;
      }
    }
  }

  // Rotate strike on odd running runs (runsOffBat or running extras, excluding penalty wide/NB 1 run)
  const runningRuns =
    extraType === 'wide'
      ? extraAdd
      : extraType === 'noball'
      ? runsOffBat
      : extraType === 'bye' || extraType === 'legbye'
      ? extraAdd
      : runsOffBat;

  if (rules.autoRotateStrike && runningRuns % 2 === 1 && inn.strikerId && inn.nonStrikerId) {
    const temp = inn.strikerId;
    inn.strikerId = inn.nonStrikerId;
    inn.nonStrikerId = temp;
  }

  // Check if 2nd innings target chased immediately
  if (
    inn.inningsNumber === 2 &&
    cloned.target !== null &&
    inn.runs >= cloned.target
  ) {
    finalizeOverIfNeeded(inn, true);
    inn.isCompleted = true;
    inn.endReason = 'target_chased';
    cloned.status = 'completed';
    const battingTeam = getTeamById(cloned.teams, inn.battingTeamId);
    const wicketsRemaining = maxWickets - inn.wickets;
    cloned.resultText = `${battingTeam.name} ${wicketsRemaining} উইকেটে জয়ী (Won by ${wicketsRemaining} wickets)`;
    return cloned;
  }

  // Check All Out
  if (inn.wickets >= maxWickets) {
    finalizeOverIfNeeded(inn, true);
    concludeInnings(cloned, inn, 'all_out');
    return cloned;
  }

  // Check End of Over (6 legal balls)
  if (isLegal && inn.legalBalls > 0 && inn.legalBalls % 6 === 0) {
    finalizeOverIfNeeded(inn, false);

    // Check if overs limit reached
    if (inn.legalBalls >= rules.oversLimit * 6) {
      concludeInnings(cloned, inn, 'overs_completed');
      return cloned;
    }

    // Rotate strike at end of over
    if (rules.autoRotateStrike && inn.strikerId && inn.nonStrikerId) {
      const temp = inn.strikerId;
      inn.strikerId = inn.nonStrikerId;
      inn.nonStrikerId = temp;
    }

    inn.lastOverBowlerId = inn.currentBowlerId;
    inn.needsNextBowler = true;
  }

  return cloned;
}

function finalizeOverIfNeeded(inn: InningsState, inningsEnding: boolean) {
  if (inn.currentOverDeliveries.length === 0) return;
  const legalInCurrent = inn.currentOverDeliveries.filter((d) => d.isLegal).length;
  if (legalInCurrent === 6 || inningsEnding) {
    const bowlerId = inn.currentOverDeliveries[0].bowlerId;
    const totalRunsInOver = inn.currentOverDeliveries.reduce((sum, d) => sum + d.totalRuns, 0);
    const bowlerRunsInOver = inn.currentOverDeliveries.reduce(
      (sum, d) => sum + d.bowlerChargedRuns,
      0
    );
    const wicketsInOver = inn.currentOverDeliveries.filter((d) => d.isWicket).length;
    const isMaiden = legalInCurrent === 6 && bowlerRunsInOver === 0;

    if (isMaiden && inn.bowlerStats[bowlerId]) {
      inn.bowlerStats[bowlerId].maidens += 1;
    }

    inn.completedOvers.push({
      overNumber: inn.completedOvers.length + 1,
      bowlerId,
      runs: totalRunsInOver,
      wickets: wicketsInOver,
      isMaiden,
      deliveries: [...inn.currentOverDeliveries],
    });

    if (legalInCurrent === 6) {
      inn.currentOverDeliveries = [];
    }
  }
}

function concludeInnings(
  match: MatchState,
  inn: InningsState,
  reason: 'all_out' | 'overs_completed'
) {
  inn.isCompleted = true;
  inn.endReason = reason;
  inn.needsNextBowler = false;

  if (inn.inningsNumber === 1) {
    match.target = inn.runs + 1;
    match.status = 'innings_break';
  } else {
    match.status = 'completed';
    const target = match.target ?? 0;
    const battingTeam = getTeamById(match.teams, inn.battingTeamId);
    const bowlingTeam = getTeamById(match.teams, inn.bowlingTeamId);

    if (inn.runs >= target) {
      const maxWickets = Math.max(
        1,
        getActivePlayingPlayers(battingTeam, match.rules.playersPerSide).length - 1
      );
      const rem = maxWickets - inn.wickets;
      match.resultText = `${battingTeam.name} ${rem} উইকেটে জয়ী (Won by ${rem} wickets)`;
    } else if (inn.runs === target - 1) {
      match.resultText = 'ম্যাচ টাই হয়েছে (Match Tied)';
    } else {
      const margin = target - 1 - inn.runs;
      match.resultText = `${bowlingTeam.name} ${margin} রানে জয়ী (Won by ${margin} runs)`;
    }
  }
}

export function swapStrikeManually(match: MatchState): MatchState {
  const inn = match.innings[match.currentInningsIndex];
  if (!inn || !inn.strikerId || !inn.nonStrikerId) return match;
  const cloned: MatchState = JSON.parse(JSON.stringify(match));
  const active = cloned.innings[cloned.currentInningsIndex]!;
  const tmp = active.strikerId;
  active.strikerId = active.nonStrikerId;
  active.nonStrikerId = tmp;
  return cloned;
}

export function setCurrentBowler(match: MatchState, bowlerId: string): MatchState {
  const cloned: MatchState = JSON.parse(JSON.stringify(match));
  const inn = cloned.innings[cloned.currentInningsIndex];
  if (!inn) return match;
  if (!inn.bowlerStats[bowlerId]) {
    inn.bowlerStats[bowlerId] = createEmptyBowlerStat(bowlerId);
    inn.bowlerOrder.push(bowlerId);
  }
  inn.currentBowlerId = bowlerId;
  inn.needsNextBowler = false;
  return cloned;
}

export function startSecondInnings(
  match: MatchState,
  strikerId: string,
  nonStrikerId: string,
  bowlerId: string
): MatchState {
  const first = match.innings[0];
  if (!first) return match;
  const cloned: MatchState = JSON.parse(JSON.stringify(match));
  cloned.innings[1] = createInitialInnings({
    inningsNumber: 2,
    battingTeamId: first.bowlingTeamId,
    bowlingTeamId: first.battingTeamId,
    strikerId,
    nonStrikerId,
    bowlerId,
  });
  cloned.currentInningsIndex = 1;
  cloned.status = 'live';
  cloned.target = first.runs + 1;
  cloned.resultText = null;
  return cloned;
}

export function getAvailableBatters(inn: InningsState, team: Team, playersLimit: number): Player[] {
  const eligible = getActivePlayingPlayers(team, playersLimit);
  return eligible.filter((p) => {
    const stat = inn.batterStats[p.id];
    const isAtCrease = p.id === inn.strikerId || p.id === inn.nonStrikerId;
    if (isAtCrease) return false;
    if (stat && stat.isOut) return false;
    return !inn.battingOrder.includes(p.id);
  });
}

export interface PlayerAggregateStats {
  matches: number;
  runs: number;
  balls: number;
  highest: number;
  notOut: boolean;
  fours: number;
  sixes: number;
  wickets: number;
  runsConceded: number;
  ballsBowled: number;
}

export function getPlayerMatchStats(match: MatchState, playerId: string): PlayerAggregateStats {
  return getPlayerCareerStats([match], playerId);
}

export function getPlayerCareerStats(
  matches: MatchState[],
  playerId: string
): PlayerAggregateStats {
  const agg: PlayerAggregateStats = {
    matches: 0,
    runs: 0,
    balls: 0,
    highest: 0,
    notOut: false,
    fours: 0,
    sixes: 0,
    wickets: 0,
    runsConceded: 0,
    ballsBowled: 0,
  };

  for (const match of matches) {
    let participated = false;
    for (const inn of match.innings) {
      if (!inn) continue;
      const bat = inn.batterStats[playerId];
      if (bat) {
        participated = true;
        agg.runs += bat.runs;
        agg.balls += bat.balls;
        agg.fours += bat.fours;
        agg.sixes += bat.sixes;
        if (bat.runs > agg.highest || (bat.runs === agg.highest && !bat.isOut)) {
          agg.highest = bat.runs;
          agg.notOut = !bat.isOut;
        }
      }
      const bowl = inn.bowlerStats[playerId];
      if (bowl) {
        participated = true;
        agg.wickets += bowl.wickets;
        agg.runsConceded += bowl.runsConceded;
        agg.ballsBowled += bowl.ballsBowled;
      }
    }
    if (participated) {
      agg.matches += 1;
    }
  }

  return agg;
}

export function extractTournamentName(matchTitle: string): string {
  const cleaned = (matchTitle || '').trim();
  if (!cleaned) return 'Daily Cricket Series';
  const emParts = cleaned.split(/\s+—\s+/);
  if (emParts.length > 1 && emParts[0].trim()) {
    return emParts[0].trim();
  }
  const dotParts = cleaned.split(/\s+·\s+/);
  if (dotParts.length > 1 && dotParts[0].trim()) {
    return dotParts[0].trim();
  }
  return cleaned;
}

export interface PlayerMatchAppearance {
  matchId: string;
  matchTitle: string;
  tournamentName: string;
  createdAt: number;
  status: MatchState['status'];
  resultText: string | null;
  playerTeamName: string;
  playerTeamShort: string;
  opponentTeamName: string;
  opponentTeamShort: string;
  isCaptain: boolean;
  batted: boolean;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  dismissalText: string;
  bowled: boolean;
  ballsBowled: number;
  maidens: number;
  runsConceded: number;
  wickets: number;
  catches: number;
  stumpings: number;
  runOuts: number;
}

export interface PlayerAggregateTotals {
  matches: number;
  inningsBatted: number;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  notOuts: number;
  highest: number;
  highestNotOut: boolean;
  ballsBowled: number;
  maidens: number;
  runsConceded: number;
  wickets: number;
  bestBowlingWickets: number;
  bestBowlingRuns: number;
  catches: number;
  stumpings: number;
  runOuts: number;
}

export interface PlayerTournamentSummary extends PlayerAggregateTotals {
  tournamentName: string;
  latestMatchAt: number;
}

export interface PlayerDetailedBreakdown {
  totals: PlayerAggregateTotals;
  matchWise: PlayerMatchAppearance[];
  tournamentWise: PlayerTournamentSummary[];
}

function createEmptyTotals(): PlayerAggregateTotals {
  return {
    matches: 0,
    inningsBatted: 0,
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    notOuts: 0,
    highest: 0,
    highestNotOut: false,
    ballsBowled: 0,
    maidens: 0,
    runsConceded: 0,
    wickets: 0,
    bestBowlingWickets: 0,
    bestBowlingRuns: 0,
    catches: 0,
    stumpings: 0,
    runOuts: 0,
  };
}

function accumulateTotals(
  target: PlayerAggregateTotals,
  app: PlayerMatchAppearance
): void {
  target.matches += 1;
  if (app.batted) {
    target.inningsBatted += 1;
    target.runs += app.runs;
    target.balls += app.balls;
    target.fours += app.fours;
    target.sixes += app.sixes;
    if (!app.isOut) target.notOuts += 1;
    if (
      app.runs > target.highest ||
      (app.runs === target.highest && !app.isOut && !target.highestNotOut)
    ) {
      target.highest = app.runs;
      target.highestNotOut = !app.isOut;
    }
  }
  if (app.bowled) {
    target.ballsBowled += app.ballsBowled;
    target.maidens += app.maidens;
    target.runsConceded += app.runsConceded;
    target.wickets += app.wickets;
    if (
      app.wickets > target.bestBowlingWickets ||
      (app.wickets === target.bestBowlingWickets &&
        (target.bestBowlingWickets === 0
          ? app.runsConceded < target.bestBowlingRuns || target.ballsBowled === app.ballsBowled
          : app.runsConceded < target.bestBowlingRuns))
    ) {
      target.bestBowlingWickets = app.wickets;
      target.bestBowlingRuns = app.runsConceded;
    }
  }
  target.catches += app.catches;
  target.stumpings += app.stumpings;
  target.runOuts += app.runOuts;
}

export function getPlayerDetailedBreakdown(
  matches: MatchState[],
  playerId: string
): PlayerDetailedBreakdown {
  const seenMatchIds = new Set<string>();
  const orderedMatches = [...matches].sort((a, b) => b.createdAt - a.createdAt);
  const matchWise: PlayerMatchAppearance[] = [];
  const totals = createEmptyTotals();
  const tourneyMap = new Map<string, PlayerTournamentSummary>();

  for (const m of orderedMatches) {
    if (seenMatchIds.has(m.id)) continue;
    seenMatchIds.add(m.id);

    const playerTeam =
      m.teams.find((tm) => tm.players.some((p) => p.id === playerId)) ?? m.teams[0];
    const oppTeam =
      m.teams.find((tm) => tm.id !== playerTeam.id) ?? m.teams[1];

    let batted = false;
    let runs = 0;
    let balls = 0;
    let fours = 0;
    let sixes = 0;
    let isOut = false;
    let dismissalText = 'did not bat';

    let bowled = false;
    let ballsBowled = 0;
    let maidens = 0;
    let runsConceded = 0;
    let wickets = 0;

    let catches = 0;
    let stumpings = 0;
    let runOuts = 0;

    for (const inn of m.innings) {
      if (!inn) continue;
      const bat = inn.batterStats[playerId];
      if (bat) {
        batted = true;
        runs += bat.runs;
        balls += bat.balls;
        fours += bat.fours;
        sixes += bat.sixes;
        isOut = bat.isOut;
        dismissalText = bat.dismissalText;
      }
      const bowl = inn.bowlerStats[playerId];
      if (bowl) {
        bowled = true;
        ballsBowled += bowl.ballsBowled;
        maidens += bowl.maidens;
        runsConceded += bowl.runsConceded;
        wickets += bowl.wickets;
      }
      for (const d of inn.deliveries) {
        if (d.isWicket && d.fielderId === playerId) {
          if (d.dismissalType === 'Caught') catches += 1;
          else if (d.dismissalType === 'Stumped') stumpings += 1;
          else if (d.dismissalType === 'Run Out') runOuts += 1;
        }
      }
    }

    if (!batted && !bowled && catches === 0 && stumpings === 0 && runOuts === 0) {
      continue;
    }

    const tournamentName = extractTournamentName(m.title);
    const app: PlayerMatchAppearance = {
      matchId: m.id,
      matchTitle: m.title,
      tournamentName,
      createdAt: m.createdAt,
      status: m.status,
      resultText: m.resultText,
      playerTeamName: playerTeam.name,
      playerTeamShort: playerTeam.shortName,
      opponentTeamName: oppTeam.name,
      opponentTeamShort: oppTeam.shortName,
      isCaptain: playerTeam.captainId === playerId,
      batted,
      runs,
      balls,
      fours,
      sixes,
      isOut,
      dismissalText,
      bowled,
      ballsBowled,
      maidens,
      runsConceded,
      wickets,
      catches,
      stumpings,
      runOuts,
    };

    matchWise.push(app);
    accumulateTotals(totals, app);

    let tourney = tourneyMap.get(tournamentName);
    if (!tourney) {
      tourney = {
        ...createEmptyTotals(),
        tournamentName,
        latestMatchAt: m.createdAt,
      };
      tourneyMap.set(tournamentName, tourney);
    }
    accumulateTotals(tourney, app);
    if (m.createdAt > tourney.latestMatchAt) {
      tourney.latestMatchAt = m.createdAt;
    }
  }

  const tournamentWise = Array.from(tourneyMap.values()).sort(
    (a, b) => b.latestMatchAt - a.latestMatchAt
  );

  return { totals, matchWise, tournamentWise };
}

export type StatsPeriod = 'all' | 'yearly' | 'monthly';

export function filterAppearancesByPeriod(
  appearances: PlayerMatchAppearance[],
  period: StatsPeriod,
  year: number,
  month: number // 0-11
): { filtered: PlayerMatchAppearance[]; totals: PlayerAggregateTotals } {
  const filtered = appearances.filter((app) => {
    if (period === 'all') return true;
    const d = new Date(app.createdAt);
    if (period === 'yearly') return d.getFullYear() === year;
    return d.getFullYear() === year && d.getMonth() === month;
  });
  const totals = createEmptyTotals();
  for (const app of filtered) {
    accumulateTotals(totals, app);
  }
  return { filtered, totals };
}


