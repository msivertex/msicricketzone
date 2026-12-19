export type PlayerRole = 'Batsman' | 'Bowler' | 'All-rounder' | 'Wicket-keeper';

export type BattingStyle = 'Right-hand Bat' | 'Left-hand Bat';
export type BowlingStyle =
  | 'Right-arm Fast'
  | 'Left-arm Fast'
  | 'Right-arm Offbreak'
  | 'Left-arm Orthodox'
  | 'Right-arm Legbreak'
  | 'None';

export type DismissalType =
  | 'Bowled'
  | 'Caught'
  | 'LBW'
  | 'Run Out'
  | 'Stumped'
  | 'Hit Wicket';

export type ExtraType = 'wide' | 'noball' | 'bye' | 'legbye';

export interface Player {
  id: string;
  name: string;
  age: number;
  role: PlayerRole;
  roleSetByUser?: boolean;
  battingStyle: BattingStyle;
  bowlingStyle: BowlingStyle;
  photoUrl: string;
  jerseyNumber: number;
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  accent: 'emerald' | 'amber';
  players: Player[];
  playingSize?: number;
  captainId?: string;
  viceCaptainId?: string;
  wicketKeeperId?: string;
  benchPlayerIds?: string[];
}

export interface MatchToss {
  callerTeamId: string;
  call: 'heads' | 'tails';
  result: 'heads' | 'tails';
  winnerTeamId: string;
  decision: 'bat' | 'bowl';
}

export interface MatchRules {
  oversLimit: number;
  playersPerSide: number;
  wideExtraRun: boolean;
  noBallExtraRun: boolean;
  autoRotateStrike: boolean;
  freeHitOnNoBall?: boolean;
  maxOversPerBowler?: number | null;
}

export interface DeliveryEvent {
  id: string;
  overNumber: number;
  ballInOver: number;
  strikerId: string;
  nonStrikerId: string;
  bowlerId: string;
  runsOffBat: number;
  extraType: ExtraType | null;
  extraRuns: number;
  bowlerChargedRuns: number;
  totalRuns: number;
  isLegal: boolean;
  isWicket: boolean;
  dismissalType?: DismissalType;
  dismissedPlayerId?: string;
  fielderId?: string;
  isFreeHit?: boolean;
  label: string;
}

export interface BatterInningsStat {
  playerId: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  dismissalText: string;
}

export interface BowlerInningsStat {
  playerId: string;
  ballsBowled: number;
  maidens: number;
  runsConceded: number;
  wickets: number;
  wides: number;
  noBalls: number;
}

export interface FallOfWicket {
  wicketNumber: number;
  score: number;
  oversText: string;
  playerId: string;
  playerName: string;
  dismissalText: string;
}

export interface OverSummary {
  overNumber: number;
  bowlerId: string;
  runs: number;
  wickets: number;
  isMaiden: boolean;
  deliveries: DeliveryEvent[];
}

export interface InningsState {
  inningsNumber: 1 | 2;
  battingTeamId: string;
  bowlingTeamId: string;
  runs: number;
  wickets: number;
  legalBalls: number;
  extras: {
    wide: number;
    noball: number;
    bye: number;
    legbye: number;
  };
  strikerId: string | null;
  nonStrikerId: string | null;
  currentBowlerId: string | null;
  lastOverBowlerId: string | null;
  battingOrder: string[];
  batterStats: Record<string, BatterInningsStat>;
  bowlerOrder: string[];
  bowlerStats: Record<string, BowlerInningsStat>;
  fallOfWickets: FallOfWicket[];
  deliveries: DeliveryEvent[];
  currentOverDeliveries: DeliveryEvent[];
  completedOvers: OverSummary[];
  needsNextBowler: boolean;
  isFreeHit?: boolean;
  isCompleted: boolean;
  endReason?: 'all_out' | 'overs_completed' | 'target_chased' | 'ended_early' | 'abandoned';
}

export type MatchStatus = 'live' | 'innings_break' | 'completed';

export interface MatchSnapshot {
  status: MatchStatus;
  currentInningsIndex: 0 | 1;
  innings: [InningsState, InningsState | null];
  target: number | null;
  resultText: string | null;
}

export interface MatchState extends MatchSnapshot {
  id: string;
  title: string;
  tournamentName?: string;
  rules: MatchRules;
  teams: [Team, Team];
  toss?: MatchToss | null;
  createdAt: number;
}

export interface ScoringInput {
  runsOffBat?: number;
  extraType?: ExtraType | null;
  extraAdditionalRuns?: number; // additional runs completed on wide/noball, or total runs on bye/legbye
  isWicket?: boolean;
  dismissalType?: DismissalType;
  dismissedSide?: 'striker' | 'nonStriker';
  fielderId?: string;
  nextBatterId?: string;
}
