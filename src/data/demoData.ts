import { MatchSnapshot, MatchState, Player, Team } from '../types/cricket';
import { createInitialInnings } from '../utils/cricketEngine';

export const ROSTER_SEED_VERSION = 4;

/**
 * Default 34-player pool in strict serial order (1 to 34).
 * Uses clean monogram/jersey placeholder avatars (photoUrl: '') and clean
 * initial stats so every player profile is ready to use and manually editable.
 */
export const DEFAULT_PLAYER_POOL: Player[] = [
  {
    id: 'pool_01',
    name: 'Sharif',
    age: 25,
    role: 'All-rounder',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Fast',
    photoUrl: '',
    jerseyNumber: 1,
  },
  {
    id: 'pool_02',
    name: 'Nahidul',
    age: 25,
    role: 'Batsman',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'None',
    photoUrl: '',
    jerseyNumber: 2,
  },
  {
    id: 'pool_03',
    name: 'AK Ziko',
    age: 26,
    role: 'Wicket-keeper',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'None',
    photoUrl: '',
    jerseyNumber: 3,
  },
  {
    id: 'pool_04',
    name: 'Akbar',
    age: 26,
    role: 'Batsman',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'None',
    photoUrl: '',
    jerseyNumber: 4,
  },
  {
    id: 'pool_05',
    name: 'Aynal',
    age: 27,
    role: 'All-rounder',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Offbreak',
    photoUrl: '',
    jerseyNumber: 5,
  },
  {
    id: 'pool_06',
    name: 'Rakib',
    age: 24,
    role: 'All-rounder',
    battingStyle: 'Left-hand Bat',
    bowlingStyle: 'Left-arm Orthodox',
    photoUrl: '',
    jerseyNumber: 6,
  },
  {
    id: 'pool_07',
    name: 'Razzak',
    age: 28,
    role: 'Bowler',
    battingStyle: 'Left-hand Bat',
    bowlingStyle: 'Left-arm Orthodox',
    photoUrl: '',
    jerseyNumber: 7,
  },
  {
    id: 'pool_08',
    name: 'WO Asad',
    age: 25,
    role: 'Bowler',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Fast',
    photoUrl: '',
    jerseyNumber: 8,
  },
  {
    id: 'pool_09',
    name: 'Sarowar',
    age: 26,
    role: 'Bowler',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Fast',
    photoUrl: '',
    jerseyNumber: 9,
  },
  {
    id: 'pool_10',
    name: 'Zillur',
    age: 24,
    role: 'Bowler',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Offbreak',
    photoUrl: '',
    jerseyNumber: 10,
  },
  {
    id: 'pool_11',
    name: 'Sabbir',
    age: 23,
    role: 'Batsman',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Legbreak',
    photoUrl: '',
    jerseyNumber: 11,
  },
  {
    id: 'pool_12',
    name: 'Ekhlas',
    age: 25,
    role: 'All-rounder',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Offbreak',
    photoUrl: '',
    jerseyNumber: 12,
  },
  {
    id: 'pool_13',
    name: 'Mehedi',
    age: 24,
    role: 'All-rounder',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Offbreak',
    photoUrl: '',
    jerseyNumber: 13,
  },
  {
    id: 'pool_14',
    name: 'Khairul',
    age: 26,
    role: 'Batsman',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'None',
    photoUrl: '',
    jerseyNumber: 14,
  },
  {
    id: 'pool_15',
    name: 'Ruhul',
    age: 27,
    role: 'Bowler',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Fast',
    photoUrl: '',
    jerseyNumber: 15,
  },
  {
    id: 'pool_16',
    name: 'Rasel',
    age: 25,
    role: 'Batsman',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'None',
    photoUrl: '',
    jerseyNumber: 16,
  },
  {
    id: 'pool_17',
    name: 'Sajib',
    age: 24,
    role: 'Wicket-keeper',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'None',
    photoUrl: '',
    jerseyNumber: 17,
  },
  {
    id: 'pool_18',
    name: 'Nur Alam',
    age: 26,
    role: 'Bowler',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Legbreak',
    photoUrl: '',
    jerseyNumber: 18,
  },
  {
    id: 'pool_19',
    name: 'Nasir',
    age: 25,
    role: 'Bowler',
    battingStyle: 'Left-hand Bat',
    bowlingStyle: 'Left-arm Fast',
    photoUrl: '',
    jerseyNumber: 19,
  },
  {
    id: 'pool_20',
    name: 'Mannan',
    age: 27,
    role: 'Bowler',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Fast',
    photoUrl: '',
    jerseyNumber: 20,
  },
  {
    id: 'pool_21',
    name: 'Mosharraf',
    age: 28,
    role: 'All-rounder',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Offbreak',
    photoUrl: '',
    jerseyNumber: 21,
  },
  {
    id: 'pool_22',
    name: 'Harun',
    age: 26,
    role: 'All-rounder',
    battingStyle: 'Left-hand Bat',
    bowlingStyle: 'Left-arm Orthodox',
    photoUrl: '',
    jerseyNumber: 22,
  },
  {
    id: 'pool_23',
    name: 'Haider',
    age: 27,
    role: 'Batsman',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'None',
    photoUrl: '',
    jerseyNumber: 23,
  },
  {
    id: 'pool_24',
    name: 'Hatim',
    age: 25,
    role: 'Batsman',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'None',
    photoUrl: '',
    jerseyNumber: 24,
  },
  {
    id: 'pool_25',
    name: 'Sabuj',
    age: 24,
    role: 'Bowler',
    battingStyle: 'Left-hand Bat',
    bowlingStyle: 'Left-arm Orthodox',
    photoUrl: '',
    jerseyNumber: 25,
  },
  {
    id: 'pool_26',
    name: 'Atik',
    age: 25,
    role: 'Bowler',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Fast',
    photoUrl: '',
    jerseyNumber: 26,
  },
  {
    id: 'pool_27',
    name: 'Rahayan',
    age: 23,
    role: 'All-rounder',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Offbreak',
    photoUrl: '',
    jerseyNumber: 27,
  },
  {
    id: 'pool_28',
    name: 'Ismail',
    age: 26,
    role: 'Batsman',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'None',
    photoUrl: '',
    jerseyNumber: 28,
  },
  {
    id: 'pool_29',
    name: 'Mridul',
    age: 24,
    role: 'All-rounder',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'Right-arm Fast',
    photoUrl: '',
    jerseyNumber: 29,
  },
  {
    id: 'pool_30',
    name: 'Shahanur',
    age: 25,
    role: 'All-rounder',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'None',
    photoUrl: '',
    jerseyNumber: 30,
  },
  {
    id: 'pool_31',
    name: 'Bayzed Islam',
    age: 25,
    role: 'All-rounder',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'None',
    photoUrl: '',
    jerseyNumber: 31,
  },
  {
    id: 'pool_32',
    name: 'Fazle Rabby',
    age: 25,
    role: 'All-rounder',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'None',
    photoUrl: '',
    jerseyNumber: 32,
  },
  {
    id: 'pool_33',
    name: 'Sayidul',
    age: 25,
    role: 'All-rounder',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'None',
    photoUrl: '',
    jerseyNumber: 33,
  },
  {
    id: 'pool_34',
    name: 'Nahid Shikder',
    age: 25,
    role: 'All-rounder',
    battingStyle: 'Right-hand Bat',
    bowlingStyle: 'None',
    photoUrl: '',
    jerseyNumber: 34,
  },
];

