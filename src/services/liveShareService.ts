import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { MatchState } from '../types/cricket';
import {
  calculateEconomy,
  calculateRunRate,
  calculateStrikeRate,
  formatOvers,
  getPlayerById,
  getTeamById,
  isPlayerCaptain,
} from '../utils/cricketEngine';

const SHARE_MAP_KEY = 'msi_live_share_ids_v1';
const knownShareDocs = new Set<string>();

export interface LiveShareBatter {
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  sr: string;
  isCaptain: boolean;
}

export interface LiveShareBowler {
  name: string;
  overs: string;
  maidens: number;
  runs: number;
  wickets: number;
  eco: string;
  isCaptain: boolean;
}

export interface LiveSharePayload {
  shareId: string;
  ownerId: string;
  matchId: string;
  title: string;
  status: 'live' | 'innings_break' | 'completed';
  oversLimit: number;
  target: number | null;
  resultText: string | null;
  currentInningsNumber: 1 | 2;
  battingTeamName: string;
  battingTeamShort: string;
  battingTeamAccent: 'emerald' | 'amber';
  bowlingTeamName: string;
  bowlingTeamShort: string;
  runs: number;
  wickets: number;
  legalBalls: number;
  crr: string;
  rrr: string;
  extrasTotal: number;
  isFreeHit: boolean;
  firstInningsSummary: string | null;
  striker: LiveShareBatter | null;
  nonStriker: LiveShareBatter | null;
  bowler: LiveShareBowler | null;
  currentOverNumber: number;
  currentOverRuns: number;
  thisOver: string[];
  updatedAtMs?: number;
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `id_${Date.now()}`;
}

