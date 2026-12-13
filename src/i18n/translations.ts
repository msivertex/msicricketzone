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
  endMatchBtn: string;
  endMatchModalTitle: string;
  endMatchModalSub: string;
  endAndDeclareResult: string;
  endAndDeclareSub: string;
  abandonMatchBtn: string;
  abandonMatchSub: string;
  endMatchNoResultHint: string;
  freeHitTitle: string;
  freeHitDesc: string;
  freeHitBadge: string;
  endInningsBtn: string;
  endInningsModalTitle: string;
  endInningsModalSub1: string;
  endInningsModalSub2: string;
  endInningsConfirmBtn: string;
  selectDismissalPrompt: string;
  historyLiveSection: string;
  historyCompletedSection: string;
  historySearchPlaceholder: string;
  filterAllMatches: string;
  filterDecided: string;
  filterNoResult: string;
  noMatchesFoundTitle: string;
  clearFiltersBtn: string;
  squadSearchPlaceholder: string;
  clearSearchLabel: string;
  shareLiveBtn: string;
  shareLiveModalTitle: string;
  shareLiveModalSub: string;
  shareOnWhatsApp: string;
  copyLinkBtn: string;
  linkCopiedLabel: string;
  shareLiveActiveNote: string;
  shareLiveSignInNote: string;
  sharePublishingLabel: string;
  viewerReadOnlyBadge: string;
  viewerUpdatingLabel: string;
  viewerLastUpdated: string;
  viewerLoadingLabel: string;
  viewerNotFoundTitle: string;
  viewerNotFoundSub: string;
  viewerErrorLabel: string;
  viewerOtherTeamMatchHint: string;
  commentaryTitle: string;
  commentarySub: string;
  commentaryEmpty: string;
  commentaryToWord: string;
  commentaryDotBall: string;
  commentarySingle: string;
  commentaryRuns: string;
  commentaryFour: string;
  commentarySix: string;
  commentaryWicket: string;
  commentaryWide: string;
  commentaryNoBall: string;
  commentaryBye: string;
  commentaryLegBye: string;
  commentaryFreeHitTag: string;
  commentaryOutWord: string;
  commentaryNewestFirst: string;
  commentaryMatchOrder: string;
  chartsSectionTitle: string;
  chartsEmptyState: string;
  manhattanTitle: string;
  manhattanSub: string;
  wormTitle: string;
  wormSub: string;
  chartOverAxis: string;
  chartRunsAxis: string;
  careerOverviewTitle: string;
  inningsBattedLabel: string;
  totalRunsLabel: string;
  ballsFacedLabel: string;
  foursLabel: string;
  sixesLabel: string;
  mvpTitle: string;
  mvpShortLabel: string;
  mvpPointsLabel: string;
}

