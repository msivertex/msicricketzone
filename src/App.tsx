import { useCallback, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signOut,
  User,
} from 'firebase/auth';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ClipboardList,
  CloudOff,
  Flag,
  Globe,
  History,
  LogIn,
  Plus,
  Radio,
  Settings,
  Users,
} from 'lucide-react';
import { AccountModal } from './components/AccountModal';
import { ActivePlayersPanel } from './components/ActivePlayersPanel';
import { BowlerSelectorModal } from './components/BowlerSelectorModal';
import { BrandWordmark } from './components/BrandWordmark';
import { BroadcastScoreboard } from './components/BroadcastScoreboard';
import { EndInningsModal } from './components/EndInningsModal';
import { EndMatchModal } from './components/EndMatchModal';
import { LiveViewerPage } from './components/LiveViewerPage';
import { MatchHistoryTab } from './components/MatchHistoryTab';
import { MatchSetupTab } from './components/MatchSetupTab';
import { NewMatchModal } from './components/NewMatchModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ReplacePlayerModal } from './components/ReplacePlayerModal';
import { ScorecardTab } from './components/ScorecardTab';
import { ScoringConsole } from './components/ScoringConsole';
import { ShareLiveModal } from './components/ShareLiveModal';
import { SquadDirectoryTab } from './components/SquadDirectoryTab';
import { StartInningsModal } from './components/StartInningsModal';
import { StartMatchHome } from './components/StartMatchHome';
import { WelcomeScreen } from './components/WelcomeScreen';
import { WicketModal } from './components/WicketModal';
import { BRAND_LOGO_URL } from './constants/brand';
import {
  applyRosterV4MigrationToTeams,
  createDemoMatchWithUndo,
  isLegacyPlayerId,
  matchHasLegacyPlayers,
} from './data/demoData';
import { AuthErrorNotice } from './components/AuthErrorNotice';
import { auth } from './firebase';
import {
  AuthErrorState,
  checkGoogleRedirectResult,
  extractAuthError,
  signInWithGoogleSmart,
} from './utils/authHelpers';
import {
  AppLanguage,
  getTranslations,
  normalizeLanguage,
} from './i18n/translations';
import {
  AccountWorkspaceData,
  clearFirestoreSessionCaches,
  clearLocalAccountWorkspace,
  deleteMatchFromCloud,
  deletePlayerFromCloud,
  ensureUserProfile,
  loadCloudMatches,
  loadCloudPoolPlayers,
  loadCloudTeamsAndPlayers,
  loadLocalAccountWorkspace,
  mergeCloudTeamsIntoMatch,
  saveLocalAccountWorkspace,
  saveMatchToCloud,
  syncPlayerToCloud,
  syncTeamToCloud,
  SyncStatus,
  updateUserPreferences,
} from './services/cloudSyncService';
import {
  buildLiveShareMessage,
  buildLiveShareUrl,
  classifyLiveShareError,
  clearLiveShareSessionCaches,
  getOrCreateShareId,
  getStoredShareId,
  publishLiveShareSnapshot,
} from './services/liveShareService';
import type { LiveShareModalState } from './components/ShareLiveModal';
import {
  MatchRules,
  MatchSnapshot,
  MatchState,
  MatchToss,
  Player,
  ScoringInput,
  Team,
} from './types/cricket';
import {
  abandonMatch,
  applyDelivery,
  cloneMatchSnapshot,
  collectPlayerPool,
  createInitialInnings,
  endCurrentInningsManually,
  endMatchWithResult,
  getTeamById,
  replaceMatchPlayer,
  setCurrentBowler,
  startSecondInnings,
  swapStrikeManually,
} from './utils/cricketEngine';

type AppTab = 'live' | 'scorecard' | 'history' | 'squads' | 'setup';

const MAX_UNDO_HISTORY = 80;

function upsertMatchInHistory(history: MatchState[], match: MatchState): MatchState[] {
  const idx = history.findIndex((m) => m.id === match.id);
  if (idx === -1) return [match, ...history];
  const copy = [...history];
  copy[idx] = match;
  return copy;
}

const ROSTER_V4_MIGRATED_KEY_PREFIX = 'msi_roster_v4_migrated_';

function isRosterV4Migrated(scope: string): boolean {
  try {
    return localStorage.getItem(`${ROSTER_V4_MIGRATED_KEY_PREFIX}${scope}`) === '1';
  } catch {
    return false;
  }
}

function markRosterV4Migrated(scope: string): void {
  try {
    localStorage.setItem(`${ROSTER_V4_MIGRATED_KEY_PREFIX}${scope}`, '1');
  } catch {
    // ignore storage access errors
  }
}

function migrateWorkspaceRosterV4(
  data: AccountWorkspaceData,
  scope: string
): AccountWorkspaceData {
  if (isRosterV4Migrated(scope)) return data;
  const result = applyRosterV4MigrationToTeams(data.match.teams);
  markRosterV4Migrated(scope);
  if (!result.changed) return data;
  const nextMatch: MatchState = {
    ...data.match,
    teams: result.teams,
  };
  return {
    ...data,
    match: nextMatch,
    matchHistory:
      data.match.status !== 'completed'
        ? upsertMatchInHistory(data.matchHistory, nextMatch)
        : data.matchHistory,
  };
}

function createFreshWorkspace(
  language: AppLanguage = 'en',
  ownerUid: string | null = 'guest'
): AccountWorkspaceData {
  const demo = createDemoMatchWithUndo();
  markRosterV4Migrated(ownerUid ?? 'guest');
  // Backing template holds the default FF (16) / CR (18) squad pool and default rules only.
  // No match is active until the user explicitly starts or resumes one.
  return {
    ownerUid: ownerUid ?? 'guest',
    hasStartedMatch: false,
    language,
    match: demo.match,
    undoStack: [],
    matchHistory: [],
    customPlayers: [],
    explicitRolePlayerIds: [],
  };
}

function buildInitialGuestWorkspace(): AccountWorkspaceData {
  // Always boot unauthenticated/Guest state fresh at 0/0 with default FF/CR squads
  return createFreshWorkspace('en', 'guest');
}

export default function App() {
  const [liveShareParam] = useState<string | null>(() => {
    try {
      const val = new URLSearchParams(window.location.search).get('live');
      return val && /^[a-zA-Z0-9_-]{4,128}$/.test(val) ? val : null;
    } catch {
      return null;
    }
  });

  if (liveShareParam) {
    return <LiveViewerPage shareId={liveShareParam} />;
  }

  return <ScorerApp />;
}

function ScorerApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guestAccepted, setGuestAccepted] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<AuthErrorState | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local_only');

  const [workspace, setWorkspace] = useState<AccountWorkspaceData>(() =>
    buildInitialGuestWorkspace()
  );

  const [activeTab, setActiveTab] = useState<AppTab>('live');
  const [scorecardMatchId, setScorecardMatchId] = useState<string | null>(null);

  const [wicketModalOpen, setWicketModalOpen] = useState(false);
  const [bowlerModalMode, setBowlerModalMode] = useState<
    'end_of_over' | 'manual' | null
  >(null);
  const [secondInningsModalOpen, setSecondInningsModalOpen] = useState(false);
  const [newMatchModalOpen, setNewMatchModalOpen] = useState(false);
  const [endInningsModalOpen, setEndInningsModalOpen] = useState(false);
  const [endMatchModalOpen, setEndMatchModalOpen] = useState(false);
  const [replaceModalOpen, setReplaceModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [sharingLive, setSharingLive] = useState(false);
  const [shareModalData, setShareModalData] = useState<{
    url: string;
    message: string;
    syncState: LiveShareModalState;
    errorMessage?: string | null;
  } | null>(null);

  const cloudSaveTimerRef = useRef<number | null>(null);
  const liveShareTimerRef = useRef<number | null>(null);
  const liveShareFirstPendingRef = useRef<number | null>(null);
  const liveShareInFlightRef = useRef(false);
  const liveSharePendingMatchRef = useRef<MatchState | null>(null);
  const skipNextCloudSaveRef = useRef(false);
  const prevUidRef = useRef<string | null>(null);
  const activeAuthUidRef = useRef<string | null>(null);
  const hydratingAuthRef = useRef(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const workspaceRef = useRef<AccountWorkspaceData>(workspace);
  workspaceRef.current = workspace;

  useEffect(() => {
    if (!langMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(event.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen]);

  const { match, undoStack, matchHistory, language } = workspace;
  const t = getTranslations(language);

  // Sync workspace to per-account localStorage only when auth state and workspace owner match
  useEffect(() => {
    if (!authReady || hydratingAuthRef.current) return;
    const expectedOwner = user?.uid ?? 'guest';
    if (workspace.ownerUid && workspace.ownerUid !== expectedOwner) return;
    if (!user && !guestAccepted) return;
    saveLocalAccountWorkspace(user?.uid ?? null, {
      ...workspace,
      ownerUid: expectedOwner,
    });
  }, [workspace, user, authReady, guestAccepted]);

  // Debounced Firestore sync when signed in and a real match is active
  useEffect(() => {
    if (!authReady || !user || !workspace.hasStartedMatch) return;
    if (skipNextCloudSaveRef.current) {
      skipNextCloudSaveRef.current = false;
      return;
    }

    if (cloudSaveTimerRef.current) {
      window.clearTimeout(cloudSaveTimerRef.current);
    }

    cloudSaveTimerRef.current = window.setTimeout(async () => {
      if (!navigator.onLine) {
        setSyncStatus('offline_synced');
        return;
      }
      setSyncStatus('syncing');
      try {
        await saveMatchToCloud(user.uid, match);
        setSyncStatus('saved_gmail');
      } catch {
        setSyncStatus('offline_synced');
      }
    }, 1500);

    return () => {
      if (cloudSaveTimerRef.current) {
        window.clearTimeout(cloudSaveTimerRef.current);
      }
    };
  }, [match, user, authReady, workspace.hasStartedMatch]);

  // Flush queued live-share updates immediately (serializes concurrent writes so no ball is lost)
  const flushLiveShare = useCallback(
    async (overrideMatch?: MatchState) => {
      if (!authReady || !user || !navigator.onLine) return;
      if (!workspaceRef.current.hasStartedMatch) return;
      if (activeAuthUidRef.current !== user.uid) return;
      const targetMatch = overrideMatch ?? liveSharePendingMatchRef.current;
      if (!targetMatch) return;
      const storedShareId = getStoredShareId(targetMatch.id, user.uid);
      if (!storedShareId) return;

      if (liveShareInFlightRef.current) {
        liveSharePendingMatchRef.current = targetMatch;
        return;
      }

      liveShareInFlightRef.current = true;
      liveSharePendingMatchRef.current = null;
      liveShareFirstPendingRef.current = null;

      try {
        await publishLiveShareSnapshot(user.uid, storedShareId, targetMatch);
      } catch (err) {
        console.error('Background live share update failed:', err);
      } finally {
        liveShareInFlightRef.current = false;
        const queued = liveSharePendingMatchRef.current;
        if (queued && navigator.onLine && activeAuthUidRef.current === user.uid) {
          void flushLiveShare(queued);
        }
      }
    },
    [authReady, user]
  );

  // Keep already-shared live links updated within ~1-2s on every scored ball
  useEffect(() => {
    if (!authReady || !user || !workspace.hasStartedMatch) return;
    const shareId = getStoredShareId(match.id, user.uid);
    if (!shareId) return;

    liveSharePendingMatchRef.current = match;
    if (liveShareFirstPendingRef.current === null) {
      liveShareFirstPendingRef.current = Date.now();
    }

    if (liveShareTimerRef.current) {
      window.clearTimeout(liveShareTimerRef.current);
      liveShareTimerRef.current = null;
    }

    const elapsed = Date.now() - liveShareFirstPendingRef.current;
    const delay = elapsed >= 1500 ? 0 : 450;

    liveShareTimerRef.current = window.setTimeout(() => {
      liveShareTimerRef.current = null;
      void flushLiveShare();
    }, delay);

    return () => {
      if (liveShareTimerRef.current) {
        window.clearTimeout(liveShareTimerRef.current);
        liveShareTimerRef.current = null;
      }
    };
  }, [match, user, authReady, workspace.hasStartedMatch, flushLiveShare]);

  // Flush pending live updates when switching to WhatsApp or coming back online
  useEffect(() => {
    if (!authReady || !user) return;
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden' && workspaceRef.current.hasStartedMatch) {
        void flushLiveShare(workspaceRef.current.match);
      }
    };
    const handleOnline = () => {
      if (workspaceRef.current.hasStartedMatch) {
        void flushLiveShare(workspaceRef.current.match);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('online', handleOnline);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('online', handleOnline);
    };
  }, [authReady, user, flushLiveShare]);

  // Check for returning Google redirect sign-in result on app startup
  useEffect(() => {
    let active = true;
    void checkGoogleRedirectResult().then(({ error }) => {
      if (!active || !error) return;
      if (
        error.code &&
        error.code !== 'auth/no-auth-event' &&
        error.code !== 'auth/null-user'
      ) {
        setAuthError(error);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Listen to Firebase Auth state & hydrate per-account cloud + local data
  useEffect(() => {
    const cancelPendingSyncTimers = () => {
      if (cloudSaveTimerRef.current) {
        window.clearTimeout(cloudSaveTimerRef.current);
        cloudSaveTimerRef.current = null;
      }
      if (liveShareTimerRef.current) {
        window.clearTimeout(liveShareTimerRef.current);
        liveShareTimerRef.current = null;
      }
      liveSharePendingMatchRef.current = null;
      liveShareFirstPendingRef.current = null;
    };

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      cancelPendingSyncTimers();

      if (!firebaseUser) {
        const hadSignedInUser = Boolean(prevUidRef.current);
        const previousUid = prevUidRef.current;
        prevUidRef.current = null;
        activeAuthUidRef.current = null;
        hydratingAuthRef.current = false;

        if (hadSignedInUser) {
          if (previousUid) {
            clearLocalAccountWorkspace(previousUid);
            clearLiveShareSessionCaches(previousUid);
          }
          clearLocalAccountWorkspace(null);
          clearLiveShareSessionCaches(null);
          clearFirestoreSessionCaches();
          setShareModalData(null);
          setScorecardMatchId(null);
          setActiveTab('live');
          setGuestAccepted(false);
        }

        skipNextCloudSaveRef.current = true;
        setUser(null);
        setAuthReady(true);
        setWorkspace(createFreshWorkspace(workspaceRef.current.language, 'guest'));
        setSyncStatus('local_only');
        return;
      }

      const reqUid = firebaseUser.uid;
      const switchedFromAnotherUser =
        Boolean(prevUidRef.current) && prevUidRef.current !== reqUid;
      if (switchedFromAnotherUser) {
        const previousUid = prevUidRef.current;
        if (previousUid) {
          clearLocalAccountWorkspace(previousUid);
          clearLiveShareSessionCaches(previousUid);
        }
        clearFirestoreSessionCaches();
      }
      // Always wipe Guest cache when transitioning into a signed-in Google account
      clearLocalAccountWorkspace(null);
      clearLiveShareSessionCaches(null);

      prevUidRef.current = reqUid;
      activeAuthUidRef.current = reqUid;
      hydratingAuthRef.current = true;

      setAuthError(null);
      setShareModalData(null);
      setScorecardMatchId(null);
      setActiveTab('live');
      setUser(firebaseUser);
      setAuthReady(true);

      // Load ONLY this Gmail account's local cache; otherwise start on Start Match menu with FF/CR pool only.
      // Never inherit Guest or another account's workspace, and never auto-start a match.
      const localAcct = loadLocalAccountWorkspace(reqUid);
      const hasStartedRealLocalMatch = Boolean(
        !switchedFromAnotherUser &&
          localAcct?.hasStartedMatch &&
          localAcct.match.id !== 'match_demo_001'
      );
      const seedSource: AccountWorkspaceData = localAcct
        ? migrateWorkspaceRosterV4(
            {
              ...localAcct,
              ownerUid: reqUid,
              hasStartedMatch: hasStartedRealLocalMatch,
            },
            reqUid
          )
        : createFreshWorkspace('en', reqUid);

      skipNextCloudSaveRef.current = true;
      setWorkspace(seedSource);
      setSyncStatus('syncing');

      try {
        const cloudLang = await ensureUserProfile(
          firebaseUser,
          seedSource.language,
          hasStartedRealLocalMatch ? seedSource.match.id : null
        );
        if (activeAuthUidRef.current !== reqUid) return;

        const [cloudMatches, cloudTeams, cloudPoolPlayers] = await Promise.all([
          loadCloudMatches(reqUid),
          loadCloudTeamsAndPlayers(reqUid),
          loadCloudPoolPlayers(reqUid),
        ]);
        if (activeAuthUidRef.current !== reqUid) return;

        // Detect legacy 22-player seed (dhk_*/ctg_*) in Firestore & replace cleanly once
        const cloudAllPlayers = cloudTeams
          ? cloudTeams.flatMap((ct) => ct.players)
          : [];
        const hasLegacyCloudPlayers = cloudAllPlayers.some((p) =>
          isLegacyPlayerId(p.id)
        );
        const hasNewPoolPlayers = cloudAllPlayers.some((p) =>
          p.id.startsWith('pool_')
        );

        let effectiveCloudTeams = cloudTeams;
        let effectiveCloudMatches = cloudMatches;

        const wasV4Migrated = isRosterV4Migrated(reqUid);

        if (hasLegacyCloudPlayers && !hasNewPoolPlayers) {
          for (const legacyP of cloudAllPlayers) {
            if (isLegacyPlayerId(legacyP.id)) {
              await deletePlayerFromCloud(reqUid, legacyP.id).catch(() => {});
            }
          }
          for (const m of cloudMatches) {
            if (m.id === 'match_demo_001' && matchHasLegacyPlayers(m)) {
              await deleteMatchFromCloud(reqUid, m.id).catch(() => {});
            }
          }

          const fresh = createDemoMatchWithUndo();
          for (const team of fresh.match.teams) {
            await syncTeamToCloud(reqUid, team);
            for (const player of team.players) {
              await syncPlayerToCloud(reqUid, player, team.id);
            }
          }

          effectiveCloudTeams = fresh.match.teams;
          effectiveCloudMatches = cloudMatches.filter(
            (m) => !(m.id === 'match_demo_001' && matchHasLegacyPlayers(m))
          );
          markRosterV4Migrated(reqUid);
        } else if (!cloudTeams) {
          // Seed clean 34-player FF/CR teams & players pool on first sign-in for this account (no auto-started match)
          for (const team of seedSource.match.teams) {
            await syncTeamToCloud(reqUid, team);
            for (const player of team.players) {
              await syncPlayerToCloud(reqUid, player, team.id);
            }
          }
          markRosterV4Migrated(reqUid);
        } else if (
          effectiveCloudTeams &&
          effectiveCloudTeams.length === 2 &&
          !wasV4Migrated
        ) {
          const mig = applyRosterV4MigrationToTeams(
            effectiveCloudTeams as [Team, Team]
          );
          if (mig.changed) {
            for (const tid of mig.changedTeamIds) {
              const tm = mig.teams.find((tItem) => tItem.id === tid);
              if (tm) {
                await syncTeamToCloud(reqUid, tm);
              }
            }
            for (const item of mig.changedPlayers) {
              await syncPlayerToCloud(reqUid, item.player, item.teamId);
            }
            effectiveCloudTeams = mig.teams;
          }
          markRosterV4Migrated(reqUid);
        }

        if (activeAuthUidRef.current !== reqUid) return;

        // Strict account isolation: keep ONLY this account's real cloud matches (+ own unsynced local cache if any)
        const mergedMap = new Map<string, MatchState>();
        if (localAcct) {
          for (const m of localAcct.matchHistory) {
            if (!(m.id === 'match_demo_001' && matchHasLegacyPlayers(m))) {
              mergedMap.set(m.id, m);
            }
          }
        }
        for (const m of effectiveCloudMatches) {
          if (!(m.id === 'match_demo_001' && matchHasLegacyPlayers(m))) {
            mergedMap.set(m.id, m);
          }
        }

        const mergedHistory = Array.from(mergedMap.values()).sort(
          (a, b) => b.createdAt - a.createdAt
        );
        const backingMatch: MatchState =
          hasStartedRealLocalMatch && localAcct
            ? mergedHistory.find((m) => m.id === localAcct.match.id) ?? localAcct.match
            : seedSource.match;

        const mergedMatch: MatchState =
          effectiveCloudTeams && effectiveCloudTeams.length === 2
            ? {
                ...backingMatch,
                teams: mergeCloudTeamsIntoMatch(
                  backingMatch.teams,
                  effectiveCloudTeams
                ),
              }
            : backingMatch;

        const resolvedMatch: MatchState =
          !wasV4Migrated && mergedMatch.status !== 'completed'
            ? {
                ...mergedMatch,
                teams: applyRosterV4MigrationToTeams(mergedMatch.teams).teams,
              }
            : mergedMatch;

        const mergedPoolMap = new Map<string, Player>();
        for (const p of localAcct?.customPlayers ?? []) {
          if (p?.id) mergedPoolMap.set(p.id, p);
        }
        for (const p of cloudPoolPlayers) {
          if (p?.id) mergedPoolMap.set(p.id, p);
        }

        const resolvedWorkspace: AccountWorkspaceData = {
          ownerUid: reqUid,
          hasStartedMatch: hasStartedRealLocalMatch,
          language: normalizeLanguage(cloudLang || seedSource.language),
          match: resolvedMatch,
          undoStack: hasStartedRealLocalMatch ? (localAcct?.undoStack ?? []) : [],
          matchHistory: mergedHistory,
          customPlayers: Array.from(mergedPoolMap.values()),
          explicitRolePlayerIds: localAcct?.explicitRolePlayerIds ?? [],
        };

        skipNextCloudSaveRef.current = true;
        hydratingAuthRef.current = false;
        saveLocalAccountWorkspace(reqUid, resolvedWorkspace);
        setWorkspace(resolvedWorkspace);
        setSyncStatus('saved_gmail');
      } catch (err) {
        if (activeAuthUidRef.current !== reqUid) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (/quota|resource-exhausted/i.test(msg)) {
          console.error('Firestore quota exceeded during sync:', msg);
        }
        hydratingAuthRef.current = false;
        setSyncStatus('offline_synced');
      } finally {
        if (activeAuthUidRef.current === reqUid) {
          hydratingAuthRef.current = false;
        }
      }
    });

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runGoogleSignIn = async (mode: 'auto' | 'redirect') => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const outcome = await signInWithGoogleSmart(mode);
      if (outcome.method === 'popup') {
        setAccountModalOpen(false);
      }
    } catch (err) {
      setAuthError(extractAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignIn = () => {
    void runGoogleSignIn('auto');
  };

  const handleSignInRedirect = () => {
    void runGoogleSignIn('redirect');
  };

  const handleDismissAuthError = () => {
    setAuthError(null);
  };

  const handleSignOut = async () => {
    const signingOutUid = user?.uid ?? auth.currentUser?.uid ?? null;
    const currentMatch = workspaceRef.current.match;

    // Cancel pending debounced cloud/live-share timers before flushing
    if (cloudSaveTimerRef.current) {
      window.clearTimeout(cloudSaveTimerRef.current);
      cloudSaveTimerRef.current = null;
    }
    if (liveShareTimerRef.current) {
      window.clearTimeout(liveShareTimerRef.current);
      liveShareTimerRef.current = null;
    }
    liveSharePendingMatchRef.current = null;
    liveShareFirstPendingRef.current = null;

    // Flush active match to cloud before wiping local data (only if a real match was started)
    if (
      signingOutUid &&
      navigator.onLine &&
      !skipNextCloudSaveRef.current &&
      !hydratingAuthRef.current &&
      workspaceRef.current.hasStartedMatch &&
      workspaceRef.current.ownerUid === signingOutUid
    ) {
      try {
        await saveMatchToCloud(signingOutUid, currentMatch);
      } catch {
        // Proceed with sign-out even if flush fails offline/quota
      }
    }

    // Clear all local personal match data and session caches so next account/guest starts clean
    if (signingOutUid) {
      clearLocalAccountWorkspace(signingOutUid);
      clearLiveShareSessionCaches(signingOutUid);
    }
    clearLocalAccountWorkspace(null);
    clearLiveShareSessionCaches(null);
    clearFirestoreSessionCaches();

    prevUidRef.current = null;
    activeAuthUidRef.current = null;
    hydratingAuthRef.current = false;
    skipNextCloudSaveRef.current = true;

    try {
      await signOut(auth);
    } catch {
      // ignore
    } finally {
      setAuthError(null);
      setAccountModalOpen(false);
      setShareModalData(null);
      setScorecardMatchId(null);
      setActiveTab('live');
      setGuestAccepted(false);
      setSyncStatus('local_only');
      setWorkspace(createFreshWorkspace(workspaceRef.current.language, 'guest'));
    }
  };

  const handleManualSync = useCallback(async () => {
    if (!user) return;
    setSyncStatus('syncing');
    try {
      if (workspace.hasStartedMatch) {
        await saveMatchToCloud(user.uid, match);
      }
      for (const team of match.teams) {
        await syncTeamToCloud(user.uid, team);
        for (const p of team.players) {
          await syncPlayerToCloud(user.uid, p, team.id);
        }
      }
      for (const p of workspace.customPlayers ?? []) {
        await syncPlayerToCloud(user.uid, p, 'pool');
      }
      setSyncStatus('saved_gmail');
    } catch {
      setSyncStatus('offline_synced');
    }
  }, [user, match, workspace.hasStartedMatch, workspace.customPlayers]);

  const handleShareLive = useCallback(async () => {
    setSharingLive(true);
    const fallbackUrl = `${window.location.origin}${window.location.pathname}`;

    try {
      if (!user) {
        setShareModalData({
          url: fallbackUrl,
          message: buildLiveShareMessage(match, fallbackUrl),
          syncState: 'signed_out',
          errorMessage: null,
        });
        return;
      }

      if (!navigator.onLine) {
        setShareModalData({
          url: fallbackUrl,
          message: buildLiveShareMessage(match, fallbackUrl),
          syncState: 'offline',
          errorMessage: null,
        });
        return;
      }

      const shareId = getOrCreateShareId(match.id, user.uid);
      try {
        const activeShareId = await publishLiveShareSnapshot(
          user.uid,
          shareId,
          match
        );
        const liveUrl = buildLiveShareUrl(activeShareId);
        liveSharePendingMatchRef.current = null;
        liveShareFirstPendingRef.current = null;
        setShareModalData({
          url: liveUrl,
          message: buildLiveShareMessage(match, liveUrl),
          syncState: 'live',
          errorMessage: null,
        });
      } catch (err) {
        const reason = classifyLiveShareError(err, language);
        setShareModalData({
          url: fallbackUrl,
          message: buildLiveShareMessage(match, fallbackUrl),
          syncState: 'error',
          errorMessage: reason,
        });
      }
    } finally {
      setSharingLive(false);
    }
  }, [user, match, language]);

  const handleChangeLanguage = (lang: AppLanguage) => {
    setWorkspace((prev) => ({ ...prev, language: lang }));
    if (user) {
      updateUserPreferences(user.uid, { language: lang }).catch(() => {
        setSyncStatus('offline_synced');
      });
    }
  };

  const commitWithUndo = (updater: (prev: MatchState) => MatchState) => {
    setWorkspace((prev) => {
      const snap = cloneMatchSnapshot(prev.match);
      const nextMatch = updater(prev.match);
      if (nextMatch === prev.match) return prev;
      const nextStack = [...prev.undoStack, snap].slice(-MAX_UNDO_HISTORY);
      return {
        ...prev,
        match: nextMatch,
        undoStack: nextStack,
        matchHistory: upsertMatchInHistory(prev.matchHistory, nextMatch),
      };
    });
  };

  const handleScore = (input: ScoringInput) => {
    const prevInn = match.innings[match.currentInningsIndex];
    const wasNeedingBowler = Boolean(prevInn?.needsNextBowler);

    const snap = cloneMatchSnapshot(match);
    const nextMatch = applyDelivery(match, input);
    if (nextMatch === match) return;

    const nextInn = nextMatch.innings[nextMatch.currentInningsIndex];
    const nowNeedsBowler = Boolean(nextInn?.needsNextBowler);

    setWorkspace((prev) => ({
      ...prev,
      match: nextMatch,
      undoStack: [...prev.undoStack, snap].slice(-MAX_UNDO_HISTORY),
      matchHistory: upsertMatchInHistory(prev.matchHistory, nextMatch),
    }));

    if (!wasNeedingBowler && nowNeedsBowler && nextMatch.status === 'live') {
      setBowlerModalMode('end_of_over');
    }
  };

  const handleUndo = () => {
    setWorkspace((prev) => {
      if (prev.undoStack.length === 0) return prev;
      const lastSnap = prev.undoStack[prev.undoStack.length - 1];
      const nextStack = prev.undoStack.slice(0, -1);
      const restoredMatch: MatchState = {
        ...prev.match,
        status: lastSnap.status,
        currentInningsIndex: lastSnap.currentInningsIndex,
        innings: lastSnap.innings,
        target: lastSnap.target,
        resultText: lastSnap.resultText,
      };
      return {
        ...prev,
        match: restoredMatch,
        undoStack: nextStack,
        matchHistory: upsertMatchInHistory(prev.matchHistory, restoredMatch),
      };
    });
    setBowlerModalMode(null);
    setWicketModalOpen(false);
  };

  const handleSwapStrike = () => {
    commitWithUndo((m) => swapStrikeManually(m));
  };

  const handleSelectBowler = (bowlerId: string) => {
    commitWithUndo((m) => setCurrentBowler(m, bowlerId));
    setBowlerModalMode(null);
  };

  const handleStartSecondInnings = (
    strikerId: string,
    nonStrikerId: string,
    bowlerId: string
  ) => {
    commitWithUndo((m) =>
      startSecondInnings(m, strikerId, nonStrikerId, bowlerId)
    );
    setSecondInningsModalOpen(false);
    setActiveTab('live');
  };

  const handleEndCurrentInnings = () => {
    commitWithUndo((m) => endCurrentInningsManually(m));
    setEndInningsModalOpen(false);
    setBowlerModalMode(null);
    setWicketModalOpen(false);
  };

  const handleEndMatchWithResult = () => {
    setWorkspace((prev) => {
      const finished = endMatchWithResult(prev.match);
      if (finished === prev.match) return prev;
      return {
        ...prev,
        match: finished,
        undoStack: [],
        matchHistory: upsertMatchInHistory(prev.matchHistory, finished),
      };
    });
    setEndMatchModalOpen(false);
    setBowlerModalMode(null);
    setWicketModalOpen(false);
  };

  const handleAbandonMatch = () => {
    setWorkspace((prev) => {
      const abandoned = abandonMatch(prev.match);
      if (abandoned === prev.match) return prev;
      return {
        ...prev,
        match: abandoned,
        undoStack: [],
        matchHistory: upsertMatchInHistory(prev.matchHistory, abandoned),
      };
    });
    setEndMatchModalOpen(false);
    setBowlerModalMode(null);
    setWicketModalOpen(false);
  };

  const handleUpdateTeamLeadership = (
    teamId: string,
    captainId: string,
    viceCaptainId?: string,
    wicketKeeperId?: string
  ) => {
    setWorkspace((prev) => {
      const nextTeams = prev.match.teams.map((tItem) => {
        if (tItem.id !== teamId) return tItem;
        const cleanCap = captainId || undefined;
        const cleanVc =
          viceCaptainId && viceCaptainId !== cleanCap ? viceCaptainId : undefined;
        const cleanWk = wicketKeeperId || undefined;
        return {
          ...tItem,
          captainId: cleanCap,
          viceCaptainId: cleanVc,
          wicketKeeperId: cleanWk,
        };
      }) as [Team, Team];
      const nextMatch = { ...prev.match, teams: nextTeams };
      return {
        ...prev,
        match: nextMatch,
        matchHistory: prev.hasStartedMatch
          ? upsertMatchInHistory(prev.matchHistory, nextMatch)
          : prev.matchHistory,
      };
    });
  };

  const handleSavePlayer = (player: Player, isNew: boolean) => {
    let cloudTeamId = 'pool';
    const currentTeam = match.teams.find((tm) =>
      tm.players.some((p) => p.id === player.id)
    );
    if (!isNew && currentTeam) {
      cloudTeamId = currentTeam.id;
    }

    setWorkspace((prev) => {
      const existingCustom = prev.customPlayers ?? [];
      const existingExplicit = new Set(prev.explicitRolePlayerIds ?? []);
      if (player.roleSetByUser) {
        existingExplicit.add(player.id);
      } else {
        existingExplicit.delete(player.id);
      }
      const nextExplicitRoleIds = Array.from(existingExplicit);

      if (isNew) {
        return {
          ...prev,
          customPlayers: [...existingCustom, player],
          explicitRolePlayerIds: nextExplicitRoleIds,
        };
      }

      const nextTeams = prev.match.teams.map((tItem) => ({
        ...tItem,
        players: tItem.players.map((p) => (p.id === player.id ? player : p)),
      })) as [Team, Team];
      const nextMatch = { ...prev.match, teams: nextTeams };
      const inCustom = existingCustom.some((p) => p.id === player.id);
      const nextCustom = inCustom
        ? existingCustom.map((p) => (p.id === player.id ? player : p))
        : existingCustom;

      return {
        ...prev,
        match: nextMatch,
        customPlayers: nextCustom,
        explicitRolePlayerIds: nextExplicitRoleIds,
        matchHistory: prev.hasStartedMatch
          ? upsertMatchInHistory(prev.matchHistory, nextMatch)
          : prev.matchHistory,
      };
    });

    if (user) {
      syncPlayerToCloud(user.uid, player, cloudTeamId).catch(() =>
        setSyncStatus('offline_synced')
      );
    }
  };

  const handleDeletePlayer = (playerId: string) => {
    setWorkspace((prev) => {
      const nextTeams = prev.match.teams.map((tItem) => ({
        ...tItem,
        players: tItem.players.filter((p) => p.id !== playerId),
        captainId: tItem.captainId === playerId ? undefined : tItem.captainId,
        viceCaptainId:
          tItem.viceCaptainId === playerId ? undefined : tItem.viceCaptainId,
        wicketKeeperId:
          tItem.wicketKeeperId === playerId ? undefined : tItem.wicketKeeperId,
        benchPlayerIds: tItem.benchPlayerIds?.filter((id) => id !== playerId),
      })) as [Team, Team];
      const nextMatch = { ...prev.match, teams: nextTeams };
      return {
        ...prev,
        match: nextMatch,
        customPlayers: (prev.customPlayers ?? []).filter((p) => p.id !== playerId),
        explicitRolePlayerIds: (prev.explicitRolePlayerIds ?? []).filter(
          (id) => id !== playerId
        ),
        matchHistory: prev.hasStartedMatch
          ? upsertMatchInHistory(prev.matchHistory, nextMatch)
          : prev.matchHistory,
      };
    });
    if (user) {
      deletePlayerFromCloud(user.uid, playerId).catch(() =>
        setSyncStatus('offline_synced')
      );
    }
  };

  const handleReplaceMatchPlayer = (params: {
    teamId: string;
    outgoingPlayerId: string;
    incomingPlayer: Player;
    transferRoles: boolean;
  }) => {
    setWorkspace((prev) => {
      const outgoingPlayer = prev.match.teams
        .find((tm) => tm.id === params.teamId)
        ?.players.find((p) => p.id === params.outgoingPlayerId);

      const nextMatch = replaceMatchPlayer(
        prev.match,
        params.teamId,
        params.outgoingPlayerId,
        params.incomingPlayer,
        params.transferRoles
      );
      if (nextMatch === prev.match) return prev;

      const existingCustom = prev.customPlayers ?? [];
      const nextCustom =
        outgoingPlayer && !existingCustom.some((p) => p.id === outgoingPlayer.id)
          ? [...existingCustom, outgoingPlayer]
          : existingCustom;

      return {
        ...prev,
        match: nextMatch,
        customPlayers: nextCustom,
        undoStack: [],
        matchHistory: prev.hasStartedMatch
          ? upsertMatchInHistory(prev.matchHistory, nextMatch)
          : prev.matchHistory,
      };
    });
  };

  const handleUpdateRules = (rules: MatchRules) => {
    setWorkspace((prev) => {
      const nextMatch = { ...prev.match, rules };
      return {
        ...prev,
        match: nextMatch,
        matchHistory: prev.hasStartedMatch
          ? upsertMatchInHistory(prev.matchHistory, nextMatch)
          : prev.matchHistory,
      };
    });
  };

  const handleUpdateTournamentName = (name: string) => {
    const trimmedMax = name.slice(0, 100);
    setWorkspace((prev) => {
      const nextMatch: MatchState = {
        ...prev.match,
        tournamentName: trimmedMax.length > 0 ? trimmedMax : undefined,
      };
      return {
        ...prev,
        match: nextMatch,
        matchHistory: prev.hasStartedMatch
          ? upsertMatchInHistory(prev.matchHistory, nextMatch)
          : prev.matchHistory,
      };
    });
  };

  const handleCreateNewMatch = (params: {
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
  }) => {
    const newId = `match_${Date.now()}`;
    setWorkspace((prev) => {
      const nextMatch: MatchState = {
        id: newId,
        title: params.title,
        ...(params.tournamentName ? { tournamentName: params.tournamentName } : {}),
        status: 'live',
        rules: {
          ...prev.match.rules,
          oversLimit: params.oversLimit,
          playersPerSide: params.playersPerSide,
        },
        teams: params.teams,
        toss: params.toss,
        currentInningsIndex: 0,
        innings: [
          createInitialInnings({
            inningsNumber: 1,
            battingTeamId: params.battingTeamId,
            bowlingTeamId: params.bowlingTeamId,
            strikerId: params.strikerId,
            nonStrikerId: params.nonStrikerId,
            bowlerId: params.bowlerId,
          }),
          null,
        ],
        target: null,
        resultText: null,
        createdAt: Date.now(),
      };
      return {
        ...prev,
        hasStartedMatch: true,
        match: nextMatch,
        undoStack: [],
        matchHistory: upsertMatchInHistory(prev.matchHistory, nextMatch),
      };
    });
    if (user) {
      updateUserPreferences(user.uid, { activeMatchId: newId }).catch(() => {});
    }
    setNewMatchModalOpen(false);
    setScorecardMatchId(null);
    setActiveTab('live');
  };

  const handleResetDemo = () => {
    const fresh = createFreshWorkspace(language, user?.uid ?? 'guest');
    setWorkspace((prev) => ({
      ...prev,
      hasStartedMatch: false,
      match: fresh.match,
      undoStack: [],
    }));
    setScorecardMatchId(null);
    setActiveTab('live');
  };

  const handleResumeHistoryMatch = (matchId: string) => {
    const found = matchHistory.find((m) => m.id === matchId);
    if (!found) return;
    setWorkspace((prev) => ({
      ...prev,
      hasStartedMatch: true,
      match: found,
      undoStack: [],
    }));
    setScorecardMatchId(null);
    setActiveTab('live');
  };

  const handleViewHistoryScorecard = (matchId: string) => {
    setScorecardMatchId(matchId);
    setActiveTab('scorecard');
  };

  const handleDeleteHistoryMatch = (matchId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      hasStartedMatch: prev.hasStartedMatch && prev.match.id !== matchId,
      matchHistory: prev.matchHistory.filter((m) => m.id !== matchId),
    }));
    if (scorecardMatchId === matchId) setScorecardMatchId(null);
    if (user) {
      deleteMatchFromCloud(user.uid, matchId).catch(() =>
        setSyncStatus('offline_synced')
      );
    }
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(workspace, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `msi-cricket-zone-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (file: File): Promise<boolean> => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as AccountWorkspaceData;
      if (parsed?.match?.teams?.length === 2 && parsed.match.innings?.[0]) {
        setWorkspace({
          ownerUid: user?.uid ?? 'guest',
          hasStartedMatch: true,
          language: normalizeLanguage(parsed.language ?? language),
          match: parsed.match,
          undoStack: Array.isArray(parsed.undoStack) ? parsed.undoStack : [],
          matchHistory: Array.isArray(parsed.matchHistory)
            ? parsed.matchHistory
            : [parsed.match],
          ...(Array.isArray(parsed.customPlayers)
            ? { customPlayers: parsed.customPlayers }
            : {}),
          ...(Array.isArray(parsed.explicitRolePlayerIds)
            ? { explicitRolePlayerIds: parsed.explicitRolePlayerIds }
            : {}),
        });
        if (user) {
          saveMatchToCloud(user.uid, parsed.match).catch(() => {});
        }
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const activeInnings = match.innings[match.currentInningsIndex];
  const firstInnings = match.innings[0];
  const scorecardMatch =
    (scorecardMatchId
      ? matchHistory.find((m) => m.id === scorecardMatchId)
      : null) ?? match;

  const navItems: {
    id: AppTab;
    label: string;
    shortLabel: string;
    icon: typeof Radio;
  }[] = [
    { id: 'live', label: t.navLive, shortLabel: t.navLiveShort, icon: Radio },
    {
      id: 'scorecard',
      label: t.navScorecard,
      shortLabel: t.navScorecardShort,
      icon: ClipboardList,
    },
    {
      id: 'history',
      label: t.navHistory,
      shortLabel: t.navHistoryShort,
      icon: History,
    },
    {
      id: 'squads',
      label: t.navSquads,
      shortLabel: t.navSquadsShort,
      icon: Users,
    },
    {
      id: 'setup',
      label: t.navSetup,
      shortLabel: t.navSetupShort,
      icon: Settings,
    },
  ];

  const syncChipText =
    syncStatus === 'saved_gmail'
      ? t.syncSavedGmail
      : syncStatus === 'offline_synced'
      ? t.syncOfflineSynced
      : syncStatus === 'syncing'
      ? t.syncSyncing
      : t.syncLocalOnly;

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#070b09] flex items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3">
          <img
            src={BRAND_LOGO_URL}
            alt="MSI Cricket Zone"
            className="w-14 h-14 rounded-2xl object-cover border border-amber-400/35"
          />
          <BrandWordmark className="h-7 object-center" />
        </div>
      </div>
    );
  }

  if (!user && !guestAccepted) {
    return (
      <WelcomeScreen
        language={language}
        t={t}
        authBusy={authBusy}
        authError={authError}
        onChangeLanguage={handleChangeLanguage}
        onSignIn={handleSignIn}
        onSignInRedirect={handleSignInRedirect}
        onDismissAuthError={handleDismissAuthError}
        onContinueAsGuest={() => {
          clearLocalAccountWorkspace(null);
          clearLiveShareSessionCaches(null);
          setAuthError(null);
          setShareModalData(null);
          setScorecardMatchId(null);
          setActiveTab('live');
          skipNextCloudSaveRef.current = true;
          setWorkspace(createFreshWorkspace(language, 'guest'));
          setSyncStatus('local_only');
          setGuestAccepted(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#070b09] text-slate-100 pb-20 lg:pb-10 overflow-x-hidden">
      {/* Responsive Top Header */}
      <header className="border-b border-white/10 bg-[#0a100d]">
        <div className="max-w-[1400px] mx-auto px-2.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
          {/* Brand Zone with Custom Uploaded Logo */}
          <button
            type="button"
            onClick={() => {
              setScorecardMatchId(null);
              setActiveTab('live');
            }}
            className="flex items-center gap-2 min-w-0 flex-1 lg:flex-initial cursor-pointer"
          >
            <img
              src={BRAND_LOGO_URL}
              alt="MSI Cricket Zone"
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl object-cover border border-amber-400/40 shadow-sm shrink-0"
            />
            <BrandWordmark className="h-[26px] sm:h-8" />
          </button>

          {/* Desktop Navigation Tabs */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-6 shrink-0"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id !== 'scorecard') setScorecardMatchId(null);
                    setActiveTab(item.id);
                  }}
                  className={`py-2 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'text-emerald-400 border-emerald-400'
                      : 'text-slate-300 hover:text-white border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: 3-Lang Switcher + Google Account + New Match */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Round Globe Language Switcher (বাংলা / English) */}
            <div ref={langMenuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                aria-label={t.languageLabel}
                aria-haspopup="menu"
                aria-expanded={langMenuOpen}
                title={language === 'bn' ? 'বাংলা' : 'English'}
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  langMenuOpen
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                    : 'bg-[#131d19] hover:bg-[#1a2822] border-white/15 text-slate-200 hover:text-white'
                }`}
              >
                <Globe className="w-4 h-4" />
              </button>

              {langMenuOpen && (
                <div
                  role="menu"
                  aria-label={t.languageLabel}
                  className="absolute right-0 mt-2 w-36 rounded-xl bg-[#0f1814] border border-white/15 shadow-2xl shadow-black/70 p-1.5 z-50"
                >
                  {(
                    [
                      { id: 'bn', label: 'বাংলা' },
                      { id: 'en', label: 'English' },
                    ] as const
                  ).map((opt) => {
                    const selected = language === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => {
                          handleChangeLanguage(opt.id);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full min-h-[38px] px-3 py-1.5 rounded-lg text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-emerald-500/15 text-emerald-300 font-semibold'
                            : 'text-slate-200 hover:bg-white/5 font-normal'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selected && (
                          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Google Sign-In / Profile Trigger */}
            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              title={syncChipText}
              className="min-h-[38px] px-2 sm:px-3 py-1 rounded-xl bg-[#131d19] hover:bg-[#1a2822] border border-white/15 flex items-center gap-2 transition-colors cursor-pointer shrink-0"
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName ?? 'Profile'}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover shrink-0"
                />
              ) : (
                <LogIn className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <span className="hidden sm:inline text-xs font-semibold text-slate-200 max-w-[110px] truncate">
                {user ? user.displayName?.split(' ')[0] || 'Gmail' : 'Sign In'}
              </span>
              {user &&
                (syncStatus === 'offline_synced' ? (
                  <CloudOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ))}
            </button>

            <div className="hidden md:flex">
              <PWAInstallButton t={t} compact />
            </div>

            {/* Primary CTA on Tablet/Desktop */}
            <button
              type="button"
              onClick={() => setNewMatchModalOpen(true)}
              className="hidden md:flex min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.newMatch}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Workspace */}
      <main
        className={`max-w-[1400px] mx-auto px-2 sm:px-6 ${
          activeTab === 'live' ? 'pt-[0.175rem] sm:pt-5' : 'pt-1.5 sm:pt-5'
        }`}
      >
        {authError && !accountModalOpen && activeTab !== 'setup' && (
          <div className="mb-3">
            <AuthErrorNotice
              error={authError}
              authBusy={authBusy}
              t={t}
              onRetryRedirect={handleSignInRedirect}
              onDismiss={handleDismissAuthError}
              compact
            />
          </div>
        )}
        {activeTab === 'live' &&
          (!workspace.hasStartedMatch ? (
            <StartMatchHome
              teams={match.teams}
              recentMatches={matchHistory}
              isSignedIn={Boolean(user)}
              language={language}
              t={t}
              onStartMatch={() => setNewMatchModalOpen(true)}
              onOpenSquads={() => setActiveTab('squads')}
              onOpenSetup={() => setActiveTab('setup')}
              onOpenHistory={() => setActiveTab('history')}
              onResumeMatch={handleResumeHistoryMatch}
              onViewScorecard={handleViewHistoryScorecard}
            />
          ) : (
            <div className="space-y-1.5 sm:space-y-5">
              <BroadcastScoreboard
                match={match}
                language={language}
                t={t}
                onStartSecondInningsClick={() => setSecondInningsModalOpen(true)}
                onViewScorecard={() => {
                  setScorecardMatchId(null);
                  setActiveTab('scorecard');
                }}
                onOpenNewMatch={() => setNewMatchModalOpen(true)}
                onShareLive={() => void handleShareLive()}
                sharingLive={sharingLive}
              />

              {/* Strict Adaptive Layout:
                  Mobile (<768px): compact 1-column stack fitting scoring + This Over on one screen
                  Tablet (768px-1023px): Batters & Bowler side-by-side above full-width Console
                  Desktop (>=1024px): 12-column broadcast desk (Left 7 cols Players/Over, Right 5 cols Console) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5 sm:gap-5 items-start">
                <div className="lg:col-span-7 min-w-0">
                  <ActivePlayersPanel
                    match={match}
                    t={t}
                    onChangeBowler={() => setBowlerModalMode('manual')}
                  />
                </div>

                <div className="lg:col-span-5 min-w-0">
                  <ScoringConsole
                    match={match}
                    t={t}
                    canUndo={undoStack.length > 0}
                    onScore={handleScore}
                    onOpenWicketModal={() => setWicketModalOpen(true)}
                    onOpenBowlerModal={() =>
                      setBowlerModalMode(
                        activeInnings?.needsNextBowler ? 'end_of_over' : 'manual'
                      )
                    }
                    onUndo={handleUndo}
                    onSwapStrike={handleSwapStrike}
                  />
                </div>
              </div>

              {/* Bottom Match Actions: New Match + secondary outlined End Innings & End Match */}
              <div className="pt-3 sm:pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setNewMatchModalOpen(true)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.newMatch}</span>
                </button>

                {(match.status === 'live' || match.status === 'innings_break') && (
                  <div className="grid grid-cols-2 sm:flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setReplaceModalOpen(true)}
                      className="min-h-[42px] px-3 sm:px-4 py-2 rounded-xl border border-teal-500/45 bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer col-span-2 sm:col-span-1"
                    >
                      <ArrowLeftRight className="w-4 h-4 shrink-0" />
                      <span>{t.replacePlayerBtn}</span>
                    </button>

                    {match.status === 'live' && (
                      <button
                        type="button"
                        onClick={() => setEndInningsModalOpen(true)}
                        className="min-h-[42px] px-3 sm:px-4 py-2 rounded-xl border border-amber-500/45 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Flag className="w-4 h-4 shrink-0" />
                        <span>{t.endInningsBtn}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setEndMatchModalOpen(true)}
                      className={`min-h-[42px] px-3 sm:px-4 py-2 rounded-xl border border-rose-500/45 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                        match.status === 'live' ? '' : 'col-span-2'
                      }`}
                    >
                      <Flag className="w-4 h-4 shrink-0" />
                      <span>{t.endMatchBtn}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

        {activeTab === 'scorecard' &&
          (!workspace.hasStartedMatch && !scorecardMatchId ? (
            <div className="max-w-lg mx-auto my-8 rounded-2xl bg-[#0e1613] border border-white/10 p-6 sm:p-8 text-center space-y-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto">
                <ClipboardList className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-white">
                  {language === 'bn' ? 'এখনো কোনো ম্যাচ শুরু হয়নি' : 'No Active Match Yet'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  {language === 'bn'
                    ? 'স্কোরকার্ড দেখতে নতুন ম্যাচ শুরু করুন অথবা ইতিহাস থেকে একটি ম্যাচ নির্বাচন করুন।'
                    : 'Start a new match or select a saved match from History to view its scorecard.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewMatchModalOpen(true)}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t.startMatch}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {scorecardMatchId && scorecardMatchId !== match.id && (
                <div className="rounded-xl bg-[#0e1613] border border-amber-500/30 px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                  <span className="text-amber-200 font-medium truncate">
                    {scorecardMatch.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => setScorecardMatchId(null)}
                    className="text-emerald-400 font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{t.navLive}</span>
                  </button>
                </div>
              )}
              <ScorecardTab match={scorecardMatch} t={t} />
            </div>
          ))}

        {activeTab === 'history' && (
          <MatchHistoryTab
            activeMatchId={workspace.hasStartedMatch ? match.id : ''}
            matches={matchHistory}
            language={language}
            t={t}
            onResumeMatch={handleResumeHistoryMatch}
            onViewScorecard={handleViewHistoryScorecard}
            onDeleteMatch={handleDeleteHistoryMatch}
          />
        )}

        {activeTab === 'squads' && (
          <SquadDirectoryTab
            match={match}
            allMatches={matchHistory}
            customPlayers={workspace.customPlayers ?? []}
            explicitRolePlayerIds={workspace.explicitRolePlayerIds ?? []}
            hasActiveMatch={workspace.hasStartedMatch}
            language={language}
            t={t}
            onSavePlayer={handleSavePlayer}
            onDeletePlayer={handleDeletePlayer}
          />
        )}

        {activeTab === 'setup' && (
          <MatchSetupTab
            match={match}
            language={language}
            user={user}
            authBusy={authBusy}
            authError={authError}
            syncStatus={syncStatus}
            t={t}
            onSignIn={handleSignIn}
            onSignInRedirect={handleSignInRedirect}
            onDismissAuthError={handleDismissAuthError}
            onManualSync={handleManualSync}
            onSignOut={handleSignOut}
            onUpdateRules={handleUpdateRules}
            onUpdateTournamentName={handleUpdateTournamentName}
            onOpenNewMatch={() => setNewMatchModalOpen(true)}
            onResetDemo={handleResetDemo}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
          />
        )}
      </main>

      {/* Mobile & Tablet Fixed Bottom Navigation (< 8% viewport height) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#0a100d]/95 backdrop-blur-md border-t border-white/10 grid grid-cols-5 items-center"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id !== 'scorecard') setScorecardMatchId(null);
                setActiveTab(item.id);
              }}
              className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      {accountModalOpen && (
        <AccountModal
          user={user}
          authBusy={authBusy}
          authError={authError}
          syncStatus={syncStatus}
          t={t}
          onClose={() => setAccountModalOpen(false)}
          onSignIn={handleSignIn}
          onSignInRedirect={handleSignInRedirect}
          onDismissAuthError={handleDismissAuthError}
          onSignOut={handleSignOut}
          onManualSync={handleManualSync}
        />
      )}

      {wicketModalOpen && (
        <WicketModal
          match={match}
          t={t}
          onClose={() => setWicketModalOpen(false)}
          onConfirm={(payload) => {
            setWicketModalOpen(false);
            handleScore({
              isWicket: true,
              dismissalType: payload.dismissalType,
              dismissedSide: payload.dismissedSide,
              fielderId: payload.fielderId,
              runsOffBat: payload.runsOffBat,
              nextBatterId: payload.nextBatterId,
            });
          }}
        />
      )}

      {bowlerModalMode && (
        <BowlerSelectorModal
          match={match}
          language={language}
          t={t}
          isEndOfOver={bowlerModalMode === 'end_of_over'}
          onClose={() => setBowlerModalMode(null)}
          onSelectBowler={handleSelectBowler}
        />
      )}

      {secondInningsModalOpen && firstInnings && (
        <StartInningsModal
          title={t.startSecondInnings}
          subtitle={`${t.targetLabel} ${match.target} ${t.runsWord} · ${match.rules.oversLimit} ${t.oversUnit}`}
          t={t}
          battingTeam={getTeamById(match.teams, firstInnings.bowlingTeamId)}
          bowlingTeam={getTeamById(match.teams, firstInnings.battingTeamId)}
          playersPerSide={match.rules.playersPerSide}
          onClose={() => setSecondInningsModalOpen(false)}
          onStart={handleStartSecondInnings}
        />
      )}

      {newMatchModalOpen && (
        <NewMatchModal
          teams={match.teams}
          playerPool={collectPlayerPool(match, matchHistory, workspace.customPlayers ?? [])}
          currentRules={match.rules}
          language={language}
          t={t}
          onClose={() => setNewMatchModalOpen(false)}
          onCreateMatch={handleCreateNewMatch}
        />
      )}

      {replaceModalOpen && (
        <ReplacePlayerModal
          match={match}
          playerPool={collectPlayerPool(match, matchHistory, workspace.customPlayers ?? [])}
          t={t}
          onClose={() => setReplaceModalOpen(false)}
          onReplacePlayer={handleReplaceMatchPlayer}
          onUpdateTeamLeadership={handleUpdateTeamLeadership}
        />
      )}

      {endInningsModalOpen && (
        <EndInningsModal
          match={match}
          language={language}
          t={t}
          onClose={() => setEndInningsModalOpen(false)}
          onConfirm={handleEndCurrentInnings}
        />
      )}

      {endMatchModalOpen && (
        <EndMatchModal
          match={match}
          language={language}
          t={t}
          onClose={() => setEndMatchModalOpen(false)}
          onEndWithResult={handleEndMatchWithResult}
          onAbandonMatch={handleAbandonMatch}
        />
      )}

      {shareModalData && (
        <ShareLiveModal
          shareUrl={shareModalData.url}
          shareMessage={shareModalData.message}
          syncState={shareModalData.syncState}
          errorMessage={shareModalData.errorMessage}
          retrying={sharingLive}
          t={t}
          onRetry={() => void handleShareLive()}
          onClose={() => setShareModalData(null)}
        />
      )}
    </div>
  );
}