function generateShareId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let rand = '';
  const buf = new Uint32Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(buf);
    for (let i = 0; i < buf.length; i += 1) {
      rand += chars[buf[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 12; i += 1) {
      rand += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return `msl_${rand}`;
}

function readShareMap(): Record<string, string> {
  try {
    const raw = localStorage.getItem(SHARE_MAP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeShareMap(map: Record<string, string>): void {
  try {
    localStorage.setItem(SHARE_MAP_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function getStoredShareId(matchId: string): string | null {
  const map = readShareMap();
  const existing = map[matchId];
  return typeof existing === 'string' && existing.length >= 4 ? existing : null;
}

export function getOrCreateShareId(matchId: string): string {
  const map = readShareMap();
  const existing = map[matchId];
  if (typeof existing === 'string' && /^[a-zA-Z0-9_-]{4,128}$/.test(existing)) {
    return existing;
  }
  const created = generateShareId();
  map[matchId] = created;
  writeShareMap(map);
  return created;
}

export function buildLiveShareUrl(shareId: string): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}?live=${encodeURIComponent(shareId)}`;
}

export function buildLiveShareMessage(match: MatchState, url?: string): string {
  const inn = match.innings[match.currentInningsIndex];
  if (!inn) {
    return url ? `${match.title}\n${url}` : match.title;
  }
  const battingTeam = getTeamById(match.teams, inn.battingTeamId);
  const bowlingTeam = getTeamById(match.teams, inn.bowlingTeamId);
  const oversStr = `${formatOvers(inn.legalBalls)}/${match.rules.oversLimit}.0`;

  const lines: string[] = [
    `🏏 ${match.title}`,
    `${battingTeam.name}: ${inn.runs}/${inn.wickets} (${oversStr} ov) vs ${bowlingTeam.name}`,
  ];

  if (match.status === 'completed' && match.resultText) {
    lines.push(match.resultText);
  } else if (inn.inningsNumber === 2 && match.target !== null) {
    const remBalls = Math.max(0, match.rules.oversLimit * 6 - inn.legalBalls);
    const need = Math.max(0, match.target - inn.runs);
    lines.push(`Target: ${match.target} · Need ${need} from ${remBalls} balls`);
  }

  if (url) {
    lines.push(`Watch live: ${url}`);
  }
  return lines.join('\n');
}

function buildLiveSharePayload(
  uid: string,
  shareId: string,
  match: MatchState
): Omit<LiveSharePayload, 'updatedAtMs'> {
  const inn = match.innings[match.currentInningsIndex] ?? match.innings[0];
  const battingTeam = getTeamById(match.teams, inn.battingTeamId);
  const bowlingTeam = getTeamById(match.teams, inn.bowlingTeamId);
  const inn1 = match.innings[0];

  const strikerPlayer = getPlayerById(match.teams, inn.strikerId);
  const nonStrikerPlayer = getPlayerById(match.teams, inn.nonStrikerId);
  const bowlerPlayer = getPlayerById(match.teams, inn.currentBowlerId);

  const strikerStat = inn.strikerId ? inn.batterStats[inn.strikerId] : undefined;
  const nonStrikerStat = inn.nonStrikerId
    ? inn.batterStats[inn.nonStrikerId]
    : undefined;
  const bowlerStat = inn.currentBowlerId
    ? inn.bowlerStats[inn.currentBowlerId]
    : undefined;

  const oversLimit = Math.max(1, Math.min(50, Math.round(match.rules.oversLimit)));
  const totalAllowedBalls = oversLimit * 6;
  const remainingBalls = Math.max(0, totalAllowedBalls - inn.legalBalls);
  const runsNeeded =
    match.target !== null ? Math.max(0, match.target - inn.runs) : null;
  const rrr =
    runsNeeded !== null && remainingBalls > 0
      ? ((runsNeeded * 6) / remainingBalls).toFixed(2)
      : runsNeeded === 0
      ? '0.00'
      : '--';

  const rawOver =
    inn.isCompleted && inn.legalBalls > 0
      ? Math.ceil(inn.legalBalls / 6)
      : Math.floor(inn.legalBalls / 6) + 1;
  const currentOverNumber = Math.min(oversLimit, Math.max(1, rawOver));
  const currentOverRuns = Math.max(
    0,
    Math.min(
      200,
      inn.currentOverDeliveries.reduce((sum, d) => sum + d.totalRuns, 0)
    )
  );

  const firstInningsSummary =
    inn.inningsNumber === 2 && inn1
      ? `${getTeamById(match.teams, inn1.battingTeamId).shortName} ${inn1.runs}/${inn1.wickets} (${formatOvers(inn1.legalBalls)})`.slice(
          0,
          120
        )
      : null;

  const extrasTotal = Math.max(
    0,
    Math.min(
      1000,
      inn.extras.wide + inn.extras.noball + inn.extras.bye + inn.extras.legbye
    )
  );

  const clampInt = (n: number, max: number) =>
    Math.max(0, Math.min(max, Math.round(n) || 0));

  const striker: LiveShareBatter | null = strikerPlayer
    ? {
        name: strikerPlayer.name.slice(0, 100),
        runs: clampInt(strikerStat?.runs ?? 0, 2000),
        balls: clampInt(strikerStat?.balls ?? 0, 2000),
        fours: clampInt(strikerStat?.fours ?? 0, 500),
        sixes: clampInt(strikerStat?.sixes ?? 0, 500),
        sr: String(
          calculateStrikeRate(strikerStat?.runs ?? 0, strikerStat?.balls ?? 0)
        ).slice(0, 16),
        isCaptain: isPlayerCaptain(battingTeam, strikerPlayer.id),
      }
    : null;

  const nonStriker: LiveShareBatter | null = nonStrikerPlayer
    ? {
        name: nonStrikerPlayer.name.slice(0, 100),
        runs: clampInt(nonStrikerStat?.runs ?? 0, 2000),
        balls: clampInt(nonStrikerStat?.balls ?? 0, 2000),
        fours: clampInt(nonStrikerStat?.fours ?? 0, 500),
        sixes: clampInt(nonStrikerStat?.sixes ?? 0, 500),
        sr: String(
          calculateStrikeRate(
            nonStrikerStat?.runs ?? 0,
            nonStrikerStat?.balls ?? 0
          )
        ).slice(0, 16),
        isCaptain: isPlayerCaptain(battingTeam, nonStrikerPlayer.id),
      }
    : null;

  const bowler: LiveShareBowler | null = bowlerPlayer
    ? {
        name: bowlerPlayer.name.slice(0, 100),
        overs: formatOvers(bowlerStat?.ballsBowled ?? 0).slice(0, 16),
        maidens: clampInt(bowlerStat?.maidens ?? 0, 100),
        runs: clampInt(bowlerStat?.runsConceded ?? 0, 1000),
        wickets: clampInt(bowlerStat?.wickets ?? 0, 20),
        eco: String(
          calculateEconomy(
            bowlerStat?.runsConceded ?? 0,
            bowlerStat?.ballsBowled ?? 0
          )
        ).slice(0, 16),
        isCaptain: isPlayerCaptain(bowlingTeam, bowlerPlayer.id),
      }
    : null;

  return {
    shareId: sanitizeId(shareId),
    ownerId: sanitizeId(uid),
    matchId: sanitizeId(match.id),
    title: (match.title || 'MSI Cricket Match').slice(0, 150),
    status: match.status,
    oversLimit,
    target: match.target !== null ? clampInt(match.target, 5000) : null,
    resultText: match.resultText ? match.resultText.slice(0, 300) : null,
    currentInningsNumber: inn.inningsNumber,
    battingTeamName: (battingTeam.name || 'Team 1').slice(0, 100),
    battingTeamShort: (battingTeam.shortName || 'T1').slice(0, 8),
    battingTeamAccent: battingTeam.accent === 'amber' ? 'amber' : 'emerald',
    bowlingTeamName: (bowlingTeam.name || 'Team 2').slice(0, 100),
    bowlingTeamShort: (bowlingTeam.shortName || 'T2').slice(0, 8),
    runs: clampInt(inn.runs, 5000),
    wickets: clampInt(inn.wickets, 20),
    legalBalls: clampInt(inn.legalBalls, 500),
    crr: String(calculateRunRate(inn.runs, inn.legalBalls)).slice(0, 16),
    rrr: rrr.slice(0, 16),
    extrasTotal,
    isFreeHit: Boolean(match.rules.freeHitOnNoBall && inn.isFreeHit),
    firstInningsSummary,
    striker,
    nonStriker,
    bowler,
    currentOverNumber,
    currentOverRuns,
    thisOver: inn.currentOverDeliveries
      .slice(-25)
      .map((d) => String(d.label || '0').slice(0, 12)),
  };
}

export async function publishLiveShareSnapshot(
  uid: string,
  shareId: string,
  match: MatchState
): Promise<void> {
  const safeShareId = sanitizeId(shareId);
  const path = `liveShares/${safeShareId}`;
  const ref = doc(db, 'liveShares', safeShareId);
  const payload = buildLiveSharePayload(uid, safeShareId, match);

  try {
    const exists = knownShareDocs.has(path) || (await getDoc(ref)).exists();
    if (!exists) {
      await setDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      knownShareDocs.add(path);
    } else {
      knownShareDocs.add(path);
      await updateDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