const FF_DEFAULT_IDS = new Set([
  'pool_01',
  'pool_02',
  'pool_03',
  'pool_04',
  'pool_05',
  'pool_06',
  'pool_07',
  'pool_09',
  'pool_10',
  'pool_11',
  'pool_12',
  'pool_13',
  'pool_14',
  'pool_15',
  'pool_30',
  'pool_31',
]);

const CR_DEFAULT_IDS = new Set([
  'pool_08',
  'pool_16',
  'pool_17',
  'pool_18',
  'pool_19',
  'pool_20',
  'pool_21',
  'pool_22',
  'pool_23',
  'pool_24',
  'pool_25',
  'pool_26',
  'pool_27',
  'pool_28',
  'pool_29',
  'pool_32',
  'pool_33',
  'pool_34',
]);

export const DEMO_TEAMS: [Team, Team] = [
  {
    id: 'team_dhk',
    name: 'Forensic Fighters',
    shortName: 'FF',
    accent: 'emerald',
    playingSize: 11,
    captainId: 'pool_01',
    benchPlayerIds: ['pool_13', 'pool_14', 'pool_15', 'pool_30', 'pool_31'],
    players: DEFAULT_PLAYER_POOL.filter((p) => FF_DEFAULT_IDS.has(p.id)).map((p) => ({
      ...p,
    })),
  },
  {
    id: 'team_ctg',
    name: 'Combined Riders',
    shortName: 'CR',
    accent: 'amber',
    playingSize: 11,
    captainId: 'pool_16',
    benchPlayerIds: [
      'pool_08',
      'pool_27',
      'pool_28',
      'pool_29',
      'pool_32',
      'pool_33',
      'pool_34',
    ],
    players: DEFAULT_PLAYER_POOL.filter((p) => CR_DEFAULT_IDS.has(p.id)).map((p) => ({
      ...p,
    })),
  },
];

