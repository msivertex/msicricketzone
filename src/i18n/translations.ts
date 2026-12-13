export type AppLanguage = 'en' | 'bn' | 'mixed';

export interface Translations {
  appName: string;
  brandSub: string;
  newMatch: string;
  languageLabel: string;
  langEn: string;
  langBn: string;
  langMixed: string;
  navLive: string;
  navLiveShort: string;
  navScorecard: string;
  navScorecardShort: string;
  navHistory: string;
  navHistoryShort: string;
  navSquads: string;
  navSquadsShort: string;
  navSetup: string;
  navSetupShort: string;
  signInGoogle: string;
  signOut: string;
  signingIn: string;
  accountTitle: string;
  guestMode: string;
  guestHint: string;
  syncSavedGmail: string;
  syncOfflineSynced: string;
  syncLocalOnly: string;
  syncSyncing: string;
  syncNow: string;
  innings1: string;
  innings2: string;
  statusLive: string;
  statusBreak: string;
  statusCompleted: string;
  oversUnit: string;
  vs: string;
  crrLabel: string;
  rrrLabel: string;
  targetLabel: string;
  extrasLabel: string;
  needRunsPrefix: string;
  runsWord: string;
  ballsRemainingPrefix: string;
  ballsWord: string;
  inningsBreakTitle: string;
  inningsBreakSub: string;
  startSecondInnings: string;
  matchCompletedSub: string;
  viewScorecard: string;
  undo: string;
  swapStrike: string;
  battersTitle: string;
  bowlerTitle: string;
  changeBowler: string;
  strikerBadge: string;
  nonStrikerLabel: string;
  ageLabel: string;
  thisOver: string;
  overNumberSuffix: string;
  notSelected: string;
  selectBowler: string;
  consoleTitle: string;
  consoleSub: string;
  overFinishedPrompt: string;
  pickBowler: string;
  dotBall: string;
  singleRun: string;
  doubleRun: string;
  tripleRun: string;
  fourRun: string;
  sixRun: string;
  extrasSection: string;
  wideLabel: string;
  wideSub: string;
  noBallLabel: string;
  noBallSub: string;
  byeLabel: string;
  byeSub: string;
  legByeLabel: string;
  legByeSub: string;
  widePrompt: string;
  noBallPrompt: string;
  byePrompt: string;
  legByePrompt: string;
  wicketButton: string;
  wicketModalTitle: string;
  wicketModalSub: string;
  dismissalTypeLabel: string;
  whoIsOutLabel: string;
  runsBeforeOutLabel: string;
  fielderOptionalLabel: string;
  selectOptional: string;
  finalWicketNotice: string;
  nextBatterLabel: string;
  selectedLabel: string;
  chooseLabel: string;
  confirmWicket: string;
  cancel: string;
  save: string;
  nextBowlerTitle: string;
  changeBowlerTitle: string;
  pickBowlerSub: string;
  bowledLastOver: string;
  opener1Label: string;
  opener2Label: string;
  openingBowlerLabel: string;
  differentOpenersError: string;
  startPlay: string;
  newMatchTitle: string;
  newMatchSub: string;
  matchTitleLabel: string;
  oversCountLabel: string;
  playersPerSideLabel: string;
  playersUnit: string;
  battingFirstLabel: string;
  startMatch: string;
  scorecardTitle: string;
  scorecardSub: string;
  battingCardTitle: string;
  bowlingCardTitle: string;
  batterCol: string;
  bowlerCol: string;
  didNotBat: string;
  fowTitle: string;
  rpoTitle: string;
  rpoSub: string;
  overByOverTitle: string;
  inProgressTag: string;
  wicketsWord: string;
  historyTitle: string;
  historySub: string;
  noHistoryTitle: string;
  noHistorySub: string;
  activeBadge: string;
  resumeMatch: string;
  openScorecard: string;
  deleteMatch: string;
  confirmDeleteMatch: string;
  yesDelete: string;
  no: string;
  squadsTitle: string;
  squadsSub: string;
  addPlayer: string;
  editTeamName: string;
  teamFullName: string;
  teamShortCode: string;
  selectedTeamLabel: string;
  confirmDeletePlayer: string;
  careerStatsTitle: string;
  matchesLabel: string;
  runsBallsLabel: string;
  highestLabel: string;
  wicketsLabel: string;
  bowlingBestLabel: string;
  editPlayerTitle: string;
  addPlayerTitle: string;
  uploadPhoto: string;
  removePhoto: string;
  photoUrlPlaceholder: string;
  playerNameLabel: string;
  jerseyLabel: string;
  roleLabel: string;
  batStyleLabel: string;
  bowlStyleLabel: string;
  setupTitle: string;
  setupSub: string;
  oversPerInningsLabel: string;
  currentLabel: string;
  oversHint: string;
  maxWicketsSuffix: string;
  wideExtraTitle: string;
  wideExtraDesc: string;
  nbExtraTitle: string;
  nbExtraDesc: string;
  autoSwapTitle: string;
  autoSwapDesc: string;
  backupSectionTitle: string;
  exportJson: string;
  importJson: string;
  importSuccess: string;
  importError: string;
  resetDemo: string;
  resetDemoConfirm: string;
  yesReset: string;
  aboutSectionTitle: string;
  createdByLabel: string;
  creatorName: string;
  installApp: string;
  installAppIOS: string;
  installAppIOSGuide: string;
  closeLabel: string;
  downloadPdf: string;
  generatingPdf: string;
  tournamentLabel: string;
  matchNameLabel: string;
  playerProfileTitle: string;
  viewProfilePdf: string;
  matchWiseTab: string;
  tournamentWiseTab: string;
  downloadMatchWisePdf: string;
  downloadTournamentWisePdf: string;
  noPlayerMatches: string;
  catchesLabel: string;
  stumpingsLabel: string;
  runOutsLabel: string;
  battingAvgLabel: string;
  strikeRateLabel: string;
  economyLabel: string;
  maidensLabel: string;
  foursSixesLabel: string;
  bestBowlingLabel: string;
  oversShortLabel: string;
  dismissalsLabel: string;
  selectPlayersBtn: string;
  checklistTitle: string;
  checklistSub: string;
  searchPlayersPlaceholder: string;
  playingBadge: string;
  benchBadge: string;
  unassignedLabel: string;
  captainLabel: string;
  setCaptain: string;
  team1Label: string;
  team2Label: string;
  playingCountSuffix: string;
  benchCountSuffix: string;
  doneLabel: string;
  stepSetup: string;
  stepToss: string;
  stepOpeners: string;
  nextLabel: string;
  backLabel: string;
  tossTitle: string;
  tossSub: string;
  whoCallsToss: string;
  chooseCallLabel: string;
  headsLabel: string;
  tailsLabel: string;
  flipCoinBtn: string;
  flippingLabel: string;
  tossWinnerLabel: string;
  chooseDecisionLabel: string;
  batChoice: string;
  bowlChoice: string;
  reflipBtn: string;
  skipTossBtn: string;
  tossWonBat: string;
  tossWonBowl: string;
  overallTab: string;
  allTimeLabel: string;
  yearlyLabel: string;
  monthlyLabel: string;
  downloadOverallPdf: string;
  downloadThisMatchPdf: string;
  teamPlayedForCol: string;
  opponentCol: string;
  resultCol: string;
  runsCol: string;
  ballsCol: string;
  matchByMatchTitle: string;
  notEnoughPlayersWarn: string;
  soldBadge: string;
  allPlayersFilter: string;
  benchShortLabel: string;
  noPlayersMatchFilter: string;
  lockedInOtherTeamHint: string;
  customOversLabel: string;
  customOversInputLabel: string;
  applyLabel: string;
  invalidOversWarn: string;
  switchAccount: string;
  tryRedirectSignIn: string;
  stayGuestBtn: string;
  copyDomainBtn: string;
  domainCopiedLabel: string;
  authUnauthorizedTitle: string;
  authUnauthorizedBody: string;
  authPopupBlockedTitle: string;
  authPopupBlockedBody: string;
  authPopupClosedTitle: string;
  authPopupClosedBody: string;
  authNetworkErrorBody: string;
  authIframeHint: string;
  authGenericErrorTitle: string;
  authProjectLabel: string;
  authDomainLabel: string;
  authSafeOfflineNote: string;
  authSelectAccountHint: string;
  authErrorDismiss: string;
}