const RAW_DICTIONARY: Record<keyof Translations, [string, string, string]> = {
  // [English, Bengali, Mixed]
  appName: ['MSI Cricket Zone', 'MSI Cricket Zone', 'MSI Cricket Zone'],
  brandSub: ['Live Scorer', 'লাইভ স্কোরার', 'Live Scorer'],
  newMatch: ['New Match', 'নতুন ম্যাচ', 'New Match'],
  languageLabel: ['Language', 'ভাষা', 'Language'],
  langEn: ['English', 'English', 'English'],
  langBn: ['বাংলা', 'বাংলা', 'বাংলা'],
  langMixed: ['Mixed', 'মিশ্র', 'Mixed'],

  navLive: ['Live Score', 'লাইভ স্কোর', 'Live Score'],
  navLiveShort: ['Live', 'লাইভ', 'Live'],
  navScorecard: ['Scorecard', 'স্কোরকার্ড', 'Scorecard'],
  navScorecardShort: ['Card', 'কার্ড', 'Card'],
  navHistory: ['History', 'ম্যাচ ইতিহাস', 'History'],
  navHistoryShort: ['History', 'ইতিহাস', 'History'],
  navSquads: ['Squads', 'দল ও খেলোয়াড়', 'Squads'],
  navSquadsShort: ['Squads', 'দল', 'Squads'],
  navSetup: ['Setup', 'সেটআপ', 'Setup'],
  navSetupShort: ['Setup', 'সেটআপ', 'Setup'],

  signInGoogle: ['Sign in with Google', 'গুগল দিয়ে সাইন ইন', 'Sign in with Google'],
  signOut: ['Sign Out', 'সাইন আউট', 'Sign Out'],
  signingIn: ['Signing in...', 'সাইন ইন হচ্ছে...', 'Signing in...'],
  accountTitle: ['Account & Cloud Sync', 'অ্যাকাউন্ট ও ব্যাকআপ', 'Account & Cloud Sync'],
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
  vs: ['vs', 'বনাম', 'vs'],
  crrLabel: ['CRR', 'বর্তমান রেট', 'CRR'],
  rrrLabel: ['RRR', 'প্রয়োজনীয় রেট', 'RRR'],
  targetLabel: ['Target', 'লক্ষ্য', 'Target'],
  extrasLabel: ['Extras', 'অতিরিক্ত', 'Extras'],
  needRunsPrefix: ['Need', 'জয়ের জন্য চাই', 'Need'],
  runsWord: ['runs', 'রান', 'runs'],
  ballsRemainingPrefix: ['from', 'বাকি', 'from'],
  ballsWord: ['balls', 'বল', 'balls'],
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

  battersTitle: ['Batters', 'বর্তমান ব্যাটার', 'Batters'],
  bowlerTitle: ['Current Bowler', 'বর্তমান বোলার', 'Current Bowler'],
  changeBowler: ['Change Bowler', 'বোলার বদল', 'Change Bowler'],
  strikerBadge: ['STRIKER', 'স্ট্রাইকার', 'STRIKER'],
  nonStrikerLabel: ['Non-Striker', 'নন-স্ট্রাইকার', 'Non-Striker'],
  ageLabel: ['Age', 'বয়স', 'Age'],
  thisOver: ['This Over', 'চলতি ওভার', 'This Over'],
  overNumberSuffix: ['Over', 'তম ওভার', 'Over'],
  notSelected: ['Not Selected', 'নির্বাচিত নয়', 'Not Selected'],
  selectBowler: ['Select Bowler', 'বোলার বাছুন', 'Select Bowler'],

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
  wideSub: ['WD', 'ওয়াইড', 'WD'],
  noBallLabel: ['No Ball', 'নো বল', 'No Ball'],
  noBallSub: ['NB', 'নো বল', 'NB'],
  byeLabel: ['Bye', 'বাই', 'Bye'],
  byeSub: ['B', 'বাই', 'B'],
  legByeLabel: ['Leg Bye', 'লেগ বাই', 'Leg Bye'],
  legByeSub: ['LB', 'লেগ বাই', 'LB'],
  widePrompt: ['Wide + extra runs:', 'ওয়াইড + বাড়তি রান:', 'Wide + extra runs:'],
  noBallPrompt: ['No Ball + runs off bat:', 'নো বল + ব্যাট থেকে রান:', 'No Ball + runs off bat:'],
  byePrompt: ['Select Bye runs:', 'বাই রান বেছে নিন:', 'Select Bye runs:'],
  legByePrompt: ['Select Leg Bye runs:', 'লেগ বাই রান বেছে নিন:', 'Select Leg Bye runs:'],
  wicketButton: ['WICKET · OUT', 'উইকেট · আউট', 'WICKET · OUT'],

  wicketModalTitle: ['Record Wicket', 'উইকেট রেকর্ড', 'Record Wicket'],
  wicketModalSub: ['Select dismissal type and next batter', 'আউটের ধরন ও নতুন ব্যাটার বাছুন', 'Out-এর ধরন ও পরবর্তী Batter বাছুন'],
  dismissalTypeLabel: ['Dismissal Type', 'আউটের ধরন', 'Dismissal Type'],
  whoIsOutLabel: ['Who is Out?', 'কে আউট হয়েছেন?', 'Who is Out?'],
  runsBeforeOutLabel: ['Runs Completed Before Out', 'আউটের আগে নেওয়া রান', 'Runs Completed Before Out'],
  fielderOptionalLabel: ['Fielder / Keeper (Optional)', 'ফিল্ডার / কিপার (ঐচ্ছিক)', 'Fielder / Keeper (Optional)'],
  selectOptional: ['Select (Optional)', 'নির্বাচন করুন (ঐচ্ছিক)', 'Select (Optional)'],
  finalWicketNotice: [
    'Final wicket! Confirming ends the innings as All Out.',
    'শেষ উইকেট! নিশ্চিত করলে ইনিংস অল-আউট হবে।',
    'এটি শেষ Wicket! নিশ্চিত করলে ইনিংস All Out হবে।',
  ],
  nextBatterLabel: ['Select Next Batter', 'পরবর্তী ব্যাটার বাছুন', 'Select Next Batter'],
  selectedLabel: ['Selected', 'নির্বাচিত', 'Selected'],
  chooseLabel: ['Select', 'বাছুন', 'Select'],
  confirmWicket: ['Confirm Wicket', 'উইকেট নিশ্চিত করুন', 'Confirm Wicket'],
  cancel: ['Cancel', 'বাতিল', 'Cancel'],
  save: ['Save', 'সেভ করুন', 'Save'],
  nextBowlerTitle: ['Select Next Bowler', 'পরবর্তী ওভারের বোলার', 'Select Next Bowler'],
  changeBowlerTitle: ['Change Bowler', 'বোলার পরিবর্তন', 'Change Bowler'],
  pickBowlerSub: ['Choose a bowler from', 'বোলার বাছুন:', 'Choose a bowler from'],
  bowledLastOver: ['Bowled last over', 'আগের ওভার করেছেন', 'Bowled last over'],
  opener1Label: ['Opener 1 (Striker)', 'ওপেনার ১ (স্ট্রাইকার)', 'Opener 1 (Striker)'],
  opener2Label: ['Opener 2 (Non-Striker)', 'ওপেনার ২ (নন-স্ট্রাইকার)', 'Opener 2 (Non-Striker)'],
  openingBowlerLabel: ['Opening Bowler', 'উদ্বোধনী বোলার', 'Opening Bowler'],
  differentOpenersError: ['Choose two different openers.', 'দুইজন ভিন্ন ওপেনার বাছুন।', 'দুইজন ভিন্ন Opener বেছে নিন।'],
  startPlay: ['Start Innings', 'ইনিংস শুরু করুন', 'Start Innings'],
  newMatchTitle: ['Start New Match', 'নতুন ম্যাচ শুরু করুন', 'Start New Match'],
  newMatchSub: ['Set overs, batting team & openers', 'ওভার, দল ও ওপেনার নির্ধারণ করুন', 'Overs, Batting First দল ও Openers ঠিক করুন'],
  matchTitleLabel: ['Match Title', 'ম্যাচের শিরোনাম', 'Match Title'],
  oversCountLabel: ['Overs', 'ওভার সংখ্যা', 'Overs'],
  playersPerSideLabel: ['Players Per Side', 'প্রতি দলে খেলোয়াড়', 'Players Per Side'],
  playersUnit: ['Players', 'জন', 'Players'],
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
  rpoSub: ['Green = Runs · Red W = Wicket', 'সবুজ = রান · লাল = উইকেট', 'Green = Runs · Red W = Wicket'],
  overByOverTitle: ['Over-by-Over Log', 'ওভার-বাই-ওভার বিবরণ', 'Over-by-Over Log'],
  inProgressTag: ['(Live)', '(চলমান)', '(Live)'],
  wicketsWord: ['wkts', 'উইকেট', 'wkts'],

  historyTitle: ['Saved Match History', 'সংরক্ষিত ম্যাচ ইতিহাস', 'Saved Match History'],
  historySub: [
    'Matches & scorecards saved under your Gmail account',
    'আপনার অ্যাকাউন্টে সংরক্ষিত সব ম্যাচ ও স্কোরকার্ড',
    'আপনার Gmail অ্যাকাউন্টে সেভ থাকা সব ম্যাচ ও Scorecard',
  ],
  noHistoryTitle: ['No Saved Matches Yet', 'কোনো সংরক্ষিত ম্যাচ নেই', 'No Saved Matches Yet'],
  noHistorySub: [
    'Matches you play or complete are saved here automatically.',
    'আপনি যে ম্যাচগুলো খেলবেন তা এখানে স্বয়ংক্রিয়ভাবে সেভ থাকবে।',
    'খেলা প্রতিটি ম্যাচ এখানে স্থায়ীভাবে সেভ থাকবে।',
  ],
  activeBadge: ['LIVE', 'চলমান', 'LIVE'],
  resumeMatch: ['Open Live', 'লাইভ খুলুন', 'Open Live'],
  openScorecard: ['Scorecard', 'স্কোরকার্ড', 'Scorecard'],
  deleteMatch: ['Delete', 'মুছুন', 'Delete'],
  confirmDeleteMatch: ['Delete this match permanently?', 'ম্যাচটি স্থায়ীভাবে মুছে ফেলবেন?', 'ম্যাচটি স্থায়ীভাবে Delete করবেন?'],
  yesDelete: ['Yes, Delete', 'হ্যাঁ, মুছুন', 'Yes, Delete'],
  no: ['No', 'না', 'No'],

  squadsTitle: ['Teams & Players', 'দল ও খেলোয়াড় তালিকা', 'Teams & Players'],
  squadsSub: [
    'Manage players with photo, age, role & career stats',
    'ছবি, বয়স, ভূমিকা ও ক্যারিয়ার পরিসংখ্যানসহ দল সাজান',
    'Photo, বয়স, Role এবং Career Stats সহ দল পরিচালনা করুন',
  ],
  addPlayer: ['Add Player', 'নতুন খেলোয়াড়', 'Add Player'],
  editTeamName: ['Edit Team', 'দলের নাম এডিট', 'Edit Team'],
  teamFullName: ['Team Full Name', 'দলের পূর্ণ নাম', 'Team Full Name'],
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
  photoUrlPlaceholder: ['Or paste photo URL (optional)', 'অথবা ছবির লিংক দিন (ঐচ্ছিক)', 'Or paste photo URL (optional)'],
  playerNameLabel: ['Player Name', 'খেলোয়াড়ের নাম', 'Player Name'],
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
  wideExtraTitle: ['1 Extra Run on Wide', 'ওয়াইডে ১ অতিরিক্ত রান', '1 Extra Run on Wide'],
  wideExtraDesc: [
    'Adds +1 run to team & bowler on Wide',
    'প্রতিটি ওয়াইডে দল ও বোলারের খাতায় ১ রান যোগ হবে',
    'প্রতিটি Wide বলে দল ও বোলারের স্কোরে +1 Run যোগ হবে',
  ],
  nbExtraTitle: ['1 Extra Run on No Ball', 'নো বলে ১ অতিরিক্ত রান', '1 Extra Run on No Ball'],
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
  exportJson: ['Export JSON Backup', 'ব্যাকআপ ডাউনলোড', 'Export JSON Backup'],
  importJson: ['Import JSON Backup', 'ব্যাকআপ রিস্টোর', 'Import JSON Backup'],
  importSuccess: ['Backup restored successfully.', 'ব্যাকআপ সফলভাবে রিস্টোর হয়েছে।', 'Backup সফলভাবে রিস্টোর হয়েছে।'],
  importError: ['Invalid backup JSON file.', 'সঠিক ব্যাকআপ ফাইল নয়।', 'সঠিক JSON Backup ফাইল নয়।'],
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
  whoCallsToss: ['Which team calls the toss?', 'কোন দল টস কল করবে?', 'Which team calls the toss?'],
  chooseCallLabel: ['Choose Heads or Tails', 'হেড না টেইল?', 'Choose Heads or Tails'],
  headsLabel: ['HEADS', 'হেড', 'HEADS'],
  tailsLabel: ['TAILS', 'টেইল', 'TAILS'],
  flipCoinBtn: ['Flip Coin', 'টস করুন', 'Flip Coin'],
  flippingLabel: ['Flipping...', 'কয়েন ঘুরছে...', 'Flipping...'],
  tossWinnerLabel: ['Toss Winner', 'টস জয়ী', 'Toss Winner'],
  chooseDecisionLabel: ['Choose Bat or Bowl', 'ব্যাট নাকি বল?', 'Choose Bat or Bowl'],
  batChoice: ['BAT', 'ব্যাটিং', 'BAT'],
  bowlChoice: ['BOWL', 'বোলিং', 'BOWL'],
  reflipBtn: ['Re-flip', 'আবার টস', 'Re-flip'],
  skipTossBtn: ['Skip Toss', 'টস বাদ দিন', 'Skip Toss'],
  tossWonBat: ['won the toss & chose to Bat', 'টস জিতে ব্যাটিং নিয়েছে', 'won the toss & chose to Bat'],
  tossWonBowl: ['won the toss & chose to Bowl', 'টস জিতে বোলিং নিয়েছে', 'won the toss & chose to Bowl'],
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
    'Try Redirect Sign-In',
  ],
  stayGuestBtn: [
    'Continue in Guest Mode',
    'গেস্ট মোডে চালিয়ে যান',
    'Continue in Guest Mode',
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
  authProjectLabel: ['Firebase Project', 'ফায়ারবেস প্রজেক্ট', 'Firebase Project'],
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
  endMatchBtn: ['End Match', 'ম্যাচ শেষ করুন', 'End Match'],
  endMatchModalTitle: [
    'End or Abandon Match',
    'ম্যাচ শেষ বা পরিত্যক্ত করুন',
    'End or Abandon Match',
  ],
  endMatchModalSub: [
    'Choose how to stop this match. It will be saved to History and your squads and other matches stay safe.',
    'ম্যাচটি কীভাবে বন্ধ করবেন বেছে নিন। এটি ইতিহাসে সেভ থাকবে এবং আপনার দল ও অন্যান্য ম্যাচ নিরাপদ থাকবে।',
    'Match কীভাবে stop করবেন choose করুন। এটি History-তে save থাকবে এবং Squads ও অন্য Match safe থাকবে।',
  ],
  endAndDeclareResult: [
    'End & declare result',
    'ম্যাচ শেষ ও ফলাফল ঘোষণা',
    'End & declare result',
  ],
  endAndDeclareSub: [
    'Finishes the match now and saves the declared result to History.',
    'এখনই ম্যাচ শেষ করে ঘোষিত ফলাফল ইতিহাসে সেভ করুন।',
    'এখনই Match finish করে result History-তে save করুন।',
  ],
  abandonMatchBtn: [
    'Abandon match (No Result)',
    'ম্যাচ পরিত্যক্ত (কোনো ফলাফল নেই)',
    'Abandon match (No Result)',
  ],
  abandonMatchSub: [
    'Cancels the match and saves it to History as No Result with the current score.',
    'ম্যাচটি বাতিল করে বর্তমান স্কোরসহ কোনো ফলাফল নেই হিসেবে ইতিহাসে সেভ করুন।',
    'Match cancel করে current score-সহ No Result হিসেবে History-তে save করুন।',
  ],
  endMatchNoResultHint: [
    '2nd innings has not started yet, so no winner can be declared.',
    '২য় ইনিংস এখনো শুরু হয়নি, তাই বিজয়ী ঘোষণা করা যাবে না।',
    '2nd Innings শুরু হয়নি, তাই winner declare করা যাবে না।',
  ],
  freeHitTitle: [
    'Free Hit on No Ball',
    'নো বলে ফ্রি হিট',
    'Free Hit on No Ball',
  ],
  freeHitDesc: [
    'Next ball after a No Ball is a Free Hit',
    'নো বলের পরের বলটি ফ্রি হিট হবে (ওয়াইড বা নো বলে বহাল থাকবে)',
    'No Ball-এর পরের বলটি Free Hit হবে (Wide বা NB-তে active থাকবে)',
  ],
  freeHitBadge: ['FREE HIT', 'ফ্রি হিট', 'FREE HIT'],
  endInningsBtn: ['End Innings', 'ইনিংস শেষ করুন', 'End Innings'],
  endInningsModalTitle: [
    'End Current Innings?',
    'বর্তমান ইনিংস শেষ করবেন?',
    'End Current Innings?',
  ],
  endInningsModalSub1: [
    'This innings will end now at the current score, move to the innings break, and set the target to current score + 1. Squads and saved matches stay safe.',
    'বর্তমান স্কোরেই ১ম ইনিংস শেষ হয়ে ইনিংস বিরতিতে যাবে এবং লক্ষ্য হবে বর্তমান স্কোর + ১। আপনার দল ও সেভ করা ম্যাচ নিরাপদ থাকবে।',
    'Current score-এ 1st Innings শেষ হয়ে Innings Break-এ যাবে এবং Target হবে score + 1। Squads ও saved match safe থাকবে।',
  ],
  endInningsModalSub2: [
    'This 2nd innings will end now at the current score, finalize the match result against the target, and save it to History.',
    'বর্তমান স্কোরেই ২য় ইনিংস শেষ হয়ে লক্ষ্য অনুযায়ী ফলাফল ঘোষণা হবে এবং ইতিহাসে সেভ থাকবে।',
    'Current score-এ 2nd Innings শেষ হয়ে Target অনুযায়ী result declare হবে এবং History-তে save থাকবে।',
  ],
  endInningsConfirmBtn: [
    'Confirm End Innings',
    'ইনিংস শেষ নিশ্চিত করুন',
    'Confirm End Innings',
  ],
  selectDismissalPrompt: [
    'Please select a dismissal type to continue.',
    'চালিয়ে যেতে আউটের ধরন বেছে নিন।',
    'Continue করতে Dismissal type select করুন।',
  ],
  historyLiveSection: ['Live', 'লাইভ', 'Live'],
  historyCompletedSection: ['Completed', 'সমাপ্ত', 'Completed'],
  historySearchPlaceholder: [
    'Search by team name...',
    'দলের নাম দিয়ে খুঁজুন...',
    'Search by team name...',
  ],
  filterAllMatches: ['All matches', 'সব ম্যাচ', 'All matches'],
  filterDecided: ['Decided', 'ফলাফল হয়েছে', 'Decided'],
  filterNoResult: ['No Result', 'ফলাফল নেই', 'No Result'],
  noMatchesFoundTitle: [
    'No matches match your search or filter.',
    'আপনার খোঁজা বা ফিল্টারে কোনো ম্যাচ পাওয়া যায়নি।',
    'আপনার search বা filter-এ কোনো match পাওয়া যায়নি।',
  ],
  clearFiltersBtn: ['Clear filters', 'ফিল্টার সরান', 'Clear filters'],
  squadSearchPlaceholder: [
    'Search player by name...',
    'নাম দিয়ে খেলোয়াড় খুঁজুন...',
    'Search player by name...',
  ],
  clearSearchLabel: ['Clear', 'মুছুন', 'Clear'],
  shareLiveBtn: ['Share', 'শেয়ার', 'Share'],
  shareLiveModalTitle: [
    'Share Live Score',
    'লাইভ স্কোর শেয়ার করুন',
    'Share Live Score',
  ],
  shareLiveModalSub: [
    'Friends can follow the match in any browser — no app install needed.',
    'বন্ধুরা কোনো অ্যাপ ইনস্টল ছাড়াই ব্রাউজারে লাইভ স্কোর দেখতে পারবে।',
    'বন্ধুরা কোনো app install ছাড়াই browser-এ live score দেখতে পারবে।',
  ],
  shareOnWhatsApp: [
    'Share on WhatsApp',
    'হোয়াটসঅ্যাপে শেয়ার করুন',
    'Share on WhatsApp',
  ],
  copyLinkBtn: ['Copy Link', 'লিংক কপি করুন', 'Copy Link'],
  linkCopiedLabel: ['Link Copied!', 'লিংক কপি হয়েছে!', 'Link Copied!'],
  shareLiveActiveNote: [
    'Live cloud sync is active — this link updates automatically as you score.',
    'লাইভ ক্লাউড সিঙ্ক চালু আছে — প্রতিটি বলের সাথে এই লিংক নিজে থেকে আপডেট হবে।',
    'Live cloud sync active — আপনি score করলে link নিজে থেকেই update হবে।',
  ],
  shareLiveSignInNote: [
    'Sign in with Gmail to publish a live-updating link. Sharing now sends a snapshot link.',
    'লাইভ আপডেটিং লিংক চালু রাখতে জিমেইল দিয়ে সাইন ইন করুন। এখন শেয়ার করলে স্কোরের সারাংশ যাবে।',
    'Live-updating link চালু করতে Gmail দিয়ে Sign in করুন। এখন share করলে score snapshot যাবে।',
  ],
  sharePublishingLabel: ['Preparing...', 'প্রস্তুত হচ্ছে...', 'Preparing...'],
  viewerReadOnlyBadge: ['READ-ONLY', 'শুধু দেখুন', 'READ-ONLY'],
  viewerUpdatingLabel: [
    'Live updates active',
    'লাইভ আপডেট চালু আছে',
    'Live updates active',
  ],
  viewerLastUpdated: ['Updated', 'আপডেট', 'Updated'],
  viewerLoadingLabel: [
    'Loading live score...',
    'লাইভ স্কোর লোড হচ্ছে...',
    'Loading live score...',
  ],
  viewerNotFoundTitle: [
    'Live Match Not Found',
    'লাইভ ম্যাচটি পাওয়া যায়নি',
    'Live Match Not Found',
  ],
  viewerNotFoundSub: [
    'This shared link may be expired, deleted, or not yet published by the scorer.',
    'এই শেয়ার লিংকটি মেয়াদোত্তীর্ণ, মুছে ফেলা হয়েছে, অথবা এখনো প্রকাশ করা হয়নি।',
    'এই share linkটি delete হয়ে গেছে অথবা scorer এখনো publish করেননি।',
  ],
  viewerErrorLabel: [
    'Unable to load live score right now. Please check your internet connection.',
    'এই মুহূর্তে লাইভ স্কোর লোড করা যাচ্ছে না। ইন্টারনেট সংযোগ পরীক্ষা করুন।',
    'এখন live score load করা যাচ্ছে না। Internet connection check করুন।',
  ],
  viewerOtherTeamMatchHint: [
    'No matches here. Try the other team tab.',
    'এই দলে পাওয়া যায়নি। অন্য দলের ট্যাবে দেখুন।',
    'এই team-এ নেই। অন্য team tab check করুন।',
  ],
  commentaryTitle: ['Commentary', 'ধারাবিবরণী', 'Commentary'],
  commentarySub: [
    'Auto-generated ball-by-ball timeline',
    'প্রতিটি বলের স্বয়ংক্রিয় ধারাবিবরণী',
    'Auto-generated ball-by-ball timeline',
  ],
  commentaryEmpty: [
    'No deliveries bowled yet in this innings.',
    'এই ইনিংসে এখনো কোনো বল করা হয়নি।',
    'এই innings-এ এখনো কোনো ball হয়নি।',
  ],
  commentaryToWord: ['to', '→', 'to'],
  commentaryDotBall: ['Dot ball', 'ডট বল', 'Dot ball'],
  commentarySingle: ['1 run', '১ রান', '1 run'],
  commentaryRuns: ['runs', 'রান', 'runs'],
  commentaryFour: ['FOUR', 'চার', 'FOUR'],
  commentarySix: ['SIX', 'ছয়', 'SIX'],
  commentaryWicket: ['WICKET', 'উইকেট', 'WICKET'],
  commentaryWide: ['Wide', 'ওয়াইড', 'Wide'],
  commentaryNoBall: ['No Ball', 'নো বল', 'No Ball'],
  commentaryBye: ['Bye', 'বাই', 'Bye'],
  commentaryLegBye: ['Leg Bye', 'লেগ বাই', 'Leg Bye'],
  commentaryFreeHitTag: ['FREE HIT', 'ফ্রি হিট', 'FREE HIT'],
  commentaryOutWord: ['Out', 'আউট', 'Out'],
  commentaryNewestFirst: ['Newest', 'সর্বশেষ আগে', 'Newest'],
  commentaryMatchOrder: ['Match order', 'শুরু থেকে', 'Match order'],
  chartsSectionTitle: ['Charts', 'চার্ট ও বিশ্লেষণ', 'Charts'],
  chartsEmptyState: [
    'Charts will appear once overs are bowled.',
    'বল করা হলে চার্ট এখানে দেখা যাবে।',
    'Over শুরু হলে charts এখানে দেখা যাবে।',
  ],
  manhattanTitle: ['Manhattan Chart', 'ম্যানহাটান চার্ট', 'Manhattan Chart'],
  manhattanSub: [
    'Runs per over by innings · W marks wickets',
    'প্রতি ওভারে রান · লাল W হলো উইকেট',
    'Runs per over · W marks wickets',
  ],
  wormTitle: ['Worm Chart', 'ওয়ার্ম চার্ট', 'Worm Chart'],
  wormSub: [
    'Cumulative runs over by over (chase comparison)',
    'ওভার অনুযায়ী মোট রানের তুলনা',
    'Cumulative runs over by over',
  ],
  chartOverAxis: ['Over', 'ওভার', 'Over'],
  chartRunsAxis: ['Runs', 'রান', 'Runs'],
  careerOverviewTitle: [
    'Career Stats (All Saved Matches)',
    'ক্যারিয়ার পরিসংখ্যান (সব সংরক্ষিত ম্যাচ)',
    'Career Stats',
  ],
  inningsBattedLabel: ['Innings Batted', 'ব্যাটিং ইনিংস', 'Innings Batted'],
  totalRunsLabel: ['Total Runs', 'মোট রান', 'Total Runs'],
  ballsFacedLabel: ['Balls Faced', 'মোট বল', 'Balls Faced'],
  foursLabel: ['4s', 'চার', '4s'],
  sixesLabel: ['6s', 'ছয়', '6s'],
  mvpTitle: ['Player of the Match (MVP)', 'ম্যাচ সেরা (MVP)', 'Player of the Match (MVP)'],
  mvpShortLabel: ['MVP', 'ম্যাচ সেরা', 'MVP'],
  mvpPointsLabel: ['pts', 'পয়েন্ট', 'pts'],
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
