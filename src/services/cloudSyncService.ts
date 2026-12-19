import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { AppLanguage, normalizeLanguage } from '../i18n/translations';
import { MatchSnapshot, MatchState, Player, Team } from '../types/cricket';
import { sortPlayersByPoolOrder } from '../utils/cricketEngine';

export interface AccountWorkspaceData {
  ownerUid?: string | null;
  hasStartedMatch?: boolean;
  language: AppLanguage;
  match: MatchState;
  undoStack: MatchSnapshot[];
  matchHistory: MatchState[];
  customPlayers?: Player[];
  explicitRolePlayerIds?: string[];
}

export type SyncStatus = 'saved_gmail' | 'offline_synced' | 'syncing' | 'local_only';

const STORAGE_PREFIX = 'msi_cricket_world_acct_';
const STORAGE_VERSION = 'v3';

// Track doc IDs already created in Firestore so subsequent writes use updateDoc cleanly
const knownMatchDocs = new Set<string>();
const knownCompletedMatchDocs = new Set<string>();
const knownTeamDocs = new Set<string>();
const knownPlayerDocs = new Set<string>();

export function getAccountStorageKey(uid: string | null): string {
  return `${STORAGE_PREFIX}${uid ? uid : 'guest'}_${STORAGE_VERSION}`;
}

export function clearLegacyAccountCaches(uid: string | null): void {
  try {
    const scope = uid ? uid : 'guest';
    localStorage.removeItem(`${STORAGE_PREFIX}${scope}_v1`);
    localStorage.removeItem(`${STORAGE_PREFIX}${scope}_v2`);
    localStorage.removeItem(`${STORAGE_PREFIX}${scope}`);
  } catch {
    // ignore storage access errors
  }
}

export function clearFirestoreSessionCaches(): void {
  knownMatchDocs.clear();
  knownCompletedMatchDocs.clear();
  knownTeamDocs.clear();
  knownPlayerDocs.clear();
}

export function clearLocalAccountWorkspace(uid: string | null): void {
  clearLegacyAccountCaches(uid);
  try {
    localStorage.removeItem(getAccountStorageKey(uid));
  } catch {
    // ignore storage access errors
  }
}

export function loadLocalAccountWorkspace(uid: string | null): AccountWorkspaceData | null {
  clearLegacyAccountCaches(uid);
  const expectedOwner = uid ?? 'guest';
  try {
    const raw = localStorage.getItem(getAccountStorageKey(uid));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AccountWorkspaceData;
    // Reject and purge any cache stamped with a different account owner
    if (parsed?.ownerUid && parsed.ownerUid !== expectedOwner) {
      localStorage.removeItem(getAccountStorageKey(uid));
      return null;
    }
    if (parsed?.match?.teams?.length === 2 && parsed.match.innings?.[0]) {
      return {
        ownerUid: expectedOwner,
        hasStartedMatch: Boolean(parsed.hasStartedMatch),
        language: normalizeLanguage(parsed.language),
        match: parsed.match,
        undoStack: Array.isArray(parsed.undoStack) ? parsed.undoStack : [],
        matchHistory: Array.isArray(parsed.matchHistory) ? parsed.matchHistory : [],
        ...(Array.isArray(parsed.customPlayers) ? { customPlayers: parsed.customPlayers } : {}),
      };
    }
  } catch {
    // ignore malformed cache
  }
  return null;
}

export function saveLocalAccountWorkspace(
  uid: string | null,
  data: AccountWorkspaceData
): void {
  const expectedOwner = uid ?? 'guest';
  try {
    localStorage.setItem(
      getAccountStorageKey(uid),
      JSON.stringify({
        ...data,
        ownerUid: expectedOwner,
      })
    );
  } catch {
    // ignore storage quota errors
  }
}

function sanitizePhotoUrlForCloud(url: string): string {
  if (!url || url.startsWith('data:') || url.length > 500) {
    return '';
  }
  return url;
}