const RAW_DICTIONARY: Record<keyof Translations, [string, string, string]> = {
  // [English, Bengali, Mixed]
  appName: ['MSI Cricket Zone', 'MSI Cricket Zone', 'MSI Cricket Zone'],
  brandSub: ['Live Scorer', 'লাইভ স্কোরার', 'লাইভ Scorer'],
  newMatch: ['New Match', 'নতুন ম্যাচ', 'New Match'],
  languageLabel: ['Language', 'ভাষা', 'ভাষা · Language'],
  langEn: ['English', 'English', 'English'],
  langBn: ['বাংলা', 'বাংলা', 'বাংলা'],
  langMixed: ['Mixed', 'মিশ্র', 'Mixed'],

  navLive: ['Live Score', 'লাইভ স্কোর', 'লাইভ · Live'],
  navLiveShort: ['Live', 'লাইভ', 'লাইভ'],
  navScorecard: ['Scorecard', 'স্কোরকার্ড', 'Scorecard'],
  navScorecardShort: ['Card', 'কার্ড', 'Card'],
  navHistory: ['History', 'ম্যাচ ইতিহাস', 'Match History'],
  navHistoryShort: ['History', 'ইতিহাস', 'History'],
  navSquads: ['Squads', 'দল ও খেলোয়াড়', 'দল · Squads'],
  navSquadsShort: ['Squads', 'দল', 'Squads'],
  navSetup: ['Setup', 'সেটআপ', 'Setup'],
  navSetupShort: ['Setup', 'সেটআপ', 'Setup'],

  signInGoogle: ['Sign in with Google', 'গুগল দিয়ে সাইন ইন', 'Sign in with Google'],
  signOut: ['Sign Out', 'সাইন আউট', 'Sign Out'],
  signingIn: ['Signing in...', 'সাইন ইন হচ্ছে...', 'Signing in...'],
  accountTitle: ['Account & Cloud Sync', 'অ্যাকাউন্ট ও ব্যাকআপ', 'Gmail অ্যাকাউন্ট ও ব্যাকআপ'],
  guestMode: ['Guest Local Mode', 'গেস্ট লোকাল মোড', 'Guest Local Mode'],
  guestHint: [
    'Sign in with Gmail to permanently save matches, squads & career stats to your account.',
    'আপনার ম্যাচ, দল ও ক্যারিয়ার পরিসংখ্যান স্থায়ীভাবে রাখতে জিমেইল দিয়ে সাইন ইন করুন।',
    'সব ম্যাচ, স্কোয়াড ও Career Stats স্থায়ীভাবে সেভ রাখতে Google / Gmail দিয়ে Sign in করুন।',
  ],
  syncSavedGmail: ['Saved to Gmail Account', 'জিমেইল অ্যাকাউন্টে সেভ আছে', 'Saved to Gmail Account'],
  syncOfflineSynced: ['Offline Synced', 'অফলাইন সিঙ্কড', 'Offline Synced'],
  syncLocalOnly: ['Local Browser Storage', 'লোকাল স্টোরেজ', 'Offline Local Mode'],
  syncSyncing: ['Syncing...', 'সিঙ্ক হচ্ছে...', 'Syncing...'],
  syncNow: ['Sync Now', 'সিঙ্ক করুন', 'Sync Now'],

  innings1: ['1st Innings', '১ম ইনিংস', '1st Innings'],
  innings2: ['2nd Innings', '২য় ইনিংস', '2nd Innings'],
  statusLive: ['LIVE', 'লাইভ', 'LIVE'],
  statusBreak: ['INNINGS BREAK', 'ইনিংস বিরতি', 'INNINGS BREAK'],
  statusCompleted: ['COMPLETED', 'সমাপ্ত', 'COMPLETED'],
  oversUnit: ['Overs', 'ওভার', 'Overs'],
  vs: ['vs', 'বনাম', 'বনাম'],
  crrLabel: ['CRR', 'বর্তমান রেট', 'CRR'],
  rrrLabel: ['RRR', 'প্রয়োজনীয় রেট', 'RRR'],
  targetLabel: ['Target', 'লক্ষ্য', 'Target'],
  extrasLabel: ['Extras', 'অতিরিক্ত', 'Extras'],
  needRunsPrefix: ['Need', 'জয়ের জন্য চাই', 'প্রয়োজন'],
  runsWord: ['runs', 'রান', 'Runs'],
  ballsRemainingPrefix: ['from', 'বাকি', 'বাকি'],
  ballsWord: ['balls', 'বল', 'Balls'],
  inningsBreakTitle: ['1st Innings Complete! Target is', '১ম ইনিংস শেষ! জয়ের লক্ষ্য', '1st Innings Complete! Target'],
  inningsBreakSub: [
    'Select opening batters and bowler to start the 2nd innings.',
    '২য় ইনিংস শুরু করতে দুই ওপেনার ও বোলার বাছুন।',
    '2nd Innings শুরু করতে Openers ও Bowler বেছে নিন।',
  ],
  startSecondInnings: ['Start 2nd Innings', '২য় ইনিংস শুরু করুন', 'Start 2nd Innings'],
  matchCompletedSub: [
    'Match finished · View full scorecard or start a new match',
    'ম্যাচ সম্পন্ন হয়েছে · পূর্ণাঙ্গ স্কোরকার্ড দেখুন বা নতুন ম্যাচ খেলুন',
    'ম্যাচ সমাপ্ত · পূর্ণাঙ্গ Scorecard দেখুন অথবা নতুন ম্যাচ শুরু করুন',
  ],
  viewScorecard: ['View Scorecard', 'স্কোরকার্ড দেখুন', 'View Scorecard'],
  undo: ['Undo', 'পূর্বাবস্থা', 'Undo'],
  swapStrike: ['Swap', 'প্রান্ত বদল', 'Swap'],

  battersTitle: ['Batters', 'বর্তমান ব্যাটার', 'বর্তমান Batters'],
  bowlerTitle: ['Current Bowler', 'বর্তমান বোলার', 'বর্তমান Bowler'],
  changeBowler: ['Change Bowler', 'বোলার বদল', 'Change Bowler'],
  strikerBadge: ['STRIKER', 'স্ট্রাইকার', 'STRIKER'],
  nonStrikerLabel: ['Non-Striker', 'নন-স্ট্রাইকার', 'Non-Striker'],
  ageLabel: ['Age', 'বয়স', 'বয়স'],
  thisOver: ['This Over', 'চলতি ওভার', 'This Over'],
  overNumberSuffix: ['Over', 'তম ওভার', 'Over'],
  notSelected: ['Not Selected', 'নির্বাচিত নয়', 'নির্বাচিত নয়'],
  selectBowler: ['Select Bowler', 'বোলার বাছুন', 'Bowler বাছুন'],

  consoleTitle: ['Scoring Console', 'স্কোরিং প্যানেল', 'One-Tap Scoring Console'],
  consoleSub: [
    'Tap runs, extras, or wicket for each delivery',
    'প্রতিটি বলের রান, অতিরিক্ত বা আউট এক ট্যাপেই দিন',
    'প্রতিটি বলের Runs, Extras বা Out এক ট্যাপেই যোগ করুন',
  ],
  overFinishedPrompt: [
    'Over finished! Pick the bowler for the next over.',
    'ওভার শেষ! পরের ওভারের বোলার নির্বাচন করুন।',
    'Over শেষ! পরের ওভারের Bowler বাছুন।',
  ],
  pickBowler: ['Pick Bowler', 'বোলার বাছুন', 'Pick Bowler'],
  dotBall: ['Dot Ball', 'ডট বল', 'Dot Ball'],
  singleRun: ['Single', '১ রান', '1 Run'],
  doubleRun: ['Double', '২ রান', '2 Runs'],
  tripleRun: ['Three', '৩ রান', '3 Runs'],
  fourRun: ['FOUR', 'চার', 'FOUR'],
  sixRun: ['SIX', 'ছয়', 'SIX'],
  extrasSection: ['Extras', 'অতিরিক্ত রান', 'Extras'],
  wideLabel: ['Wide', 'ওয়াইড', 'Wide'],
  wideSub: ['WD', 'ওয়াইড', 'ওয়াইড'],
  noBallLabel: ['No Ball', 'নো বল', 'No Ball'],
  noBallSub: ['NB', 'নো বল', 'নো বল'],
  byeLabel: ['Bye', 'বাই', 'Bye'],
  byeSub: ['B', 'বাই', 'বাই'],
  legByeLabel: ['Leg Bye', 'লেগ বাই', 'Leg Bye'],
  legByeSub: ['LB', 'লেগ বাই', 'লেগ বাই'],
  widePrompt: ['Wide + extra runs:', 'ওয়াইড + বাড়তি রান:', 'Wide + বাড়তি Runs:'],
  noBallPrompt: ['No Ball + runs off bat:', 'নো বল + ব্যাট থেকে রান:', 'No Ball + ব্যাট থেকে Runs:'],
  byePrompt: ['Select Bye runs:', 'বাই রান বেছে নিন:', 'Bye Runs বেছে নিন:'],
  legByePrompt: ['Select Leg Bye runs:', 'লেগ বাই রান বেছে নিন:', 'Leg Bye Runs বেছে নিন:'],
  wicketButton: ['WICKET · OUT', 'উইকেট · আউট', 'OUT · WICKET'],

  wicketModalTitle: ['Record Wicket', 'উইকেট রেকর্ড', 'Wicket / Out রেকর্ড'],
  wicketModalSub: ['Select dismissal type and next batter', 'আউটের ধরন ও নতুন ব্যাটার বাছুন', 'Out-এর ধরন ও পরবর্তী Batter বাছুন'],
  dismissalTypeLabel: ['Dismissal Type', 'আউটের ধরন', 'Dismissal Type'],
  whoIsOutLabel: ['Who is Out?', 'কে আউট হয়েছেন?', 'কে Out হয়েছেন?'],
  runsBeforeOutLabel: ['Runs Completed Before Out', 'আউটের আগে নেওয়া রান', 'Out হওয়ার আগে নেওয়া Runs'],
  fielderOptionalLabel: ['Fielder / Keeper (Optional)', 'ফিল্ডার / কিপার (ঐচ্ছিক)', 'Fielder / Keeper (Optional)'],
  selectOptional: ['Select (Optional)', 'নির্বাচন করুন (ঐচ্ছিক)', 'নির্বাচন করুন (Optional)'],
  finalWicketNotice: [
    'Final wicket! Confirming ends the innings as All Out.',
    'শেষ উইকেট! নিশ্চিত করলে ইনিংস অল-আউট হবে।',
    'এটি শেষ Wicket! নিশ্চিত করলে ইনিংস All Out হবে।',
  ],
  nextBatterLabel: ['Select Next Batter', 'পরবর্তী ব্যাটার বাছুন', 'Next Batter বেছে নিন'],
  selectedLabel: ['Selected', 'নির্বাচিত', 'Selected'],
  chooseLabel: ['Select', 'বাছুন', 'বাছুন'],
  confirmWicket: ['Confirm Wicket', 'উইকেট নিশ্চিত করুন', 'Confirm Out'],
  cancel: ['Cancel', 'বাতিল', 'Cancel'],
  save: ['Save', 'সেভ করুন', 'Save'],
  nextBowlerTitle: ['Select Next Bowler', 'পরবর্তী ওভারের বোলার', 'পরের ওভারের Bowler বাছুন'],
  changeBowlerTitle: ['Change Bowler', 'বোলার পরিবর্তন', 'Change Bowler'],
  pickBowlerSub: ['Choose a bowler from', 'বোলার বাছুন:', 'স্কোয়াড থেকে Bowler বাছুন:'],
  bowledLastOver: ['Bowled last over', 'আগের ওভার করেছেন', 'আগের Over করেছেন'],
  opener1Label: ['Opener 1 (Striker)', 'ওপেনার ১ (স্ট্রাইকার)', 'Opener 1 (Striker)'],
  opener2Label: ['Opener 2 (Non-Striker)', 'ওপেনার ২ (নন-স্ট্রাইকার)', 'Opener 2 (Non-Striker)'],
  openingBowlerLabel: ['Opening Bowler', 'উদ্বোধনী বোলার', 'Opening Bowler'],
  differentOpenersError: ['Choose two different openers.', 'দুইজন ভিন্ন ওপেনার বাছুন।', 'দুইজন ভিন্ন Opener বেছে নিন।'],
  startPlay: ['Start Innings', 'ইনিংস শুরু করুন', 'Start Innings'],
  newMatchTitle: ['Start New Match', 'নতুন ম্যাচ শুরু করুন', 'Start New Match'],
  newMatchSub: ['Set overs, batting team & openers', 'ওভার, দল ও ওপেনার নির্ধারণ করুন', 'Overs, Batting First দল ও Openers ঠিক করুন'],
  matchTitleLabel: ['Match Title', 'ম্যাচের শিরোনাম', 'ম্যাচের নাম · Title'],
  oversCountLabel: ['Overs', 'ওভার সংখ্যা', 'Overs'],
  playersPerSideLabel: ['Players Per Side', 'প্রতি দলে খেলোয়াড়', 'প্রতি দলে Players'],
  playersUnit: ['Players', 'জন', 'জন'],
  battingFirstLabel: ['Batting First', 'প্রথমে ব্যাটিং', 'Batting First'],
  startMatch: ['Start Match', 'ম্যাচ শুরু করুন', 'Start Match'],

  scorecardTitle: ['Full Scorecard', 'পূর্ণাঙ্গ স্কোরকার্ড', 'Full Scorecard'],
  scorecardSub: [
    'Batting, bowling, extras, fall of wickets & over chart',
    'ব্যাটিং, বোলিং, অতিরিক্ত রান ও ওভার-বাই-ওভার চার্ট',
    'Batting, Bowling, Extras, FOW ও Over-by-Over চার্ট',
  ],
  battingCardTitle: ['Batting Scorecard', 'ব্যাটিং তালিকা', 'Batting Scorecard'],
  bowlingCardTitle: ['Bowling Scorecard', 'বোলিং তালিকা', 'Bowling Scorecard'],
  batterCol: ['Batter', 'ব্যাটার', 'Batter'],
  bowlerCol: ['Bowler', 'বোলার', 'Bowler'],
  didNotBat: ['Did not bat', 'ব্যাট করেননি', 'Did not bat'],
  fowTitle: ['Fall of Wickets (FOW)', 'উইকেট পতন', 'Fall of Wickets (FOW)'],
  rpoTitle: ['Runs Per Over', 'ওভার প্রতি রান', 'Runs Per Over'],
  rpoSub: ['Green = Runs · Red W = Wicket', 'সবুজ = রান · লাল W = উইকেট', 'সবুজ = Runs · লাল W = Wicket'],
  overByOverTitle: ['Over-by-Over Log', 'ওভার-বাই-ওভার বিবরণ', 'Over-by-Over লগ'],
  inProgressTag: ['(Live)', '(চলমান)', '(Live)'],
  wicketsWord: ['wkts', 'উইকেট', 'Wkts'],

  historyTitle: ['Saved Match History', 'সংরক্ষিত ম্যাচ ইতিহাস', 'Saved Match History'],
  historySub: [
    'Matches & scorecards saved under your Gmail account',
    'আপনার অ্যাকাউন্টে সংরক্ষিত সব ম্যাচ ও স্কোরকার্ড',
    'আপনার Gmail অ্যাকাউন্টে সেভ থাকা সব ম্যাচ ও Scorecard',
  ],
  noHistoryTitle: ['No Saved Matches Yet', 'কোনো সংরক্ষিত ম্যাচ নেই', 'কোনো Saved Match নেই'],
  noHistorySub: [
    'Matches you play or complete are saved here automatically.',
    'আপনি যে ম্যাচগুলো খেলবেন তা এখানে স্বয়ংক্রিয়ভাবে সেভ থাকবে।',
    'খেলা প্রতিটি ম্যাচ এখানে স্থায়ীভাবে সেভ থাকবে।',
  ],
  activeBadge: ['LIVE', 'চলমান', 'LIVE'],
  resumeMatch: ['Open Live', 'লাইভ খুলুন', 'Live খুলুন'],
  openScorecard: ['Scorecard', 'স্কোরকার্ড', 'Scorecard'],
  deleteMatch: ['Delete', 'মুছুন', 'Delete'],
  confirmDeleteMatch: ['Delete this match permanently?', 'ম্যাচটি স্থায়ীভাবে মুছে ফেলবেন?', 'ম্যাচটি স্থায়ীভাবে Delete করবেন?'],
  yesDelete: ['Yes, Delete', 'হ্যাঁ, মুছুন', 'Yes, Delete'],
  no: ['No', 'না', 'না'],

  squadsTitle: ['Teams & Players', 'দল ও খেলোয়াড় তালিকা', 'দল ও খেলোয়াড় · Squads'],
  squadsSub: [
    'Manage players with photo, age, role & career stats',
    'ছবি, বয়স, ভূমিকা ও ক্যারিয়ার পরিসংখ্যানসহ দল সাজান',
    'Photo, বয়স, Role এবং Career Stats সহ দল পরিচালনা করুন',
  ],
  addPlayer: ['Add Player', 'নতুন খেলোয়াড়', 'Add Player'],
  editTeamName: ['Edit Team', 'দলের নাম এডিট', 'Edit Team'],
  teamFullName: ['Team Full Name', 'দলের পূর্ণ নাম', 'দলের পূর্ণ নাম'],
  teamShortCode: ['Short Code', 'শর্ট কোড', 'Short Code'],
  selectedTeamLabel: ['Selected Team', 'নির্বাচিত দল', 'Selected Team'],
  confirmDeletePlayer: ['Remove player from squad?', 'খেলোয়াড়কে মুছে ফেলবেন?', 'খেলোয়াড়কে Delete করবেন?'],
  careerStatsTitle: ['Career Stats', 'ক্যারিয়ার পরিসংখ্যান', 'Career Stats'],
  matchesLabel: ['Matches', 'ম্যাচ', 'Matches'],
  runsBallsLabel: ['Runs (B)', 'রান (বল)', 'Runs (B)'],
  highestLabel: ['Best', 'সর্বোচ্চ', 'Best'],
  wicketsLabel: ['Wickets', 'উইকেট', 'Wickets'],
  bowlingBestLabel: ['Bowling', 'বোলিং', 'Bowling'],
  editPlayerTitle: ['Edit Player Profile', 'খেলোয়াড়ের তথ্য এডিট', 'Edit Player Profile'],
  addPlayerTitle: ['Add New Player', 'নতুন খেলোয়াড় যোগ করুন', 'Add New Player'],
  uploadPhoto: ['Upload Photo', 'ছবি আপলোড', 'Upload Photo'],
  removePhoto: ['Remove', 'সরান', 'Remove'],
  photoUrlPlaceholder: ['Or paste photo URL (optional)', 'অথবা ছবির URL দিন (ঐচ্ছিক)', 'অথবা Photo URL দিন (Optional)'],
  playerNameLabel: ['Player Name', 'খেলোয়াড়ের নাম', 'খেলোয়াড়ের নাম · Name'],
  jerseyLabel: ['Jersey #', 'জার্সি নম্বর', 'Jersey #'],
  roleLabel: ['Role', 'ভূমিকা', 'Role'],
  batStyleLabel: ['Batting Style', 'ব্যাটিং ধরন', 'Batting Style'],
  bowlStyleLabel: ['Bowling Style', 'বোলিং ধরন', 'Bowling Style'],

  setupTitle: ['Match Setup & Settings', 'ম্যাচ সেটআপ ও সেটিংস', 'Match Setup & Settings'],
  setupSub: [
    'Configure overs, rules, JSON backup, language & account',
    'ওভার, নিয়ম, ব্যাকআপ ও ভাষা সেট করুন',
    'Overs (6/8/10/12/14/16/20/Custom), Rules, Backup ও ভাষা সেট করুন',
  ],
  oversPerInningsLabel: ['Overs Per Innings', 'ইনিংস প্রতি ওভার', 'Overs Per Innings'],
  currentLabel: ['Current', 'বর্তমান', 'Current'],
  oversHint: [
    'Choose 6, 8, 10, 12, 14, 16, 20 preset or Custom to enter any over count (1–50).',
    '৬, ৮, ১০, ১২, ১৪, ১৬, ২০ প্রিসেট অথবা কাস্টম চাপিয়ে যেকোনো ওভার (১–৫০) লিখুন।',
    '6, 8, 10, 12, 14, 16, 20 preset অথবা Custom দিয়ে যেকোনো ওভার (1–50) দিন।',
  ],
  maxWicketsSuffix: ['max wickets', 'সর্বোচ্চ উইকেট', 'Max Wickets'],
  wideExtraTitle: ['1 Extra Run on Wide', 'ওয়াইডে ১ অতিরিক্ত রান', 'Wide-এ অতিরিক্ত 1 Run'],
  wideExtraDesc: [
    'Adds +1 run to team & bowler on Wide',
    'প্রতিটি ওয়াইডে দল ও বোলারের খাতায় ১ রান যোগ হবে',
    'প্রতিটি Wide বলে দল ও বোলারের স্কোরে +1 Run যোগ হবে',
  ],
  nbExtraTitle: ['1 Extra Run on No Ball', 'নো বলে ১ অতিরিক্ত রান', 'No Ball-এ অতিরিক্ত 1 Run'],
  nbExtraDesc: [
    'Adds +1 penalty run on No Ball',
    'প্রতিটি নো বলে ১ রান পেনাল্টি যোগ হবে',
    'প্রতিটি No Ball-এ পেনাল্টি +1 Run যোগ হবে',
  ],
  autoSwapTitle: ['Auto-Swap Strike', 'স্বয়ংক্রিয় প্রান্ত বদল', 'Auto-Swap Strike'],
  autoSwapDesc: [
    'Auto swaps strike on odd runs & end of over',
    'বিজোড় রানে ও ওভার শেষে প্রান্ত অটো বদল হবে',
    'বিজোড় Runs ও প্রতি 6 balls পর Strike অটো বদল হবে',
  ],
  backupSectionTitle: ['Match Controls & JSON Backup', 'ম্যাচ নিয়ন্ত্রণ ও ব্যাকআপ', 'Match Controls & JSON Backup'],
  exportJson: ['Export JSON Backup', 'ব্যাকআপ ডাউনলোড (JSON)', 'Export JSON Backup'],
  importJson: ['Import JSON Backup', 'ব্যাকআপ রিস্টোর (JSON)', 'Import JSON Backup'],
  importSuccess: ['Backup restored successfully.', 'ব্যাকআপ সফলভাবে রিস্টোর হয়েছে।', 'Backup সফলভাবে রিস্টোর হয়েছে।'],
  importError: ['Invalid backup JSON file.', 'সঠিক ব্যাকআপ JSON ফাইল নয়।', 'সঠিক JSON Backup ফাইল নয়।'],
  resetDemo: ['Reset Demo Match', 'ডেমো রিসেট', 'Reset Demo Data'],
  resetDemoConfirm: ['Restore default demo match?', 'ডেমো ম্যাচ ফিরিয়ে আনবেন?', 'Demo Match ফিরিয়ে আনবেন?'],
  yesReset: ['Yes, Reset', 'হ্যাঁ, রিসেট', 'Yes, Reset'],
  aboutSectionTitle: ['About MSI Cricket Zone', 'অ্যাপ পরিচিতি', 'About MSI Cricket Zone'],
  createdByLabel: ['Created by', 'নির্মাতা', 'Created by'],
  creatorName: ['MD SHARIFUL ISLAM', 'MD SHARIFUL ISLAM', 'MD SHARIFUL ISLAM'],
  installApp: ['Install App', 'অ্যাপ ইনস্টল', 'Install App'],
  installAppIOS: ['Install on iPhone / iPad', 'আইফোনে ইনস্টল করুন', 'Install on iOS'],
  installAppIOSGuide: [
    'Tap the Share button in Safari, scroll down, and tap "Add to Home Screen" to install MSI Cricket Zone.',
    'সাফারি টুলবারে শেয়ার বাটনে ট্যাপ করে নিচে স্ক্রল করুন এবং "Add to Home Screen" চাপুন।',
    'Safari-তে Share বাটনে ট্যাপ করে নিচে যান এবং "Add to Home Screen" সিলেক্ট করুন।',
  ],
  closeLabel: ['Close', 'বন্ধ করুন', 'Close'],
  downloadPdf: ['Download PDF', 'পিডিএফ ডাউনলোড', 'Download PDF'],
  generatingPdf: ['Generating PDF...', 'পিডিএফ তৈরি হচ্ছে...', 'Generating PDF...'],
  tournamentLabel: ['Tournament / Series', 'টুর্নামেন্ট / সিরিজ', 'Tournament / Series'],
  matchNameLabel: ['Match Name', 'ম্যাচের নাম', 'Match Name'],
  playerProfileTitle: ['Player Profile & PDF Report', 'খেলোয়াড়ের প্রোফাইল ও পিডিএফ', 'Player Profile & PDF'],
  viewProfilePdf: ['Profile & PDF', 'প্রোফাইল ও পিডিএফ', 'Profile & PDF'],
  matchWiseTab: ['Match-wise', 'ম্যাচ ভিত্তিক', 'Match-wise'],
  tournamentWiseTab: ['Tournament-wise', 'টুর্নামেন্ট ভিত্তিক', 'Tournament-wise'],
  downloadMatchWisePdf: ['Download Match-wise PDF', 'ম্যাচ ভিত্তিক পিডিএফ', 'Match-wise PDF'],
  downloadTournamentWisePdf: ['Download Tournament PDF', 'টুর্নামেন্ট ভিত্তিক পিডিএফ', 'Tournament PDF'],
  noPlayerMatches: [
    'No match appearances recorded yet for this player.',
    'এই খেলোয়াড়ের এখনো কোনো ম্যাচ রেকর্ড নেই।',
    'এই Player-এর এখনো কোনো Match রেকর্ড নেই।',
  ],
  catchesLabel: ['Catches', 'ক্যাচ', 'Catches'],
  stumpingsLabel: ['Stumpings', 'স্টাম্পিং', 'Stumpings'],
  runOutsLabel: ['Run Outs', 'রান আউট', 'Run Outs'],
  battingAvgLabel: ['Avg', 'গড়', 'Avg'],
  strikeRateLabel: ['SR', 'স্ট্রাইক রেট', 'SR'],
  economyLabel: ['ECO', 'ইকোনমি', 'ECO'],
  maidensLabel: ['Maidens', 'মেইডেন', 'Maidens'],
  foursSixesLabel: ['4s / 6s', 'চার / ছয়', '4s / 6s'],
  bestBowlingLabel: ['Best Bowl', 'সেরা বোলিং', 'Best Bowl'],
  oversShortLabel: ['Overs', 'ওভার', 'Overs'],
  dismissalsLabel: ['Dismissals', 'ডিসমিসাল', 'Dismissals'],
  selectPlayersBtn: ['Select Players', 'খেলোয়াড় বাছুন', 'Select Players'],
  checklistTitle: ['Select Match Squads', 'ম্যাচের স্কোয়াড বাছুন', 'Select Match Squads'],
  checklistSub: [
    'Assign players from your saved pool to Team 1, Team 2, Bench, and set Captains',
    'সংরক্ষিত তালিকা থেকে দল ১, দল ২, বেঞ্চ ও ক্যাপ্টেন নির্ধারণ করুন',
    'Saved Pool থেকে Team 1, Team 2, Bench/Extra ও Captain (C) বাছুন',
  ],
  searchPlayersPlaceholder: ['Search players by name or role...', 'নাম বা ভূমিকা দিয়ে খুঁজুন...', 'Search Players...'],
  playingBadge: ['Playing', 'মূল একাদশ', 'Playing'],
  benchBadge: ['Bench / Extra', 'বেঞ্চ / অতিরিক্ত', 'Bench / Extra'],
  unassignedLabel: ['Pool', 'তালিকায়', 'Pool'],
  captainLabel: ['Captain', 'ক্যাপ্টেন', 'Captain'],
  setCaptain: ['Set C', 'ক্যাপ্টেন করুন', 'Set C'],
  team1Label: ['Team 1', 'দল ১', 'Team 1'],
  team2Label: ['Team 2', 'দল ২', 'Team 2'],
  playingCountSuffix: ['playing', 'জন মূল', 'Playing'],
  benchCountSuffix: ['bench', 'জন বেঞ্চ', 'Bench'],
  doneLabel: ['Done', 'সম্পন্ন', 'Done'],
  stepSetup: ['1. Squads', '১. দল', '1. Squads'],
  stepToss: ['2. Toss', '২. টস', '2. Toss'],
  stepOpeners: ['3. Start', '৩. শুরু', '3. Start'],
  nextLabel: ['Next', 'পরবর্তী', 'Next'],
  backLabel: ['Back', 'পিছনে', 'Back'],
  tossTitle: ['Coin Toss', 'কয়েন টস', 'Animated Coin Toss'],
  tossSub: [
    'Select the calling team, pick Heads or Tails, and flip the coin',
    'কল করা দল বেছে হেড বা টেইল দিন এবং কয়েন টস করুন',
    'Calling Team বেছে Heads/Tails সিলেক্ট করে Coin Flip করুন',
  ],
  whoCallsToss: ['Which team calls the toss?', 'কোন দল টস কল করবে?', 'কোন দল Toss কল করবে?'],
  chooseCallLabel: ['Choose Heads or Tails', 'হেড না টেইল?', 'Heads না Tails?'],
  headsLabel: ['HEADS', 'হেড', 'HEADS'],
  tailsLabel: ['TAILS', 'টেইল', 'TAILS'],
  flipCoinBtn: ['Flip Coin', 'টস করুন', 'Flip Coin'],
  flippingLabel: ['Flipping...', 'কয়েন ঘুরছে...', 'Flipping...'],
  tossWinnerLabel: ['Toss Winner', 'টস জয়ী', 'Toss Winner'],
  chooseDecisionLabel: ['Choose Bat or Bowl', 'ব্যাট নাকি বল?', 'Bat নাকি Bowl?'],
  batChoice: ['BAT', 'ব্যাটিং', 'BAT'],
  bowlChoice: ['BOWL', 'বোলিং', 'BOWL'],
  reflipBtn: ['Re-flip', 'আবার টস', 'Re-flip'],
  skipTossBtn: ['Skip Toss', 'টস বাদ দিন', 'Skip Toss'],
  tossWonBat: ['won the toss & chose to Bat', 'টস জিতে ব্যাটিং নিয়েছে', 'Toss জিতে Bat নিয়েছে'],
  tossWonBowl: ['won the toss & chose to Bowl', 'টস জিতে বোলিং নিয়েছে', 'Toss জিতে Bowl নিয়েছে'],
  overallTab: ['Overall / Period', 'সামগ্রিক / সময়কাল', 'Overall / Period'],
  allTimeLabel: ['All-Time', 'সর্বকালের', 'All-Time'],
  yearlyLabel: ['Yearly', 'বাৎসরিক', 'Yearly'],
  monthlyLabel: ['Monthly', 'মাসিক', 'Monthly'],
  downloadOverallPdf: ['Download Overall PDF', 'সামগ্রিক পিডিএফ', 'Overall PDF'],
  downloadThisMatchPdf: ['Match PDF', 'ম্যাচ পিডিএফ', 'Match PDF'],
  teamPlayedForCol: ['Team', 'দল', 'Team'],
  opponentCol: ['Opponent', 'প্রতিপক্ষ', 'Opponent'],
  resultCol: ['Result', 'ফলাফল', 'Result'],
  runsCol: ['Runs', 'রান', 'Runs'],
  ballsCol: ['Balls', 'বল', 'Balls'],
  matchByMatchTitle: ['Match-by-Match Record', 'ম্যাচ-ভিত্তিক রেকর্ড', 'Match-by-Match Record'],
  notEnoughPlayersWarn: [
    'Each team needs at least 2 playing members.',
    'প্রতিটি দলে কমপক্ষে ২ জন মূল খেলোয়াড় প্রয়োজন।',
    'প্রতি দলে কমপক্ষে 2 জন Playing Player প্রয়োজন।',
  ],
  soldBadge: ['Sold', 'সোল্ড', 'Sold'],
  allPlayersFilter: ['All', 'সবাই', 'All'],
  benchShortLabel: ['Bench', 'বেঞ্চ', 'Bench'],
  noPlayersMatchFilter: [
    'No players match your filter.',
    'কোনো খেলোয়াড় পাওয়া যায়নি।',
    'কোনো Player পাওয়া যায়নি।',
  ],
  lockedInOtherTeamHint: [
    'Already selected for the other team. Unselect there first to move.',
    'অন্য দলে নেওয়া হয়েছে। সরাতে ওই দলের ট্যাব থেকে আনচেক করুন।',
    'Already Sold in the other team. Unselect there first to move.',
  ],
  customOversLabel: ['Custom', 'কাস্টম', 'Custom'],
  customOversInputLabel: [
    'Custom Overs (1–50)',
    'কাস্টম ওভার (১–৫০)',
    'Custom Overs (1–50)',
  ],
  applyLabel: ['Apply', 'সেট করুন', 'Apply'],
  invalidOversWarn: [
    'Enter a whole number between 1 and 50.',
    '১ থেকে ৫০-এর মধ্যে একটি পূর্ণ সংখ্যা লিখুন।',
    '1 থেকে 50-এর মধ্যে একটি পূর্ণ সংখ্যা লিখুন।',
  ],
  switchAccount: [
    'Switch Account',
    'অ্যাকাউন্ট পরিবর্তন',
    'Switch Account',
  ],
  tryRedirectSignIn: [
    'Try Redirect Sign-In',
    'রিডাইরেক্ট দিয়ে সাইন ইন',
    'Redirect দিয়ে Sign In',
  ],
  stayGuestBtn: [
    'Continue in Guest Mode',
    'গেস্ট মোডে চালিয়ে যান',
    'Guest Mode-এ থাকুন',
  ],
  copyDomainBtn: ['Copy Domain', 'ডোমেইন কপি', 'Copy Domain'],
  domainCopiedLabel: ['Copied!', 'কপি হয়েছে!', 'Copied!'],
  authUnauthorizedTitle: [
    'Domain Not Authorized',
    'ডোমেইন অনুমোদিত নয়',
    'Domain Not Authorized',
  ],
  authUnauthorizedBody: [
    'Add this domain in Firebase Console → Authentication → Settings → Authorized domains. Until then, all your data stays safely saved locally.',
    'Firebase Console → Authentication → Settings → Authorized domains-এ নিচের ডোমেইনটি যোগ করুন। অনুমোদন না হওয়া পর্যন্ত আপনার সব তথ্য এই ডিভাইসে নিরাপদ থাকবে।',
    'Firebase Console → Authentication → Settings → Authorized domains-এ নিচের Domain যোগ করুন। ততক্ষণ আপনার সব Data এই device-এ safe থাকবে।',
  ],
  authPopupBlockedTitle: [
    'Google Popup Blocked',
    'গুগল পপআপ ব্লক হয়েছে',
    'Google Popup Blocked',
  ],
  authPopupBlockedBody: [
    'Your browser blocked the Google account chooser popup. Allow popups for this site or try Redirect Sign-In.',
    'ব্রাউজার গুগল অ্যাকাউন্ট বাছাই করার পপআপ ব্লক করেছে। পপআপ অনুমতি দিন অথবা রিডাইরেক্ট দিয়ে সাইন ইন করুন।',
    'Browser Google account chooser popup block করেছে। Popup allow করুন অথবা Redirect দিয়ে Sign In করুন।',
  ],
  authPopupClosedTitle: [
    'Sign-In Cancelled',
    'সাইন ইন বাতিল হয়েছে',
    'Sign-In Cancelled',
  ],
  authPopupClosedBody: [
    'The Google account chooser was closed before signing in. Tap Sign in with Google again to choose an account.',
    'অ্যাকাউন্ট বাছাই করার আগেই গুগল সাইন-ইন উইন্ডো বন্ধ হয়ে গেছে। অ্যাকাউন্ট বাছাই করতে আবার ট্যাপ করুন।',
    'Account choose করার আগেই Google Sign-In window বন্ধ হয়ে গেছে। আবার tap করুন।',
  ],
  authNetworkErrorBody: [
    'Network issue while connecting to Google Sign-In. Check your internet connection or keep scoring offline.',
    'ইন্টারনেট সংযোগ সমস্যার কারণে গুগল সাইন ইন হয়নি। সংযোগ পরীক্ষা করুন অথবা অফলাইনে চালিয়ে যান।',
    'Network issue-এর কারণে Google Sign-In হয়নি। Connection check করুন অথবা offline চালিয়ে যান।',
  ],
  authIframeHint: [
    'In a preview frame? Open the app in a separate browser tab if Google blocks the chooser.',
    'প্রিভিউ ফ্রেমে সাইন ইন আটকে গেলে অ্যাপটি আলাদা ব্রাউজার ট্যাবে খুলে চেষ্টা করুন।',
    'Preview frame-এ Sign-In block হলে আলাদা browser tab-এ open করে try করুন।',
  ],
  authGenericErrorTitle: [
    'Google Sign-In Issue',
    'গুগল সাইন ইন সমস্যা',
    'Google Sign-In Issue',
  ],
  authProjectLabel: ['Firebase Project', 'Firebase প্রজেক্ট', 'Firebase Project'],
  authDomainLabel: ['Domain to add', 'যোগ করার ডোমেইন', 'Domain to add'],
  authSafeOfflineNote: [
    'Guest Local Mode is active — matches, teams, players & career stats stay safe on this device.',
    'গেস্ট লোকাল মোড চালু আছে — সব ম্যাচ, দল, খেলোয়াড় ও ক্যারিয়ার রেকর্ড এই ডিভাইসে নিরাপদে সেভ হচ্ছে।',
    'Guest Local Mode active — সব Match, Team, Player ও Career Stats এই device-এ safe আছে।',
  ],
  authSelectAccountHint: [
    'Choose from the Google accounts signed in on your device.',
    'আপনার ডিভাইসের যেকোনো গুগল অ্যাকাউন্ট বেছে নিয়ে সাইন ইন করুন।',
    'আপনার device-এর যেকোনো Google account select করে Sign in করুন।',
  ],
  authErrorDismiss: ['Dismiss', 'বন্ধ করুন', 'Dismiss'],
};

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function formatLocalizedNumber(
  value: number | string,
  lang: AppLanguage
): string {
  const str = String(value);
  if (lang !== 'bn') return str;
  return str.replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)]);
}

export function getTranslations(lang: AppLanguage): Translations {
  const idx = lang === 'en' ? 0 : lang === 'bn' ? 1 : 2;
  const out = {} as Translations;
  (Object.keys(RAW_DICTIONARY) as (keyof Translations)[]).forEach((key) => {
    out[key] = RAW_DICTIONARY[key][idx];
  });
  return out;
}