const V4_RENAMES: Record<string, { oldName: string; newName: string }> = {
  pool_01: { oldName: 'Shariful', newName: 'Sharif' },
  pool_03: { oldName: 'Ataul', newName: 'AK Ziko' },
  pool_06: { oldName: 'Rakibul', newName: 'Rakib' },
  pool_08: { oldName: 'Asad', newName: 'WO Asad' },
};

const V4_NEW_FF_IDS = ['pool_30', 'pool_31'] as const;
const V4_NEW_CR_IDS = ['pool_32', 'pool_33', 'pool_34'] as const;

export function teamsNeedRosterV4Migration(teams: Team[]): boolean {
  const ff = teams.find((t) => t.id === 'team_dhk');
  const cr = teams.find((t) => t.id === 'team_ctg');
  if (!ff || !cr) return false;
  if (ff.name === 'Team 1' || ff.shortName === 'T1') return true;
  if (cr.name === 'Team 2' || cr.shortName === 'T2') return true;
  if (ff.players.some((p) => p.id === 'pool_08')) return true;

  for (const tm of [ff, cr]) {
    for (const p of tm.players) {
      const rule = V4_RENAMES[p.id];
      if (rule && p.name.trim().toLowerCase() === rule.oldName.toLowerCase()) {
        return true;
      }
    }
  }

  const allIds = new Set([...ff.players, ...cr.players].map((p) => p.id));
  const allNames = new Set(
    [...ff.players, ...cr.players].map((p) => p.name.trim().toLowerCase())
  );
  for (const id of [...V4_NEW_FF_IDS, ...V4_NEW_CR_IDS]) {
    const def = DEFAULT_PLAYER_POOL.find((p) => p.id === id);
    if (def && !allIds.has(def.id) && !allNames.has(def.name.trim().toLowerCase())) {
      return true;
    }
  }
  return false;
}

export interface RosterV4MigrationResult {
  teams: [Team, Team];
  changed: boolean;
  changedTeamIds: string[];
  changedPlayers: Array<{ player: Player; teamId: string }>;
}

/**
 * Non-destructive one-time migration to Roster v4:
 * - Team 1 (T1) -> Forensic Fighters (FF)
 * - Team 2 (T2) -> Combined Riders (CR)
 * - Name corrections: Rakibul->Rakib, Asad->WO Asad (moved to CR), Ataul->AK Ziko, Shariful->Sharif
 * - Adds Shahanur, Bayzed Islam to FF and Fazle Rabby, Sayidul, Nahid Shikder to CR (no duplicates)
 * - Never pre-assigns viceCaptainId and preserves photos/custom stats/extra players.
 */