function sanitizeTeamsForCloud(teams: [Team, Team]): [Team, Team] {
  return teams.map((team) => ({
    ...team,
    players: team.players.map((p) => ({
      ...p,
      photoUrl: sanitizePhotoUrlForCloud(p.photoUrl),
    })),
  })) as [Team, Team];
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `id_${Date.now()}`;
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

export function mergeCloudTeamsIntoMatch(
  matchTeams: [Team, Team],
  cloudTeams: Team[]
): [Team, Team] {
  // Track authoritative team ownership from cloud so transferred players (e.g. pool_08) never duplicate
  const cloudOwnerByPlayerId = new Map<string, string>();
  for (const ct of cloudTeams) {
    for (const p of ct.players) {
      cloudOwnerByPlayerId.set(p.id, ct.id);
    }
  }

  return matchTeams.map((localTeam) => {
    const cloudTeam = cloudTeams.find((ct) => ct.id === localTeam.id);
    if (!cloudTeam) return localTeam;

    const cloudPlayerMap = new Map(cloudTeam.players.map((p) => [p.id, p]));
    const mergedPlayers: Player[] = [];
    for (const lp of localTeam.players) {
      const cloudOwner = cloudOwnerByPlayerId.get(lp.id);
      if (cloudOwner && cloudOwner !== localTeam.id) {
        continue;
      }
      const cp = cloudPlayerMap.get(lp.id);
      if (!cp) {
        mergedPlayers.push(lp);
        continue;
      }
      cloudPlayerMap.delete(lp.id);
      mergedPlayers.push({
        ...cp,
        photoUrl: cp.photoUrl || lp.photoUrl,
      });
    }

    for (const extraCloudPlayer of cloudPlayerMap.values()) {
      mergedPlayers.push(extraCloudPlayer);
    }

    const mergedIdSet = new Set(mergedPlayers.map((p) => p.id));
    const cleanedBench = localTeam.benchPlayerIds?.filter((id) => mergedIdSet.has(id));
    const nextCaptainId =
      localTeam.captainId && mergedIdSet.has(localTeam.captainId)
        ? localTeam.captainId
        : mergedPlayers[0]?.id;
    const nextViceCaptainId =
      localTeam.viceCaptainId &&
      mergedIdSet.has(localTeam.viceCaptainId) &&
      localTeam.viceCaptainId !== nextCaptainId
        ? localTeam.viceCaptainId
        : undefined;
    const nextWicketKeeperId =
      localTeam.wicketKeeperId && mergedIdSet.has(localTeam.wicketKeeperId)
        ? localTeam.wicketKeeperId
        : undefined;

    return {
      ...localTeam,
      name: cloudTeam.name || localTeam.name,
      shortName: cloudTeam.shortName || localTeam.shortName,
      accent: cloudTeam.accent || localTeam.accent,
      captainId: nextCaptainId,
      ...(nextViceCaptainId ? { viceCaptainId: nextViceCaptainId } : { viceCaptainId: undefined }),
      ...(nextWicketKeeperId ? { wicketKeeperId: nextWicketKeeperId } : { wicketKeeperId: undefined }),
      ...(cleanedBench ? { benchPlayerIds: cleanedBench } : {}),
      players: sortPlayersByPoolOrder(mergedPlayers),
    };
  }) as [Team, Team];
}

export async function ensureUserProfile(
  user: User,
  language: AppLanguage,
  activeMatchId: string | null
): Promise<AppLanguage> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email: (user.email || 'user@gmail.com').slice(0, 200),
        displayName: (user.displayName || user.email || 'Cricket Scorer').slice(0, 120),
        photoURL: sanitizePhotoUrlForCloud(user.photoURL ?? ''),
        language,
        activeMatchId: activeMatchId ? sanitizeId(activeMatchId) : null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return language;
    }
    const existing = snap.data();
    return normalizeLanguage(existing?.language ?? language);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserPreferences(
  uid: string,
  prefs: { language?: AppLanguage; activeMatchId?: string }
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const updatePayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (prefs.language) updatePayload.language = prefs.language;
    if (prefs.activeMatchId) updatePayload.activeMatchId = sanitizeId(prefs.activeMatchId);
    await updateDoc(ref, updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncTeamToCloud(uid: string, team: Team): Promise<void> {
  const teamId = sanitizeId(team.id);
  const path = `users/${uid}/teams/${teamId}`;
  const ref = doc(db, 'users', uid, 'teams', teamId);
  try {
    const exists = knownTeamDocs.has(path) || (await getDoc(ref)).exists();
    if (!exists) {
      await setDoc(ref, {
        id: teamId,
        ownerId: uid,
        name: team.name.slice(0, 100),
        shortName: team.shortName.slice(0, 8),
        accent: team.accent,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      knownTeamDocs.add(path);
    } else {
      knownTeamDocs.add(path);
      await updateDoc(ref, {
        name: team.name.slice(0, 100),
        shortName: team.shortName.slice(0, 8),
        accent: team.accent,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncPlayerToCloud(
  uid: string,
  player: Player,
  teamId: string
): Promise<void> {
  const playerId = sanitizeId(player.id);
  const safeTeamId = sanitizeId(teamId);
  const path = `users/${uid}/players/${playerId}`;
  const ref = doc(db, 'users', uid, 'players', playerId);
  try {
    const exists = knownPlayerDocs.has(path) || (await getDoc(ref)).exists();
    const safeAge = Math.max(10, Math.min(75, Math.round(player.age) || 24));
    const safeJersey = Math.max(0, Math.min(999, Math.round(player.jerseyNumber) || 0));
    const safePhoto = sanitizePhotoUrlForCloud(player.photoUrl);

    if (!exists) {
      await setDoc(ref, {
        id: playerId,
        ownerId: uid,
        teamId: safeTeamId,
        name: player.name.slice(0, 100),
        age: safeAge,
        role: player.role,
        battingStyle: player.battingStyle,
        bowlingStyle: player.bowlingStyle.slice(0, 60),
        photoUrl: safePhoto,
        jerseyNumber: safeJersey,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      knownPlayerDocs.add(path);
    } else {
      knownPlayerDocs.add(path);
      await updateDoc(ref, {
        teamId: safeTeamId,
        name: player.name.slice(0, 100),
        age: safeAge,
        role: player.role,
        battingStyle: player.battingStyle,
        bowlingStyle: player.bowlingStyle.slice(0, 60),
        photoUrl: safePhoto,
        jerseyNumber: safeJersey,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePlayerFromCloud(uid: string, playerId: string): Promise<void> {
  const safeId = sanitizeId(playerId);
  const path = `users/${uid}/players/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'players', safeId));
    knownPlayerDocs.delete(path);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveMatchToCloud(uid: string, match: MatchState): Promise<void> {
  const matchId = sanitizeId(match.id);
  const path = `users/${uid}/matches/${matchId}`;
  if (knownCompletedMatchDocs.has(path)) {
    return;
  }

  const ref = doc(db, 'users', uid, 'matches', matchId);
  const cleanTeams = stripUndefinedDeep(sanitizeTeamsForCloud(match.teams));
  const cleanInnings = stripUndefinedDeep(
    match.innings.filter((i): i is NonNullable<typeof i> => i !== null)
  );

  const safeRules = {
    oversLimit: Math.max(1, Math.min(50, Math.round(match.rules.oversLimit))),
    playersPerSide: Math.max(2, Math.min(15, Math.round(match.rules.playersPerSide))),
    wideExtraRun: Boolean(match.rules.wideExtraRun),
    noBallExtraRun: Boolean(match.rules.noBallExtraRun),
    autoRotateStrike: Boolean(match.rules.autoRotateStrike),
    freeHitOnNoBall: Boolean(match.rules.freeHitOnNoBall),
    maxOversPerBowler:
      typeof match.rules.maxOversPerBowler === 'number' &&
      Number.isInteger(match.rules.maxOversPerBowler) &&
      match.rules.maxOversPerBowler >= 1 &&
      match.rules.maxOversPerBowler <= 5
        ? match.rules.maxOversPerBowler
        : null,
  };
  const safeTournamentName =
    typeof match.tournamentName === 'string' && match.tournamentName.trim()
      ? match.tournamentName.trim().slice(0, 100)
      : null;
  const safeToss = match.toss ? stripUndefinedDeep(match.toss) : null;

  try {
    let exists = knownMatchDocs.has(path);
    if (!exists) {
      const snap = await getDoc(ref);
      exists = snap.exists();
      if (exists && snap.data()?.status === 'completed') {
        knownCompletedMatchDocs.add(path);
        return;
      }
    }

    if (!exists) {
      await setDoc(ref, {
        id: matchId,
        ownerId: uid,
        title: (match.title || 'MSI Match').slice(0, 150),
        tournamentName: safeTournamentName,
        status: match.status,
        rules: safeRules,
        teams: cleanTeams,
        currentInningsIndex: match.currentInningsIndex,
        innings: cleanInnings,
        target: match.target ?? null,
        resultText: match.resultText ? match.resultText.slice(0, 300) : null,
        toss: safeToss,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      knownMatchDocs.add(path);
      if (match.status === 'completed') {
        knownCompletedMatchDocs.add(path);
      }
    } else {
      knownMatchDocs.add(path);
      await updateDoc(ref, {
        title: (match.title || 'MSI Match').slice(0, 150),
        tournamentName: safeTournamentName,
        status: match.status,
        rules: safeRules,
        teams: cleanTeams,
        currentInningsIndex: match.currentInningsIndex,
        innings: cleanInnings,
        target: match.target ?? null,
        resultText: match.resultText ? match.resultText.slice(0, 300) : null,
        toss: safeToss,
        updatedAt: serverTimestamp(),
      });
      if (match.status === 'completed') {
        knownCompletedMatchDocs.add(path);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMatchFromCloud(uid: string, matchId: string): Promise<void> {
  const safeId = sanitizeId(matchId);
  const path = `users/${uid}/matches/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'matches', safeId));
    knownMatchDocs.delete(path);
    knownCompletedMatchDocs.delete(path);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadCloudMatches(uid: string): Promise<MatchState[]> {
  const path = `users/${uid}/matches`;
  try {
    const q = query(
      collection(db, 'users', uid, 'matches'),
      where('ownerId', '==', uid),
      limit(40)
    );
    const snap = await getDocs(q);
    const list: MatchState[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const docPath = `users/${uid}/matches/${docSnap.id}`;
      knownMatchDocs.add(docPath);
      if (d.status === 'completed') {
        knownCompletedMatchDocs.add(docPath);
      }
      const inningsTuple: [MatchState['innings'][0], MatchState['innings'][1]] = [
        d.innings?.[0],
        d.innings?.[1] ?? null,
      ];
      if (inningsTuple[0] && Array.isArray(d.teams) && d.teams.length === 2) {
        list.push({
          id: d.id,
          title: d.title,
          ...(typeof d.tournamentName === 'string' && d.tournamentName.trim()
            ? { tournamentName: d.tournamentName.trim() }
            : {}),
          status: d.status,
          rules: d.rules,
          teams: d.teams as [Team, Team],
          currentInningsIndex: d.currentInningsIndex ?? 0,
          innings: inningsTuple,
          target: d.target ?? null,
          resultText: d.resultText ?? null,
          toss: d.toss ?? null,
          createdAt: d.createdAt?.toMillis ? d.createdAt.toMillis() : Date.now(),
        });
      }
    });
    return list.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadCloudTeamsAndPlayers(uid: string): Promise<Team[] | null> {
  const teamsPath = `users/${uid}/teams`;
  const playersPath = `users/${uid}/players`;
  try {
    const teamsSnap = await getDocs(
      query(collection(db, 'users', uid, 'teams'), where('ownerId', '==', uid), limit(10))
    );
    if (teamsSnap.empty) return null;

    const playersSnap = await getDocs(
      query(collection(db, 'users', uid, 'players'), where('ownerId', '==', uid), limit(100))
    );

    const playersByTeam: Record<string, Player[]> = {};
    playersSnap.forEach((docSnap) => {
      const p = docSnap.data();
      knownPlayerDocs.add(`users/${uid}/players/${docSnap.id}`);
      const tId = String(p.teamId);
      if (!playersByTeam[tId]) playersByTeam[tId] = [];
      playersByTeam[tId].push({
        id: p.id,
        name: p.name,
        age: p.age,
        role: p.role,
        battingStyle: p.battingStyle,
        bowlingStyle: p.bowlingStyle,
        photoUrl: p.photoUrl ?? '',
        jerseyNumber: p.jerseyNumber ?? 0,
      });
    });

    const teams: Team[] = [];
    teamsSnap.forEach((docSnap) => {
      const t = docSnap.data();
      knownTeamDocs.add(`users/${uid}/teams/${docSnap.id}`);
      teams.push({
        id: t.id,
        name: t.name,
        shortName: t.shortName,
        accent: t.accent === 'amber' ? 'amber' : 'emerald',
        players: sortPlayersByPoolOrder(playersByTeam[t.id] ?? []),
      });
    });

    return teams.length === 2 ? teams : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `${teamsPath} | ${playersPath}`);
  }
}

export async function loadCloudPoolPlayers(uid: string): Promise<Player[]> {
  const playersPath = `users/${uid}/players`;
  try {
    const playersSnap = await getDocs(
      query(collection(db, 'users', uid, 'players'), where('ownerId', '==', uid), limit(150))
    );
    const poolPlayers: Player[] = [];
    playersSnap.forEach((docSnap) => {
      const p = docSnap.data();
      knownPlayerDocs.add(`users/${uid}/players/${docSnap.id}`);
      if (String(p.teamId) === 'pool') {
        poolPlayers.push({
          id: p.id,
          name: p.name,
          age: p.age,
          role: p.role,
          battingStyle: p.battingStyle,
          bowlingStyle: p.bowlingStyle,
          photoUrl: p.photoUrl ?? '',
          jerseyNumber: p.jerseyNumber ?? 0,
        });
      }
    });
    return sortPlayersByPoolOrder(poolPlayers);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, playersPath);
  }
}

