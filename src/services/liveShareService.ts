import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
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

const LEGACY_SHARE_MAP_KEY = 'msi_live_share_ids_v1';
const SHARE_MAP_KEY_PREFIX = 'msi_live_share_ids_v2_';
// Keyed by `${ownerUid}:liveShares/${shareId}` so switching accounts never skips ownership check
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

function getShareMapKey(ownerUid?: string | null): string {
  const scope = ownerUid ? sanitizeId(ownerUid) : 'guest';
  return `${SHARE_MAP_KEY_PREFIX}${scope}`;
}

export function clearLiveShareSessionCaches(ownerUid?: string | null): void {
  knownShareDocs.clear();
  try {
    localStorage.removeItem(LEGACY_SHARE_MAP_KEY);
    if (ownerUid !== undefined) {
      localStorage.removeItem(getShareMapKey(ownerUid));
    }
  } catch {
    // ignore storage errors
  }
}

function readShareMap(ownerUid?: string | null): Record<string, string> {
  try {
    // Drop legacy unscoped share map so old account shareIds cannot leak across accounts
    localStorage.removeItem(LEGACY_SHARE_MAP_KEY);
    const raw = localStorage.getItem(getShareMapKey(ownerUid));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeShareMap(map: Record<string, string>, ownerUid?: string | null): void {
  try {
    localStorage.setItem(getShareMapKey(ownerUid), JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function getStoredShareId(
  matchId: string,
  ownerUid?: string | null
): string | null {
  const map = readShareMap(ownerUid);
  const existing = map[matchId];
  return typeof existing === 'string' && existing.length >= 4 ? existing : null;
}

export function getOrCreateShareId(
  matchId: string,
  ownerUid?: string | null
): string {
  const map = readShareMap(ownerUid);
  const existing = map[matchId];
  if (typeof existing === 'string' && /^[a-zA-Z0-9_-]{4,128}$/.test(existing)) {
    return existing;
  }
  const created = generateShareId();
  map[matchId] = created;
  writeShareMap(map, ownerUid);
  return created;
}

function createAndStoreFreshShareId(
  matchId: string,
  ownerUid?: string | null
): string {
  const map = readShareMap(ownerUid);
  const created = generateShareId();
  map[matchId] = created;
  writeShareMap(map, ownerUid);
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

export function buildLiveSharePayload(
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

  const oversLimit = Math.max(
    1,
    Math.min(50, Math.round(Number(match.rules.oversLimit) || 10))
  );
  const totalAllowedBalls = oversLimit * 6;
  const remainingBalls = Math.max(0, totalAllowedBalls - inn.legalBalls);
  const normalizedTarget = (() => {
    if (match.target === null || match.target === undefined) return null;
    const rounded = Math.round(Number(match.target));
    return Number.isFinite(rounded) && rounded >= 1
      ? Math.min(5000, rounded)
      : null;
  })();
  const runsNeeded =
    normalizedTarget !== null ? Math.max(0, normalizedTarget - inn.runs) : null;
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

  // Firestore rules string.size() measures UTF-8 bytes, not JS UTF-16 code units or code points.
  const sliceUtf8Bytes = (val: string, maxBytes: number): string => {
    const chars = Array.from(val);
    let out = '';
    let bytes = 0;
    for (const ch of chars) {
      const code = ch.codePointAt(0) ?? 0;
      const chBytes = code <= 0x7f ? 1 : code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4;
      if (bytes + chBytes > maxBytes) break;
      out += ch;
      bytes += chBytes;
    }
    return out;
  };

  const safeStr = (val: unknown, fallback: string, maxBytes: number): string => {
    const trimmed = String(val ?? '').trim();
    const sliced = sliceUtf8Bytes(trimmed, maxBytes).trim();
    return sliced || sliceUtf8Bytes(fallback, maxBytes);
  };

  const currentOverRuns = clampInt(
    inn.currentOverDeliveries.reduce((sum, d) => sum + (Number(d.totalRuns) || 0), 0),
    200
  );

  const firstInningsSummary =
    inn.inningsNumber === 2 && inn1
      ? sliceUtf8Bytes(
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

  const status: LiveSharePayload['status'] =
    match.status === 'completed' || match.status === 'innings_break'
      ? match.status
      : 'live';

  return {
    shareId: sanitizeId(shareId),
    ownerId: uid.trim(),
    matchId: sanitizeId(match.id),
    title: safeStr(match.title, 'MSI Cricket Match', 150),
    tournamentName: match.tournamentName?.trim()
      ? sliceUtf8Bytes(match.tournamentName.trim(), 100) || null
      : null,
    status,
    oversLimit,
    target: normalizedTarget,
    resultText: (() => {
      const clean = formatMatchResultDisplay(match);
      return clean ? sliceUtf8Bytes(String(clean), 300) || null : null;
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
      .map((d) => sliceUtf8Bytes(String(d.label || '0'), 12) || '0'),
  };
}

function utf8ByteLength(val: string): number {
  let bytes = 0;
  for (const ch of Array.from(val)) {
    const code = ch.codePointAt(0) ?? 0;
    bytes += code <= 0x7f ? 1 : code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4;
  }
  return bytes;
}

function isRuleValidId(val: unknown): val is string {
  return (
    typeof val === 'string' &&
    utf8ByteLength(val) >= 1 &&
    utf8ByteLength(val) <= 128 &&
    /^[a-zA-Z0-9_-]+$/.test(val)
  );
}

function isRuleInt(val: unknown, min: number, max: number): boolean {
  return typeof val === 'number' && Number.isInteger(val) && val >= min && val <= max;
}

export function validateLiveSharePayload(
  payload: Omit<LiveSharePayload, 'updatedAtMs'>,
  pathShareId: string,
  authUid: string | null
): string[] {
  const fails: string[] = [];
  if (!authUid) fails.push('auth:missing');
  if (!isRuleValidId(pathShareId) || utf8ByteLength(pathShareId) < 4) {
    fails.push('path.shareId');
  }
  if (authUid && payload.ownerId !== authUid) fails.push('ownerId!=auth.uid');

  const requiredKeys = [
    'shareId', 'ownerId', 'matchId', 'title', 'status', 'oversLimit',
    'currentInningsNumber', 'battingTeamName', 'battingTeamShort', 'battingTeamAccent',
    'bowlingTeamName', 'bowlingTeamShort', 'runs', 'wickets', 'legalBalls',
    'crr', 'rrr', 'extrasTotal', 'isFreeHit', 'currentOverNumber', 'currentOverRuns',
    'thisOver',
  ];
  const allowedKeys = [
    ...requiredKeys,
    'tournamentName', 'target', 'resultText', 'firstInningsSummary',
    'striker', 'nonStriker', 'bowler',
  ];
  const keys = Object.keys(payload);
  for (const k of requiredKeys) {
    if (!keys.includes(k)) fails.push(`missing:${k}`);
  }
  for (const k of keys) {
    if (!allowedKeys.includes(k)) fails.push(`extra:${k}`);
  }

  if (!isRuleValidId(payload.shareId) || payload.shareId !== pathShareId || utf8ByteLength(payload.shareId) < 4) {
    fails.push('shareId');
  }
  if (!isRuleValidId(payload.ownerId)) fails.push('ownerId');
  if (!isRuleValidId(payload.matchId)) fails.push('matchId');
  if (typeof payload.title !== 'string' || utf8ByteLength(payload.title) < 1 || utf8ByteLength(payload.title) > 150) {
    fails.push('title');
  }
  if (payload.tournamentName != null && (typeof payload.tournamentName !== 'string' || utf8ByteLength(payload.tournamentName) > 100)) {
    fails.push('tournamentName');
  }
  if (!['live', 'innings_break', 'completed'].includes(payload.status)) fails.push('status');
  if (!isRuleInt(payload.oversLimit, 1, 50)) fails.push('oversLimit');
  if (payload.target !== null && !isRuleInt(payload.target, 1, 5000)) fails.push('target');
  if (payload.resultText !== null && (typeof payload.resultText !== 'string' || utf8ByteLength(payload.resultText) > 300)) {
    fails.push('resultText');
  }
  if (payload.currentInningsNumber !== 1 && payload.currentInningsNumber !== 2) {
    fails.push('currentInningsNumber');
  }
  if (typeof payload.battingTeamName !== 'string' || utf8ByteLength(payload.battingTeamName) < 1 || utf8ByteLength(payload.battingTeamName) > 100) {
    fails.push('battingTeamName');
  }
  if (typeof payload.battingTeamShort !== 'string' || utf8ByteLength(payload.battingTeamShort) < 1 || utf8ByteLength(payload.battingTeamShort) > 8) {
    fails.push('battingTeamShort');
  }
  if (payload.battingTeamAccent !== 'emerald' && payload.battingTeamAccent !== 'amber') {
    fails.push('battingTeamAccent');
  }
  if (typeof payload.bowlingTeamName !== 'string' || utf8ByteLength(payload.bowlingTeamName) < 1 || utf8ByteLength(payload.bowlingTeamName) > 100) {
    fails.push('bowlingTeamName');
  }
  if (typeof payload.bowlingTeamShort !== 'string' || utf8ByteLength(payload.bowlingTeamShort) < 1 || utf8ByteLength(payload.bowlingTeamShort) > 8) {
    fails.push('bowlingTeamShort');
  }
  if (!isRuleInt(payload.runs, 0, 5000)) fails.push('runs');
  if (!isRuleInt(payload.wickets, 0, 20)) fails.push('wickets');
  if (!isRuleInt(payload.legalBalls, 0, 500)) fails.push('legalBalls');
  if (typeof payload.crr !== 'string' || utf8ByteLength(payload.crr) < 1 || utf8ByteLength(payload.crr) > 16) fails.push('crr');
  if (typeof payload.rrr !== 'string' || utf8ByteLength(payload.rrr) < 1 || utf8ByteLength(payload.rrr) > 16) fails.push('rrr');
  if (!isRuleInt(payload.extrasTotal, 0, 1000)) fails.push('extrasTotal');
  if (typeof payload.isFreeHit !== 'boolean') fails.push('isFreeHit');
  if (payload.firstInningsSummary !== null && (typeof payload.firstInningsSummary !== 'string' || utf8ByteLength(payload.firstInningsSummary) > 120)) {
    fails.push('firstInningsSummary');
  }
  for (const field of ['striker', 'nonStriker'] as const) {
    const b = payload[field];
    if (b === null) continue;
    const bKeys = ['name', 'runs', 'balls', 'fours', 'sixes', 'sr', 'isCaptain'];
    if (Object.keys(b).length !== 7 || !bKeys.every((k) => k in b)) fails.push(`${field}.keys`);
    if (typeof b.name !== 'string' || utf8ByteLength(b.name) < 1 || utf8ByteLength(b.name) > 100) fails.push(`${field}.name`);
    if (!isRuleInt(b.runs, 0, 2000)) fails.push(`${field}.runs`);
    if (!isRuleInt(b.balls, 0, 2000)) fails.push(`${field}.balls`);
    if (!isRuleInt(b.fours, 0, 500)) fails.push(`${field}.fours`);
    if (!isRuleInt(b.sixes, 0, 500)) fails.push(`${field}.sixes`);
    if (typeof b.sr !== 'string' || utf8ByteLength(b.sr) < 1 || utf8ByteLength(b.sr) > 16) fails.push(`${field}.sr`);
    if (typeof b.isCaptain !== 'boolean') fails.push(`${field}.isCaptain`);
  }
  if (payload.bowler !== null) {
    const b = payload.bowler;
    const bKeys = ['name', 'overs', 'maidens', 'runs', 'wickets', 'eco', 'isCaptain'];
    if (Object.keys(b).length !== 7 || !bKeys.every((k) => k in b)) fails.push('bowler.keys');
    if (typeof b.name !== 'string' || utf8ByteLength(b.name) < 1 || utf8ByteLength(b.name) > 100) fails.push('bowler.name');
    if (typeof b.overs !== 'string' || utf8ByteLength(b.overs) < 1 || utf8ByteLength(b.overs) > 16) fails.push('bowler.overs');
    if (!isRuleInt(b.maidens, 0, 100)) fails.push('bowler.maidens');
    if (!isRuleInt(b.runs, 0, 1000)) fails.push('bowler.runs');
    if (!isRuleInt(b.wickets, 0, 20)) fails.push('bowler.wickets');
    if (typeof b.eco !== 'string' || utf8ByteLength(b.eco) < 1 || utf8ByteLength(b.eco) > 16) fails.push('bowler.eco');
    if (typeof b.isCaptain !== 'boolean') fails.push('bowler.isCaptain');
  }
  if (!isRuleInt(payload.currentOverNumber, 1, 50)) fails.push('currentOverNumber');
  if (!isRuleInt(payload.currentOverRuns, 0, 200)) fails.push('currentOverRuns');
  if (!Array.isArray(payload.thisOver) || payload.thisOver.length > 25) fails.push('thisOver');

  return fails;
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
  let opContext = '';
  let missingAuth = false;
  let authUidTag = '';
  try {
    const parsed = JSON.parse(rawMessage) as {
      error?: string;
      operationType?: string;
      path?: string | null;
      authInfo?: { userId?: string | null; emailVerified?: boolean | null };
    };
    if (typeof parsed?.error === 'string' && parsed.error.trim()) {
      parsedError = parsed.error;
    }
    if (parsed?.operationType && parsed?.path) {
      authUidTag = parsed?.authInfo?.userId ? ' · uid=ok' : '';
      const evTag =
        parsed?.authInfo?.emailVerified === false
          ? ' · ev=no'
          : parsed?.authInfo?.emailVerified === true
          ? ' · ev=yes'
          : '';
      opContext = ` [${parsed.operationType} ${parsed.path}${authUidTag}${evTag}]`;
    }
    if (parsed?.authInfo && !parsed.authInfo.userId) {
      missingAuth = true;
    }
  } catch {
    // not JSON-wrapped
  }

  const lower = parsedError.toLowerCase();

  if (missingAuth || lower.includes('unauthenticated')) {
    return lang === 'bn'
      ? 'আপনার সাইন-ইন সেশন শেষ হয়ে গেছে। আবার Google দিয়ে সাইন ইন করুন।'
      : 'Your sign-in session expired. Please sign in with Google again.';
  }
  if (lower.includes('permission') || lower.includes('insufficient')) {
    return lang === 'bn'
      ? `অনুমতির সমস্যা হয়েছে (permission-denied)${opContext}। Google অ্যাকাউন্ট থেকে সাইন আউট করে আবার সাইন ইন করুন অথবা পরে চেষ্টা করুন।`
      : `Permission was denied by Firestore (permission-denied)${opContext}. Please sign out and sign back in with Google, or check that the database rules are deployed.`;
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
  const liveUser = auth.currentUser;
  if (!liveUser || !liveUser.uid) {
    handleFirestoreError(
      new Error('unauthenticated: Sign in with Google to publish a live link.'),
      OperationType.CREATE,
      `liveShares/${sanitizeId(shareId)}`
    );
  }
  // Always use the live Firebase Auth UID verbatim so request.auth.uid == incoming().ownerId
  let ownerUid = liveUser.uid;
  if (uid && uid !== ownerUid) {
    console.warn('Live share owner UID mismatch; using auth.currentUser.uid');
  }
  let activeShareId = sanitizeId(shareId);
  if (activeShareId.length < 4) {
    activeShareId = createAndStoreFreshShareId(match.id, ownerUid);
  }
  let path = `liveShares/${activeShareId}`;
  let cacheKey = `${ownerUid}:${path}`;
  let ref = doc(db, 'liveShares', activeShareId);
  let payload = buildLiveSharePayload(ownerUid, activeShareId, match);

  const rotateToFreshShareId = () => {
    activeShareId = createAndStoreFreshShareId(match.id, ownerUid);
    path = `liveShares/${activeShareId}`;
    cacheKey = `${ownerUid}:${path}`;
    ref = doc(db, 'liveShares', activeShareId);
    payload = buildLiveSharePayload(ownerUid, activeShareId, match);
  };

  const immutableFieldsMatch = (
    existingData: Record<string, unknown> | undefined
  ): boolean =>
    existingData?.shareId === payload.shareId &&
    existingData?.ownerId === payload.ownerId &&
    existingData?.matchId === payload.matchId;

  let exists = knownShareDocs.has(cacheKey);
  if (!exists) {
    try {
      const snap = await getDoc(ref);
      exists = snap.exists();
      if (exists && !immutableFieldsMatch(snap.data())) {
        // Immutable field mismatch (shareId/ownerId/matchId) — rotate to a brand-new doc
        rotateToFreshShareId();
        exists = false;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  const writeSnapshot = () =>
    setDoc(ref, {
      ...payload,
      updatedAt: serverTimestamp(),
    });

  const logWriteDiagnostics = (stage: string) => {
    console.error('Live share write rejected:', stage, {
      path,
      exists,
      authUid: auth.currentUser?.uid ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      payloadKeys: Object.keys(payload),
      shareId: payload.shareId,
      ownerId: payload.ownerId,
      matchId: payload.matchId,
      status: payload.status,
      oversLimit: payload.oversLimit,
      target: payload.target,
      currentInningsNumber: payload.currentInningsNumber,
      currentOverNumber: payload.currentOverNumber,
      runs: payload.runs,
      wickets: payload.wickets,
      legalBalls: payload.legalBalls,
      thisOverLen: payload.thisOver.length,
    });
  };

  const preflightErrors = validateLiveSharePayload(payload, activeShareId, ownerUid);
  if (preflightErrors.length > 0) {
    handleFirestoreError(
      new Error(`invalid-live-share-payload: ${preflightErrors.join(', ')}`),
      exists ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }

  try {
    // Full setDoc (no merge) handles both create and update cleanly and strips any legacy fields
    await writeSnapshot();
    knownShareDocs.add(cacheKey);
    return activeShareId;
  } catch (error) {
    if (isFirestoreErrorCode(error, 'permission-denied')) {
      logWriteDiagnostics('initial');
      knownShareDocs.delete(cacheKey);
      try {
        if (auth.currentUser) {
          await auth.currentUser.getIdToken(true);
          ownerUid = auth.currentUser.uid;
          cacheKey = `${ownerUid}:${path}`;
          payload = buildLiveSharePayload(ownerUid, activeShareId, match);
        }
      } catch {
        // proceed with re-check even if token refresh fails
      }

      try {
        const snap = await getDoc(ref);
        exists = snap.exists();
        if (exists && !immutableFieldsMatch(snap.data())) {
          rotateToFreshShareId();
          exists = false;
        }
      } catch {
        // keep current target and let the retry surface the exact write error
      }

      try {
        await writeSnapshot();
        knownShareDocs.add(cacheKey);
        return activeShareId;
      } catch (retryError) {
        logWriteDiagnostics('retry');
        handleFirestoreError(
          retryError,
          exists ? OperationType.UPDATE : OperationType.CREATE,
          path
        );
      }
    }
    handleFirestoreError(
      error,
      exists ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}