export function applyRosterV4MigrationToTeams(
  inputTeams: [Team, Team]
): RosterV4MigrationResult {
  const ffIdx = inputTeams.findIndex((t) => t.id === 'team_dhk');
  const crIdx = inputTeams.findIndex((t) => t.id === 'team_ctg');
  if (ffIdx === -1 || crIdx === -1) {
    return { teams: inputTeams, changed: false, changedTeamIds: [], changedPlayers: [] };
  }

  let changed = false;
  const changedTeamIds = new Set<string>();
  const changedPlayers: Array<{ player: Player; teamId: string }> = [];

  const ff: Team = {
    ...inputTeams[ffIdx],
    players: inputTeams[ffIdx].players.map((p) => ({ ...p })),
    benchPlayerIds: inputTeams[ffIdx].benchPlayerIds
      ? [...inputTeams[ffIdx].benchPlayerIds!]
      : undefined,
  };
  const cr: Team = {
    ...inputTeams[crIdx],
    players: inputTeams[crIdx].players.map((p) => ({ ...p })),
    benchPlayerIds: inputTeams[crIdx].benchPlayerIds
      ? [...inputTeams[crIdx].benchPlayerIds!]
      : undefined,
  };

  if (ff.name === 'Team 1') {
    ff.name = 'Forensic Fighters';
    changed = true;
    changedTeamIds.add(ff.id);
  }
  if (ff.shortName === 'T1') {
    ff.shortName = 'FF';
    changed = true;
    changedTeamIds.add(ff.id);
  }
  if (cr.name === 'Team 2') {
    cr.name = 'Combined Riders';
    changed = true;
    changedTeamIds.add(cr.id);
  }
  if (cr.shortName === 'T2') {
    cr.shortName = 'CR';
    changed = true;
    changedTeamIds.add(cr.id);
  }

  // Apply name corrections
  for (const tm of [ff, cr]) {
    tm.players = tm.players.map((p) => {
      const rule = V4_RENAMES[p.id];
      if (rule && p.name.trim().toLowerCase() === rule.oldName.toLowerCase()) {
        const updated = { ...p, name: rule.newName };
        changed = true;
        changedPlayers.push({ player: updated, teamId: tm.id });
        return updated;
      }
      return p;
    });
  }

  // Move pool_08 (WO Asad) from FF to CR if present in FF
  const asadInFfIdx = ff.players.findIndex((p) => p.id === 'pool_08');
  let movedAsadToCr = false;
  if (asadInFfIdx !== -1) {
    const [asad] = ff.players.splice(asadInFfIdx, 1);
    const fixedAsad: Player =
      asad.name.trim().toLowerCase() === 'asad' ? { ...asad, name: 'WO Asad' } : asad;
    if (!cr.players.some((p) => p.id === fixedAsad.id)) {
      cr.players.push(fixedAsad);
    }
    ff.benchPlayerIds = (ff.benchPlayerIds ?? []).filter((id) => id !== 'pool_08');
    if (ff.captainId === 'pool_08') {
      ff.captainId = ff.players[0]?.id;
    }
    if (ff.viceCaptainId === 'pool_08') {
      delete ff.viceCaptainId;
    }
    if (cr.benchPlayerIds && !cr.benchPlayerIds.includes('pool_08')) {
      cr.benchPlayerIds.push('pool_08');
    }
    // Avoid duplicating changedPlayers entry for pool_08
    const existingIdx = changedPlayers.findIndex((c) => c.player.id === 'pool_08');
    if (existingIdx !== -1) {
      changedPlayers[existingIdx] = { player: fixedAsad, teamId: cr.id };
    } else {
      changedPlayers.push({ player: fixedAsad, teamId: cr.id });
    }
    movedAsadToCr = true;
    changed = true;
    changedTeamIds.add(ff.id);
    changedTeamIds.add(cr.id);
  }

  // Add missing 5 new players (deduped by both id and normalized name)
  const existingIds = new Set([...ff.players, ...cr.players].map((p) => p.id));
  const existingNames = new Set(
    [...ff.players, ...cr.players].map((p) => p.name.trim().toLowerCase())
  );

  for (const id of V4_NEW_FF_IDS) {
    const def = DEFAULT_PLAYER_POOL.find((p) => p.id === id);
    if (
      def &&
      !existingIds.has(def.id) &&
      !existingNames.has(def.name.trim().toLowerCase())
    ) {
      const added = { ...def };
      ff.players.push(added);
      if (ff.benchPlayerIds && !ff.benchPlayerIds.includes(added.id)) {
        ff.benchPlayerIds.push(added.id);
      }
      existingIds.add(added.id);
      existingNames.add(added.name.trim().toLowerCase());
      changedPlayers.push({ player: added, teamId: ff.id });
      changed = true;
    }
  }

  for (const id of V4_NEW_CR_IDS) {
    const def = DEFAULT_PLAYER_POOL.find((p) => p.id === id);
    if (
      def &&
      !existingIds.has(def.id) &&
      !existingNames.has(def.name.trim().toLowerCase())
    ) {
      const added = { ...def };
      cr.players.push(added);
      if (cr.benchPlayerIds && !cr.benchPlayerIds.includes(added.id)) {
        cr.benchPlayerIds.push(added.id);
      }
      existingIds.add(added.id);
      existingNames.add(added.name.trim().toLowerCase());
      changedPlayers.push({ player: added, teamId: cr.id });
      changed = true;
    }
  }

  // Keep FF playing count balanced at playingSize (promote pool_12 from bench if WO Asad left a slot)
  if (movedAsadToCr && ff.benchPlayerIds) {
    const playingCount = ff.players.length - ff.benchPlayerIds.length;
    const targetSize = ff.playingSize ?? 11;
    if (playingCount < targetSize && ff.benchPlayerIds.includes('pool_12')) {
      ff.benchPlayerIds = ff.benchPlayerIds.filter((id) => id !== 'pool_12');
    }
  }

  const nextTeams: [Team, Team] = [...inputTeams] as [Team, Team];
  nextTeams[ffIdx] = ff;
  nextTeams[crIdx] = cr;

  return {
    teams: nextTeams,
    changed,
    changedTeamIds: Array.from(changedTeamIds),
    changedPlayers,
  };
}

