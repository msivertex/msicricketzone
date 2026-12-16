import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { AppLanguage } from '../i18n/translations';
import { MatchState } from '../types/cricket';
import {
  calculateEconomy,
  calculateRunRate,
  calculateStrikeRate,
  formatMatchResultDisplay,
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
  tournamentName?: string | null;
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

function createAndStoreFreshShareId(matchId: string): string {
  const map = readShareMap();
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
    const cleanTourney = match.tournamentName?.trim();
    const header = cleanTourney ? `${cleanTourney}\n${match.title}` : match.title;
    return url ? `${header}\n${url}` : header;
  }
  const battingTeam = getTeamById(match.teams, inn.battingTeamId);
  const bowlingTeam = getTeamById(match.teams, inn.bowlingTeamId);
  const oversStr = `${formatOvers(inn.legalBalls)}/${match.rules.oversLimit}.0`;

  const cleanTourney = match.tournamentName?.trim();
  const lines: string[] = [];
  if (cleanTourney) {
    lines.push(`🏆 ${cleanTourney}`);
  }
  lines.push(
    `🏏 ${match.title}`,
    `${battingTeam.name}: ${inn.runs}/${inn.wickets} (${oversStr} ov) vs ${bowlingTeam.name}`
  );

  if (match.status === 'completed') {
    const cleanResult = formatMatchResultDisplay(match);
    if (cleanResult) lines.push(cleanResult);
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
  const clampInt = (n: number, max: number) =>
    Math.max(0, Math.min(max, Math.round(Number(n) || 0)));

  const sliceUnicode = (val: string, maxLen: number): string =>
    Array.from(val).slice(0, maxLen).join('');

  const safeStr = (val: unknown, fallback: string, maxLen: number): string => {
    const trimmed = String(val ?? '').trim();
    return sliceUnicode(trimmed || fallback, maxLen);
  };

  const currentOverRuns = clampInt(
    inn.currentOverDeliveries.reduce((sum, d) => sum + (Number(d.totalRuns) || 0), 0),
    200
  );

  const firstInningsSummary =
    inn.inningsNumber === 2 && inn1
      ? sliceUnicode(
          `${getTeamById(match.teams, inn1.battingTeamId).shortName} ${inn1.runs}/${inn1.wickets} (${formatOvers(inn1.legalBalls)})`,
          120
        )
      : null;

  const extrasTotal = clampInt(
    (Number(inn.extras.wide) || 0) +
      (Number(inn.extras.noball) || 0) +
      (Number(inn.extras.bye) || 0) +
      (Number(inn.extras.legbye) || 0),
    1000
  );

  const striker: LiveShareBatter | null = strikerPlayer
    ? {
        name: safeStr(strikerPlayer.name, 'Batter', 100),
        runs: clampInt(strikerStat?.runs ?? 0, 2000),
        balls: clampInt(strikerStat?.balls ?? 0, 2000),
        fours: clampInt(strikerStat?.fours ?? 0, 500),
        sixes: clampInt(strikerStat?.sixes ?? 0, 500),
        sr: safeStr(
          calculateStrikeRate(strikerStat?.runs ?? 0, strikerStat?.balls ?? 0),
          '0.0',
          16
        ),
        isCaptain: isPlayerCaptain(battingTeam, strikerPlayer.id),
      }
    : null;

  const nonStriker: LiveShareBatter | null = nonStrikerPlayer
    ? {
        name: safeStr(nonStrikerPlayer.name, 'Batter', 100),
        runs: clampInt(nonStrikerStat?.runs ?? 0, 2000),
        balls: clampInt(nonStrikerStat?.balls ?? 0, 2000),
        fours: clampInt(nonStrikerStat?.fours ?? 0, 500),
        sixes: clampInt(nonStrikerStat?.sixes ?? 0, 500),
        sr: safeStr(
          calculateStrikeRate(
            nonStrikerStat?.runs ?? 0,
            nonStrikerStat?.balls ?? 0
          ),
          '0.0',
          16
        ),
        isCaptain: isPlayerCaptain(battingTeam, nonStrikerPlayer.id),
      }
    : null;

  const bowler: LiveShareBowler | null = bowlerPlayer
    ? {
        name: safeStr(bowlerPlayer.name, 'Bowler', 100),
        overs: safeStr(formatOvers(bowlerStat?.ballsBowled ?? 0), '0.0', 16),
        maidens: clampInt(bowlerStat?.maidens ?? 0, 100),
        runs: clampInt(bowlerStat?.runsConceded ?? 0, 1000),
        wickets: clampInt(bowlerStat?.wickets ?? 0, 20),
        eco: safeStr(
          calculateEconomy(
            bowlerStat?.runsConceded ?? 0,
            bowlerStat?.ballsBowled ?? 0
          ),
          '0.00',
          16
        ),
        isCaptain: isPlayerCaptain(bowlingTeam, bowlerPlayer.id),
      }
    : null;

  return {
    shareId: sanitizeId(shareId),
    ownerId: sanitizeId(uid),
    matchId: sanitizeId(match.id),
    title: safeStr(match.title, 'MSI Cricket Match', 150),
    tournamentName: match.tournamentName?.trim()
      ? sliceUnicode(match.tournamentName.trim(), 100)
      : null,
    status: match.status,
    oversLimit,
    target:
      match.target !== null && match.target !== undefined
        ? clampInt(match.target, 5000)
        : null,
    resultText: (() => {
      const clean = formatMatchResultDisplay(match);
      return clean ? sliceUnicode(String(clean), 300) : null;
    })(),
    currentInningsNumber: inn.inningsNumber === 2 ? 2 : 1,
    battingTeamName: safeStr(battingTeam.name, 'Team 1', 100),
    battingTeamShort: safeStr(battingTeam.shortName, 'T1', 8),
    battingTeamAccent: battingTeam.accent === 'amber' ? 'amber' : 'emerald',
    bowlingTeamName: safeStr(bowlingTeam.name, 'Team 2', 100),
    bowlingTeamShort: safeStr(bowlingTeam.shortName, 'T2', 8),
    runs: clampInt(inn.runs, 5000),
    wickets: clampInt(inn.wickets, 20),
    legalBalls: clampInt(inn.legalBalls, 500),
    crr: safeStr(calculateRunRate(inn.runs, inn.legalBalls), '0.00', 16),
    rrr: safeStr(rrr, '--', 16),
    extrasTotal,
    isFreeHit: Boolean(match.rules.freeHitOnNoBall && inn.isFreeHit),
    firstInningsSummary,
    striker,
    nonStriker,
    bowler,
    currentOverNumber: Math.min(50, Math.max(1, Math.round(currentOverNumber) || 1)),
    currentOverRuns,
    thisOver: inn.currentOverDeliveries
      .slice(-25)
      .map((d) => sliceUnicode(String(d.label || '0'), 12)),
  };
}

function isFirestoreErrorCode(error: unknown, target: string): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = (error as { code?: unknown }).code;
  if (typeof code === 'string' && code.includes(target)) return true;
  const msg = (error as { message?: unknown }).message;
  return typeof msg === 'string' && msg.toLowerCase().includes(target.toLowerCase());
}

