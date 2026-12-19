import {
  BatterInningsStat,
  BowlerInningsStat,
  DeliveryEvent,
  DismissalType,
  InningsState,
  MatchRules,
  MatchSnapshot,
  MatchState,
  OverSummary,
  Player,
  ScoringInput,
  Team,
} from '../types/cricket';
import { AppLanguage, formatLocalizedNumber } from '../i18n/translations';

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

export function isPlayerOnBench(
  team: Team,
  playerIndex: number,
  playersPerSide: number
): boolean {
  const requiredSize = Math.max(2, Math.min(15, playersPerSide));
  if (team.players.length <= requiredSize) return false;
  const expectedBenchCount = team.players.length - requiredSize;
  const benchIds = team.benchPlayerIds ?? [];
  if (benchIds.length === expectedBenchCount) {
    const player = team.players[playerIndex];
    return player ? benchIds.includes(player.id) : playerIndex >= requiredSize;
  }
  return playerIndex >= requiredSize;
}

export function getSquadShortfall(team: Team, playersPerSide: number): number {
  const requiredSize = Math.max(2, Math.min(15, playersPerSide));
  return Math.max(0, requiredSize - team.players.length);
}

export function isPlayerCaptain(team: Team, playerId: string | null | undefined): boolean {
  if (!playerId) return false;
  return team.captainId === playerId;
}

export function isPlayerViceCaptain(team: Team, playerId: string | null | undefined): boolean {
  if (!playerId) return false;
  return team.viceCaptainId === playerId;
}