export function isLegacyPlayerId(id: string): boolean {
  return /^(dhk|ctg)_\d+$/.test(id);
}

export function matchHasLegacyPlayers(match: MatchState): boolean {
  return match.teams.some((team) =>
    team.players.some((p) => isLegacyPlayerId(p.id))
  );
}

export function createDemoMatchWithUndo(): {
  match: MatchState;
  undoStack: MatchSnapshot[];
} {
  const teams: [Team, Team] = JSON.parse(JSON.stringify(DEMO_TEAMS));
  const match: MatchState = {
    id: 'match_demo_001',
    title: 'MSI Daily Cup · 10 Overs',
    status: 'live',
    rules: {
      oversLimit: 10,
      playersPerSide: 11,
      wideExtraRun: true,
      noBallExtraRun: true,
      autoRotateStrike: true,
      freeHitOnNoBall: false,
    },
    teams,
    currentInningsIndex: 0,
    innings: [
      createInitialInnings({
        inningsNumber: 1,
        battingTeamId: 'team_dhk',
        bowlingTeamId: 'team_ctg',
        strikerId: 'pool_01',
        nonStrikerId: 'pool_02',
        bowlerId: 'pool_19',
      }),
      null,
    ],
    target: null,
    resultText: null,
    createdAt: Date.now(),
  };

  return { match, undoStack: [] };
}