export function classifyLiveShareError(
  error: unknown,
  lang: AppLanguage
): string {
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');
  let parsedError = rawMessage;
  try {
    const parsed = JSON.parse(rawMessage) as { error?: string };
    if (typeof parsed?.error === 'string' && parsed.error.trim()) {
      parsedError = parsed.error;
    }
  } catch {
    // not JSON-wrapped
  }

  const lower = parsedError.toLowerCase();

  if (lower.includes('permission') || lower.includes('insufficient')) {
    return lang === 'bn'
      ? 'অনুমতির সমস্যা হয়েছে (permission-denied)। Google অ্যাকাউন্ট থেকে সাইন আউট করে আবার সাইন ইন করুন অথবা পরে চেষ্টা করুন।'
      : 'Permission was denied by Firestore (permission-denied). Please sign out and sign back in with Google, or check that the database rules are deployed.';
  }
  if (lower.includes('unauthenticated')) {
    return lang === 'bn'
      ? 'আপনার সাইন-ইন সেশন শেষ হয়ে গেছে। আবার Google দিয়ে সাইন ইন করুন।'
      : 'Your sign-in session expired. Please sign in with Google again.';
  }
  if (lower.includes('quota') || lower.includes('resource-exhausted')) {
    return lang === 'bn'
      ? 'দৈনিক Firestore সীমা শেষ হয়ে গেছে। পরে আবার চেষ্টা করুন।'
      : 'Daily Firestore quota has been reached. Please try again after the quota resets.';
  }
  if (
    lower.includes('offline') ||
    lower.includes('unavailable') ||
    lower.includes('network') ||
    lower.includes('failed to fetch')
  ) {
    return lang === 'bn'
      ? 'ইন্টারনেট সংযোগ বা সার্ভারের সাথে যুক্ত হওয়া যায়নি। সংযোগ দেখে আবার চেষ্টা করুন।'
      : 'Could not reach the live score server. Check your internet connection and tap Retry.';
  }
  if (lower.includes('not-found') || lower.includes('no document to update')) {
    return lang === 'bn'
      ? 'আগের লাইভ লিংকটি পাওয়া যায়নি। নতুন লিংক তৈরি করতে আবার চেষ্টা করুন।'
      : 'The previous live link was not found on the server. Tap Retry to create a new one.';
  }

  const compact = parsedError.replace(/\s+/g, ' ').trim().slice(0, 140);
  return lang === 'bn'
    ? `লাইভ আপডেট চালু করা যায়নি: ${compact || 'অজানা ত্রুটি'}`
    : `Could not publish live link: ${compact || 'Unknown error'}`;
}

export async function publishLiveShareSnapshot(
  uid: string,
  shareId: string,
  match: MatchState
): Promise<string> {
  let activeShareId = sanitizeId(shareId);
  let path = `liveShares/${activeShareId}`;
  let ref = doc(db, 'liveShares', activeShareId);
  let payload = buildLiveSharePayload(uid, activeShareId, match);

  let exists = knownShareDocs.has(path);
  if (!exists) {
    try {
      const snap = await getDoc(ref);
      exists = snap.exists();
      if (exists) {
        const existingData = snap.data();
        if (
          existingData?.ownerId !== payload.ownerId ||
          existingData?.matchId !== payload.matchId
        ) {
          // Stale or mismatched local shareId — create a brand new doc instead of returning silently
          activeShareId = createAndStoreFreshShareId(match.id);
          path = `liveShares/${activeShareId}`;
          ref = doc(db, 'liveShares', activeShareId);
          payload = buildLiveSharePayload(uid, activeShareId, match);
          exists = false;
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  if (!exists) {
    try {
      await setDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      knownShareDocs.add(path);
      return activeShareId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      knownShareDocs.add(path);
      return activeShareId;
    } catch (error) {
      if (isFirestoreErrorCode(error, 'not-found')) {
        knownShareDocs.delete(path);
        try {
          await setDoc(ref, {
            ...payload,
            updatedAt: serverTimestamp(),
          });
          knownShareDocs.add(path);
          return activeShareId;
        } catch (createError) {
          handleFirestoreError(createError, OperationType.CREATE, path);
        }
      }
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}