export function isPlayerWicketKeeper(team: Team, playerId: string | null | undefined): boolean {
  if (!playerId) return false;
  return team.wicketKeeperId === playerId;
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
  allMatches: MatchState[],
  extraPlayers: Player[] = []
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
  for (const p of extraPlayers) {
    if (!p?.id) continue;
    const existing = pool.get(p.id);
    if (!existing) {
      pool.set(p.id, { ...p });
    } else if (!existing.photoUrl && p.photoUrl) {
      pool.set(p.id, { ...existing, photoUrl: p.photoUrl });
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

export function formatDismissalDisplay(text: string): string {
  return text.trim().toLowerCase() === 'not out' ? 'Not Out' : text;
}

function createEmptyBatterStat(playerId: string): BatterInningsStat {
  return {
    playerId,
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    isOut: false,
    dismissalText: 'Not Out',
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
  fielderName?: string,
  isCaughtAndBowled?: boolean
): string {
  const cleanBowler = bowlerName.trim() || 'Bowler';
  const shortBowler = shortName(cleanBowler);
  const cleanFielder = fielderName?.trim() || '';
  const shortFielder = cleanFielder ? shortName(cleanFielder) : '';
  switch (type) {
    case 'Bowled':
      return `b ${shortBowler}`;
    case 'LBW':
      return `lbw b ${shortBowler}`;
    case 'Caught':
      if (isCaughtAndBowled) {
        return `c & b ${cleanBowler}`;
      }
      return cleanFielder
        ? `c ${cleanFielder} b ${cleanBowler}`
        : `c ? b ${cleanBowler}`;
    case 'Stumped':
      return cleanFielder
        ? `st ${cleanFielder} b ${shortBowler}`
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
      fielderPlayer?.name,
      Boolean(input.fielderId && input.fielderId === bowlerId)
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

  const wasFreeHit = Boolean(rules.freeHitOnNoBall && inn.isFreeHit);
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
    ...(wasFreeHit ? { isFreeHit: true } : {}),
    label,
  };

  inn.deliveries.push(event);
  inn.currentOverDeliveries.push(event);

  // Update Free Hit state for the NEXT delivery when rule is ON
  if (rules.freeHitOnNoBall) {
    if (extraType === 'noball') {
      inn.isFreeHit = true;
    } else if (inn.isFreeHit && extraType === 'wide') {
      inn.isFreeHit = true;
    } else if (isLegal) {
      inn.isFreeHit = false;
    }
  } else {
    inn.isFreeHit = false;
  }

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
    inn.isFreeHit = false;
    inn.endReason = 'target_chased';
    cloned.status = 'completed';
    const battingTeam = getTeamById(cloned.teams, inn.battingTeamId);
    const wicketsRemaining = Math.max(1, maxWickets - inn.wickets);
    cloned.resultText = `${battingTeam.name} ${wicketsRemaining} উইকেটে জয়ী (Won by ${wicketsRemaining} ${wicketsRemaining === 1 ? 'wicket' : 'wickets'})`;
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

export function hasMatchPlay(match: MatchState): boolean {
  return match.innings.some(
    (inn) =>
      inn !== null &&
      (inn.deliveries.length > 0 || inn.legalBalls > 0 || inn.runs > 0 || inn.wickets > 0)
  );
}

function hasInningsPlay(inn: InningsState | null | undefined): boolean {
  return Boolean(
    inn &&
      (inn.deliveries.length > 0 || inn.legalBalls > 0 || inn.runs > 0 || inn.wickets > 0)
  );
}

function formatWinByWicketsText(
  teamName: string,
  wickets: number,
  lang?: AppLanguage
): string {
  const safeWickets = Math.max(0, wickets);
  if (lang === 'en') {
    return `${teamName} won by ${safeWickets} ${safeWickets === 1 ? 'wicket' : 'wickets'}`;
  }
  if (lang === 'bn') {
    return `${teamName} ${formatLocalizedNumber(safeWickets, 'bn')} উইকেটে জয়ী`;
  }
  return `${teamName} ${safeWickets} উইকেটে জয়ী (Won by ${safeWickets} ${safeWickets === 1 ? 'wicket' : 'wickets'})`;
}

function formatWinByRunsText(
  teamName: string,
  runs: number,
  lang?: AppLanguage
): string {
  const safeRuns = Math.max(0, runs);
  if (safeRuns === 0) return formatTiedText(lang);
  if (lang === 'en') {
    return `${teamName} won by ${safeRuns} ${safeRuns === 1 ? 'run' : 'runs'}`;
  }
  if (lang === 'bn') {
    return `${teamName} ${formatLocalizedNumber(safeRuns, 'bn')} রানে জয়ী`;
  }
  return `${teamName} ${safeRuns} রানে জয়ী (Won by ${safeRuns} ${safeRuns === 1 ? 'run' : 'runs'})`;
}

function formatTiedText(lang?: AppLanguage): string {
  if (lang === 'en') return 'Match tied';
  if (lang === 'bn') return 'ম্যাচ টাই হয়েছে';
  return 'ম্যাচ টাই হয়েছে (Match tied)';
}

function formatNoResultText(lang?: AppLanguage, scoreSuffix?: string): string {
  if (lang === 'en') {
    return scoreSuffix ? `No result · ${scoreSuffix}` : 'No result';
  }
  if (lang === 'bn') {
    return scoreSuffix ? `কোনো ফলাফল নেই · ${scoreSuffix}` : 'কোনো ফলাফল নেই';
  }
  return scoreSuffix
    ? `কোনো ফলাফল নেই (No result) · ${scoreSuffix}`
    : 'কোনো ফলাফল নেই (No result)';
}

function formatEndedEarlyNoResultText(lang?: AppLanguage, scoreSuffix?: string): string {
  if (lang === 'en') {
    return scoreSuffix
      ? `Ended early — No result · ${scoreSuffix}`
      : 'Ended early — No result';
  }
  if (lang === 'bn') {
    return scoreSuffix
      ? `ম্যাচ শেষ — কোনো ফলাফল নেই · ${scoreSuffix}`
      : 'ম্যাচ শেষ — কোনো ফলাফল নেই';
  }
  return scoreSuffix
    ? `ম্যাচ শেষ — ফলাফল নেই (Ended early — No result) · ${scoreSuffix}`
    : 'ম্যাচ শেষ — কোনো ফলাফল নেই (Ended early — No result)';
}

function formatAbandonedText(lang?: AppLanguage, scoreSuffix?: string): string {
  if (lang === 'en') {
    return scoreSuffix
      ? `Abandoned — No result · ${scoreSuffix}`
      : 'Abandoned — No result';
  }
  if (lang === 'bn') {
    return scoreSuffix
      ? `ম্যাচ পরিত্যক্ত — কোনো ফলাফল নেই · ${scoreSuffix}`
      : 'ম্যাচ পরিত্যক্ত — কোনো ফলাফল নেই';
  }
  return scoreSuffix
    ? `ম্যাচ পরিত্যক্ত — ফলাফল নেই (Abandoned — No result) · ${scoreSuffix}`
    : 'ম্যাচ পরিত্যক্ত — ফলাফল নেই (Abandoned — No result)';
}

function formatResultStringForLanguage(
  raw: string,
  lang?: AppLanguage
): string {
  const trimmed = raw.trim();
  if (!trimmed || !lang) return trimmed;

  // Match pattern: "BN (EN) · suffix" or "BN (EN)"
  const splitIdx = trimmed.indexOf(' · ');
  const mainPart = splitIdx >= 0 ? trimmed.slice(0, splitIdx).trim() : trimmed;
  const suffix = splitIdx >= 0 ? trimmed.slice(splitIdx + 3).trim() : '';

  const parenMatch = /^(.+?)\s*\(([^()]+)\)$/.exec(mainPart);
  if (parenMatch) {
    const bnPart = parenMatch[1].trim();
    const enPart = parenMatch[2].trim();

    if (lang === 'bn') {
      const bnSuffix = suffix
        ? formatLocalizedNumber(suffix, 'bn').replace(/\bov\b/gi, 'ওভার')
        : '';
      return bnSuffix ? `${bnPart} · ${bnSuffix}` : bnPart;
    }

    // In English mode, preserve the winning team name when the parenthetical only says "Won by X ..."
    if (/^won by /i.test(enPart)) {
      const teamMatch = /^(.+?)\s+[0-9০-৯]+\s+(?:উইকেটে|রানে)\s+জয়ী/.exec(bnPart);
      const enSentence = enPart.charAt(0).toLowerCase() + enPart.slice(1);
      const fullEn = teamMatch ? `${teamMatch[1].trim()} ${enSentence}` : enPart;
      return suffix ? `${fullEn} · ${suffix}` : fullEn;
    }
    if (/^match tied$/i.test(enPart)) {
      return suffix ? `Match tied · ${suffix}` : 'Match tied';
    }
    return suffix ? `${enPart} · ${suffix}` : enPart;
  }

  return trimmed;
}

export function formatMatchResultDisplay(
  match: Pick<MatchState, 'status' | 'innings' | 'resultText' | 'teams' | 'rules' | 'target'>,
  lang?: AppLanguage
): string | null {
  const raw = (match.resultText ?? '').trim();
  if (!raw && match.status !== 'completed') return null;

  const inn1 = match.innings[0];
  const inn2 = match.innings[1];
  const isAbandoned =
    match.innings.some((inn) => inn?.endReason === 'abandoned') ||
    /abandoned|পরিত্যক্ত/i.test(raw);
  const isZeroRunWin = /won by 0 runs?|[0০]\s*রানে\s*জয়ী/i.test(raw);

  // Never show "won by 0 runs" — show "No result" when no play happened, or "Match tied" for level scores
  if (!hasMatchPlay(match as MatchState)) {
    if (isAbandoned) return formatAbandonedText(lang);
    return formatNoResultText(lang);
  }

  if (isZeroRunWin) {
    if (inn1 && inn2 && inn1.runs === inn2.runs) {
      return formatTiedText(lang);
    }
    return formatNoResultText(lang);
  }

  if (
    match.status === 'completed' &&
    !isAbandoned &&
    inn1 &&
    inn2 &&
    hasInningsPlay(inn1) &&
    hasInningsPlay(inn2) &&
    inn1.runs === inn2.runs &&
    /won by|জয়ী/i.test(raw)
  ) {
    return formatTiedText(lang);
  }

  if (!raw) return null;
  return formatResultStringForLanguage(raw, lang);
}

function concludeInnings(
  match: MatchState,
  inn: InningsState,
  reason: 'all_out' | 'overs_completed' | 'ended_early'
) {
  inn.isCompleted = true;
  inn.endReason = reason;
  inn.needsNextBowler = false;
  inn.isFreeHit = false;

  if (inn.inningsNumber === 1) {
    match.target = inn.runs + 1;
    match.status = 'innings_break';
  } else {
    match.status = 'completed';
    const inn1 = match.innings[0];
    const firstRuns = inn1 ? inn1.runs : Math.max(0, (match.target ?? 1) - 1);
    const battingTeam = getTeamById(match.teams, inn.battingTeamId);
    const bowlingTeam = getTeamById(match.teams, inn.bowlingTeamId);

    if (!hasMatchPlay(match)) {
      match.resultText = formatNoResultText();
    } else if (!hasInningsPlay(inn) && reason === 'ended_early') {
      const t1 = inn1 ? getTeamById(match.teams, inn1.battingTeamId) : bowlingTeam;
      const summary = inn1
        ? `${t1.shortName} ${inn1.runs}/${inn1.wickets} (${formatOvers(inn1.legalBalls)} ov)`
        : undefined;
      match.resultText = formatEndedEarlyNoResultText(undefined, summary);
    } else if (inn.runs > firstRuns) {
      const maxWickets = Math.max(
        1,
        getActivePlayingPlayers(battingTeam, match.rules.playersPerSide).length - 1
      );
      const rem = Math.max(0, maxWickets - inn.wickets);
      match.resultText = formatWinByWicketsText(battingTeam.name, rem);
    } else if (inn.runs === firstRuns) {
      match.resultText = formatTiedText();
    } else {
      const margin = firstRuns - inn.runs;
      match.resultText = formatWinByRunsText(bowlingTeam.name, margin);
    }
  }
}

export function describeEarlyEndResult(
  match: MatchState,
  lang?: AppLanguage
): {
  canDeclareWinner: boolean;
  resultText: string;
} {
  const inn = match.innings[match.currentInningsIndex];
  if (!inn || !hasMatchPlay(match)) {
    return {
      canDeclareWinner: false,
      resultText: formatNoResultText(lang),
    };
  }

  const battingTeam = getTeamById(match.teams, inn.battingTeamId);
  const bowlingTeam = getTeamById(match.teams, inn.bowlingTeamId);
  const inn1 = match.innings[0];

  if (inn.inningsNumber === 2 && inn1) {
    if (!hasInningsPlay(inn)) {
      const t1 = getTeamById(match.teams, inn1.battingTeamId);
      const oversUnit = lang === 'bn' ? 'ওভার' : 'ov';
      const oversStr = formatLocalizedNumber(formatOvers(inn1.legalBalls), lang ?? 'en');
      const runsStr = formatLocalizedNumber(inn1.runs, lang ?? 'en');
      const wktsStr = formatLocalizedNumber(inn1.wickets, lang ?? 'en');
      return {
        canDeclareWinner: false,
        resultText: formatEndedEarlyNoResultText(
          lang,
          `${t1.shortName} ${runsStr}/${wktsStr} (${oversStr} ${oversUnit})`
        ),
      };
    }

    const firstRuns = inn1.runs;
    const maxWickets = Math.max(
      1,
      getActivePlayingPlayers(battingTeam, match.rules.playersPerSide).length - 1
    );
    if (inn.runs > firstRuns) {
      const rem = Math.max(0, maxWickets - inn.wickets);
      return {
        canDeclareWinner: true,
        resultText: formatWinByWicketsText(battingTeam.name, rem, lang),
      };
    }
    if (inn.runs === firstRuns) {
      return {
        canDeclareWinner: true,
        resultText: formatTiedText(lang),
      };
    }
    const margin = firstRuns - inn.runs;
    return {
      canDeclareWinner: true,
      resultText: formatWinByRunsText(bowlingTeam.name, margin, lang),
    };
  }

  const oversUnit = lang === 'bn' ? 'ওভার' : 'ov';
  const oversStr = formatLocalizedNumber(formatOvers(inn.legalBalls), lang ?? 'en');
  const runsStr = formatLocalizedNumber(inn.runs, lang ?? 'en');
  const wktsStr = formatLocalizedNumber(inn.wickets, lang ?? 'en');
  return {
    canDeclareWinner: false,
    resultText: formatEndedEarlyNoResultText(
      lang,
      `${battingTeam.shortName} ${runsStr}/${wktsStr} (${oversStr} ${oversUnit})`
    ),
  };
}

export function formatDeliveryChipLabel(d: DeliveryEvent): string {
  const raw = (d.label ?? '').trim();
  if (!raw || raw === '•' || raw === '.') {
    return d.isWicket ? 'W' : '0';
  }
  if (!d.isWicket && !d.extraType && d.totalRuns === 0 && d.runsOffBat === 0) {
    return '0';
  }
  return raw;
}

export interface InningsOverItem extends OverSummary {
  inProgress?: boolean;
}

export function buildInningsOvers(inn: InningsState): InningsOverItem[] {
  const allOversMap = new Map<number, InningsOverItem>();
  const seenDeliveryIds = new Set<string>();

  for (const ov of inn.completedOvers) {
    const orderedDeliveries = [...ov.deliveries];
    orderedDeliveries.forEach((d) => seenDeliveryIds.add(d.id));
    allOversMap.set(ov.overNumber, {
      ...ov,
      deliveries: orderedDeliveries,
    });
  }

  if (inn.currentOverDeliveries.length > 0) {
    const nextOverNum = inn.completedOvers.length + 1;
    const unrecordedCurrent = inn.currentOverDeliveries.filter(
      (d) => !seenDeliveryIds.has(d.id)
    );
    if (unrecordedCurrent.length > 0) {
      unrecordedCurrent.forEach((d) => seenDeliveryIds.add(d.id));
      allOversMap.set(nextOverNum, {
        overNumber: nextOverNum,
        bowlerId: unrecordedCurrent[0].bowlerId,
        runs: unrecordedCurrent.reduce((s, d) => s + d.totalRuns, 0),
        wickets: unrecordedCurrent.filter((d) => d.isWicket).length,
        isMaiden: false,
        deliveries: unrecordedCurrent,
        inProgress: !inn.isCompleted,
      });
    }
  }

  for (const d of inn.deliveries) {
    if (seenDeliveryIds.has(d.id)) continue;
    seenDeliveryIds.add(d.id);
    const overNum = d.overNumber || 1;
    const existing = allOversMap.get(overNum);
    if (existing) {
      existing.deliveries.push(d);
      existing.runs += d.totalRuns;
      if (d.isWicket) existing.wickets += 1;
    } else {
      allOversMap.set(overNum, {
        overNumber: overNum,
        bowlerId: d.bowlerId,
        runs: d.totalRuns,
        wickets: d.isWicket ? 1 : 0,
        isMaiden: false,
        deliveries: [d],
        inProgress: !inn.isCompleted && overNum === inn.completedOvers.length + 1,
      });
    }
  }

  return Array.from(allOversMap.values()).sort(
    (a, b) => a.overNumber - b.overNumber
  );
}

export function endCurrentInningsManually(match: MatchState): MatchState {
  if (match.status !== 'live') return match;
  const cloned: MatchState = JSON.parse(JSON.stringify(match));
  const inn = cloned.innings[cloned.currentInningsIndex];
  if (!inn || inn.isCompleted) return match;
  finalizeOverIfNeeded(inn, true);
  concludeInnings(cloned, inn, 'ended_early');
  return cloned;
}

export function endMatchWithResult(match: MatchState): MatchState {
  if (match.status === 'completed') return match;
  const cloned: MatchState = JSON.parse(JSON.stringify(match));
  const inn = cloned.innings[cloned.currentInningsIndex];
  if (inn) {
    finalizeOverIfNeeded(inn, true);
    inn.isCompleted = true;
    inn.needsNextBowler = false;
    inn.endReason = 'ended_early';
  }
  const { resultText } = describeEarlyEndResult(cloned);
  cloned.status = 'completed';
  cloned.resultText = resultText;
  return cloned;
}

export function abandonMatch(match: MatchState): MatchState {
  if (match.status === 'completed') return match;
  const cloned: MatchState = JSON.parse(JSON.stringify(match));
  const inn = cloned.innings[cloned.currentInningsIndex];
  if (inn) {
    finalizeOverIfNeeded(inn, true);
    inn.isCompleted = true;
    inn.needsNextBowler = false;
    inn.endReason = 'abandoned';
  }
  const inn1 = cloned.innings[0];
  const inn2 = cloned.innings[1];
  const t1 = getTeamById(cloned.teams, inn1.battingTeamId);
  const scoreSummary = inn2
    ? `${t1.shortName} ${inn1.runs}/${inn1.wickets} vs ${getTeamById(cloned.teams, inn2.battingTeamId).shortName} ${inn2.runs}/${inn2.wickets} (${formatOvers(inn2.legalBalls)} ov)`
    : `${t1.shortName} ${inn1.runs}/${inn1.wickets} (${formatOvers(inn1.legalBalls)} ov)`;

  cloned.status = 'completed';
  cloned.resultText = formatAbandonedText(undefined, scoreSummary);
  return cloned;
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

export function getBowlerCompletedOvers(
  inn: InningsState,
  bowlerId: string
): number {
  const ballsBowled = inn.bowlerStats[bowlerId]?.ballsBowled ?? 0;
  return Math.floor(ballsBowled / 6);
}

export function setCurrentBowler(match: MatchState, bowlerId: string): MatchState {
  const currentInn = match.innings[match.currentInningsIndex];
  if (!currentInn) return match;
  const maxLimit = match.rules.maxOversPerBowler;
  if (
    typeof maxLimit === 'number' &&
    maxLimit > 0 &&
    getBowlerCompletedOvers(currentInn, bowlerId) >= maxLimit
  ) {
    return match;
  }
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

export function replaceMatchPlayer(
  match: MatchState,
  teamId: string,
  outgoingPlayerId: string,
  incomingPlayer: Player,
  transferRoles = true
): MatchState {
  if (!outgoingPlayerId || !incomingPlayer?.id) return match;
  if (outgoingPlayerId === incomingPlayer.id) return match;

  const teamIdx = match.teams.findIndex((tm) => tm.id === teamId);
  if (teamIdx < 0) return match;
  const otherTeamIdx = teamIdx === 0 ? 1 : 0;

  // Reject if incoming player belongs to the opposing team
  if (match.teams[otherTeamIdx].players.some((p) => p.id === incomingPlayer.id)) {
    return match;
  }

  const sourceTeam = match.teams[teamIdx];
  const outIdx = sourceTeam.players.findIndex((p) => p.id === outgoingPlayerId);
  if (outIdx < 0) return match;

  const activePlaying = getActivePlayingPlayers(sourceTeam, match.rules.playersPerSide);
  const activeIds = new Set(activePlaying.map((p) => p.id));

  // Outgoing player must currently be in the active Playing XI
  if (!activeIds.has(outgoingPlayerId)) return match;

  // Reject if incoming player is already in the team's active Playing XI
  const inIdx = sourceTeam.players.findIndex((p) => p.id === incomingPlayer.id);
  const isFromOwnBench = inIdx >= 0;
  if (isFromOwnBench && activeIds.has(incomingPlayer.id)) {
    return match;
  }

  const cloned: MatchState = JSON.parse(JSON.stringify(match));
  const targetTeam = cloned.teams[teamIdx];
  const outgoingPlayer = targetTeam.players[outIdx];
  const nextBench = new Set(targetTeam.benchPlayerIds ?? []);

  if (isFromOwnBench) {
    // Swap active XI slot and bench slot so there are no duplicate IDs
    const benchPlayer = targetTeam.players[inIdx];
    targetTeam.players[outIdx] = benchPlayer;
    targetTeam.players[inIdx] = outgoingPlayer;
    nextBench.delete(incomingPlayer.id);
    nextBench.add(outgoingPlayerId);
  } else {
    // Free player enters the active XI slot directly
    targetTeam.players[outIdx] = { ...incomingPlayer };
    nextBench.delete(incomingPlayer.id);
    nextBench.delete(outgoingPlayerId);

    // Keep outgoing player on bench if they already have recorded stats/events
    // so scorecard names, fall of wickets, and dismissal credits remain intact
    const hasMatchStats = cloned.innings.some(
      (innItem) =>
        innItem &&
        (Boolean(innItem.batterStats[outgoingPlayerId]) ||
          Boolean(innItem.bowlerStats[outgoingPlayerId]) ||
          innItem.deliveries.some((d) => d.fielderId === outgoingPlayerId))
    );
    if (hasMatchStats) {
      targetTeam.players.push(outgoingPlayer);
      nextBench.add(outgoingPlayerId);
    }
  }

  targetTeam.benchPlayerIds = Array.from(nextBench);

  // Handle C / VC / WK leadership roles
  if (targetTeam.captainId === outgoingPlayerId) {
    if (transferRoles) targetTeam.captainId = incomingPlayer.id;
    else delete targetTeam.captainId;
  }
  if (targetTeam.viceCaptainId === outgoingPlayerId) {
    if (transferRoles) targetTeam.viceCaptainId = incomingPlayer.id;
    else delete targetTeam.viceCaptainId;
  }
  if (targetTeam.wicketKeeperId === outgoingPlayerId) {
    if (transferRoles) targetTeam.wicketKeeperId = incomingPlayer.id;
    else delete targetTeam.wicketKeeperId;
  }

  // Update active crease/bowler references in a live innings while preserving outgoing player's stats
  const inn = cloned.innings[cloned.currentInningsIndex];
  if (cloned.status === 'live' && inn && !inn.isCompleted) {
    if (inn.strikerId === outgoingPlayerId) {
      inn.strikerId = incomingPlayer.id;
      if (!inn.batterStats[incomingPlayer.id]) {
        inn.batterStats[incomingPlayer.id] = createEmptyBatterStat(incomingPlayer.id);
        if (!inn.battingOrder.includes(incomingPlayer.id)) {
          inn.battingOrder.push(incomingPlayer.id);
        }
      }
    }
    if (inn.nonStrikerId === outgoingPlayerId) {
      inn.nonStrikerId = incomingPlayer.id;
      if (!inn.batterStats[incomingPlayer.id]) {
        inn.batterStats[incomingPlayer.id] = createEmptyBatterStat(incomingPlayer.id);
        if (!inn.battingOrder.includes(incomingPlayer.id)) {
          inn.battingOrder.push(incomingPlayer.id);
        }
      }
    }
    if (inn.currentBowlerId === outgoingPlayerId && !inn.needsNextBowler) {
      inn.currentBowlerId = incomingPlayer.id;
      if (!inn.bowlerStats[incomingPlayer.id]) {
        inn.bowlerStats[incomingPlayer.id] = createEmptyBowlerStat(incomingPlayer.id);
        if (!inn.bowlerOrder.includes(incomingPlayer.id)) {
          inn.bowlerOrder.push(incomingPlayer.id);
        }
      }
    }
  }

  return cloned;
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
  isViceCaptain?: boolean;
  isWicketKeeper?: boolean;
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
    const hadPreviousSpell = target.ballsBowled > 0 || target.wickets > 0 || target.runsConceded > 0;
    const isBetterSpell =
      !hadPreviousSpell ||
      app.wickets > target.bestBowlingWickets ||
      (app.wickets === target.bestBowlingWickets &&
        app.runsConceded < target.bestBowlingRuns);

    target.ballsBowled += app.ballsBowled;
    target.maidens += app.maidens;
    target.runsConceded += app.runsConceded;
    target.wickets += app.wickets;

    if (isBetterSpell) {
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
      resultText: formatMatchResultDisplay(m),
      playerTeamName: playerTeam.name,
      playerTeamShort: playerTeam.shortName,
      opponentTeamName: oppTeam.name,
      opponentTeamShort: oppTeam.shortName,
      isCaptain: playerTeam.captainId === playerId,
      isViceCaptain: playerTeam.viceCaptainId === playerId,
      isWicketKeeper: playerTeam.wicketKeeperId === playerId,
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

export interface MatchMvpResult {
  playerId: string;
  playerName: string;
  teamId: string;
  teamName: string;
  teamShortName: string;
  points: number;
  runs: number;
  balls: number;
  isNotOut: boolean;
  wickets: number;
  runsConceded: number;
  ballsBowled: number;
  catches: number;
  stumpings: number;
  runOuts: number;
  summary: string;
}

function getWinningTeamId(match: MatchState): string | null {
  const inn1 = match.innings[0];
  const inn2 = match.innings[1];
  if (!inn1 || !inn2) return null;
  if (inn2.endReason === 'abandoned' || inn1.endReason === 'abandoned') {
    return null;
  }
  if (inn2.runs > inn1.runs) return inn2.battingTeamId;
  if (inn1.runs > inn2.runs) return inn1.battingTeamId;
  return null;
}

export function calculateMatchMvp(match: MatchState): MatchMvpResult | null {
  const inn1 = match.innings[0];
  const inn2 = match.innings[1];
  if (!inn1 && !inn2) return null;

  interface Candidate {
    playerId: string;
    playerName: string;
    teamId: string;
    teamName: string;
    teamShortName: string;
    batted: boolean;
    runs: number;
    balls: number;
    fours: number;
    sixes: number;
    isOut: boolean;
    ballsBowled: number;
    maidens: number;
    runsConceded: number;
    wickets: number;
    catches: number;
    stumpings: number;
    runOuts: number;
    points: number;
  }

  const candidates = new Map<string, Candidate>();

  const ensureCandidate = (playerId: string): Candidate | null => {
    const existing = candidates.get(playerId);
    if (existing) return existing;

    for (const tm of match.teams) {
      const p = tm.players.find((pl) => pl.id === playerId);
      if (p) {
        const c: Candidate = {
          playerId: p.id,
          playerName: p.name,
          teamId: tm.id,
          teamName: tm.name,
          teamShortName: tm.shortName,
          batted: false,
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
          isOut: false,
          ballsBowled: 0,
          maidens: 0,
          runsConceded: 0,
          wickets: 0,
          catches: 0,
          stumpings: 0,
          runOuts: 0,
          points: 0,
        };
        candidates.set(playerId, c);
        return c;
      }
    }
    return null;
  };

  for (const inn of match.innings) {
    if (!inn) continue;

    for (const pid of Object.keys(inn.batterStats)) {
      const bat = inn.batterStats[pid];
      if (!bat) continue;
      const c = ensureCandidate(pid);
      if (!c) continue;
      c.batted = true;
      c.runs += bat.runs;
      c.balls += bat.balls;
      c.fours += bat.fours;
      c.sixes += bat.sixes;
      if (bat.isOut) c.isOut = true;
    }

    for (const bid of Object.keys(inn.bowlerStats)) {
      const bowl = inn.bowlerStats[bid];
      if (!bowl) continue;
      const c = ensureCandidate(bid);
      if (!c) continue;
      c.ballsBowled += bowl.ballsBowled;
      c.maidens += bowl.maidens;
      c.runsConceded += bowl.runsConceded;
      c.wickets += bowl.wickets;
    }

    for (const d of inn.deliveries) {
      if (d.isWicket && d.fielderId) {
        const c = ensureCandidate(d.fielderId);
        if (!c) continue;
        if (d.dismissalType === 'Caught') c.catches += 1;
        else if (d.dismissalType === 'Stumped') c.stumpings += 1;
        else if (d.dismissalType === 'Run Out') c.runOuts += 1;
      }
    }
  }

  // Fallback: if no one batted/bowled/fielded yet, pick first player in squad
  if (candidates.size === 0) {
    for (const tm of match.teams) {
      if (tm.players.length > 0) {
        ensureCandidate(tm.players[0].id);
        break;
      }
    }
  }

  if (candidates.size === 0) return null;

  const winningTeamId = getWinningTeamId(match);

  const scored: { candidate: Candidate; tieBreakScore: number }[] = [];

  for (const c of candidates.values()) {
    let pts = 0;

    // Batting contribution
    pts += c.runs * 1;
    pts += c.fours * 1;
    pts += c.sixes * 2;
    if (c.runs >= 50) pts += 8;
    else if (c.runs >= 30) pts += 4;
    if (c.runs >= 10 && c.balls > 0) {
      const sr = (c.runs / c.balls) * 100;
      if (sr >= 180) pts += 4;
      else if (sr >= 140) pts += 2;
    }

    // Bowling contribution
    pts += c.wickets * 20;
    pts += c.maidens * 6;
    if (c.ballsBowled >= 6) {
      const eco = c.runsConceded / (c.ballsBowled / 6);
      if (eco <= 6) pts += 4;
      else if (eco <= 8) pts += 2;
    }

    // Fielding contribution
    pts += (c.catches + c.stumpings + c.runOuts) * 8;

    c.points = Math.round(pts);

    const winBonus = winningTeamId && c.teamId === winningTeamId ? 0.5 : 0;
    scored.push({ candidate: c, tieBreakScore: pts + winBonus });
  }

  scored.sort((a, b) => {
    if (b.tieBreakScore !== a.tieBreakScore) {
      return b.tieBreakScore - a.tieBreakScore;
    }
    if (b.candidate.wickets !== a.candidate.wickets) {
      return b.candidate.wickets - a.candidate.wickets;
    }
    if (b.candidate.runs !== a.candidate.runs) {
      return b.candidate.runs - a.candidate.runs;
    }
    return a.candidate.playerName.localeCompare(b.candidate.playerName);
  });

  const best = scored[0].candidate;
  const parts: string[] = [];
  if (best.batted && (best.runs > 0 || best.balls > 0)) {
    parts.push(`${best.runs}${best.isOut ? '' : '*'} (${best.balls})`);
  }
  if (best.ballsBowled > 0) {
    parts.push(`${best.wickets}/${best.runsConceded}`);
  }
  const fieldingParts: string[] = [];
  if (best.catches > 0) fieldingParts.push(`${best.catches}C`);
  if (best.stumpings > 0) fieldingParts.push(`${best.stumpings}ST`);
  if (best.runOuts > 0) fieldingParts.push(`${best.runOuts}RO`);
  if (fieldingParts.length > 0) {
    parts.push(fieldingParts.join(' '));
  }

  return {
    playerId: best.playerId,
    playerName: best.playerName,
    teamId: best.teamId,
    teamName: best.teamName,
    teamShortName: best.teamShortName,
    points: best.points,
    runs: best.runs,
    balls: best.balls,
    isNotOut: !best.isOut,
    wickets: best.wickets,
    runsConceded: best.runsConceded,
    ballsBowled: best.ballsBowled,
    catches: best.catches,
    stumpings: best.stumpings,
    runOuts: best.runOuts,
    summary: parts.length > 0 ? parts.join(' · ') : '0 (0)',
  };
}
