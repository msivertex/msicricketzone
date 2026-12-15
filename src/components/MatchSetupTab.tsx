import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  CloudOff,
  Download,
  LogIn,
  LogOut,
  Play,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { BRAND_LOGO_URL } from '../constants/brand';
import {
  AppLanguage,
  formatLocalizedNumber,
  formatSquadShortfallWarning,
  Translations,
} from '../i18n/translations';
import { SyncStatus } from '../services/cloudSyncService';
import { MatchRules, MatchState } from '../types/cricket';
import { AuthErrorState } from '../utils/authHelpers';
import { getSquadShortfall, MATCH_OVER_PRESETS } from '../utils/cricketEngine';
import { AuthErrorNotice } from './AuthErrorNotice';
import { BrandWordmark } from './BrandWordmark';
import { PWAInstallButton } from './PWAInstallButton';

interface MatchSetupTabProps {
  match: MatchState;
  language: AppLanguage;
  user: User | null;
  authBusy: boolean;
  authError: AuthErrorState | null;
  syncStatus: SyncStatus;
  t: Translations;
  onSignIn: () => void;
  onSignInRedirect: () => void;
  onDismissAuthError: () => void;
  onManualSync: () => void;
  onSignOut: () => void;
  onUpdateRules: (rules: MatchRules) => void;
  onUpdateTournamentName: (name: string) => void;
  onOpenNewMatch: () => void;
  onResetDemo: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => Promise<boolean>;
}

export function MatchSetupTab({
  match,
  language,
  user,
  authBusy,
  authError,
  syncStatus,
  t,
  onSignIn,
  onSignInRedirect,
  onDismissAuthError,
  onManualSync,
  onSignOut,
  onUpdateRules,
  onUpdateTournamentName,
  onOpenNewMatch,
  onResetDemo,
  onExportBackup,
  onImportBackup,
}: MatchSetupTabProps) {
  const { rules } = match;
  const [customOpen, setCustomOpen] = useState<boolean>(false);
  const [customOversInput, setCustomOversInput] = useState<string>(
    String(rules.oversLimit)
  );
  const [customOversError, setCustomOversError] = useState<boolean>(false);
  const [confirmDemoReset, setConfirmDemoReset] = useState(false);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    if (!aboutOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAboutOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [aboutOpen]);

  const presets = MATCH_OVER_PRESETS;
  const isCustomActive = !presets.some((ov) => ov === rules.oversLimit);

  const handleSelectPreset = (overs: number) => {
    setCustomOversInput(String(overs));
    setCustomOversError(false);
    setCustomOpen(false);
    onUpdateRules({ ...rules, oversLimit: overs });
  };

  const handleApplyCustomOvers = () => {
    const parsed = Number(customOversInput.trim());
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 50 || !Number.isInteger(parsed)) {
      setCustomOversError(true);
      return;
    }
    setCustomOversError(false);
    setCustomOpen(false);
    onUpdateRules({ ...rules, oversLimit: parsed });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = await onImportBackup(file);
    setImportFeedback(ok ? t.importSuccess : t.importError);
    e.target.value = '';
  };

  const syncLabel =
    syncStatus === 'saved_gmail'
      ? t.syncSavedGmail
      : syncStatus === 'offline_synced'
      ? t.syncOfflineSynced
      : syncStatus === 'syncing'
      ? t.syncSyncing
      : t.syncLocalOnly;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-white">
          {t.setupTitle}
        </h2>
        <p className="text-xs sm:text-sm text-slate-400">{t.setupSub}</p>
      </div>

      {/* Account & Cloud Persistence Card */}
      <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName ?? 'User'}
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-xl border border-emerald-500/40 object-cover shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <Cloud className="w-5 h-5 text-emerald-400" />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-xs text-slate-400">{t.accountTitle}</div>
              <div className="text-sm sm:text-base font-bold text-white truncate">
                {user ? user.displayName || user.email : t.guestMode}
              </div>
              <div className="text-xs text-slate-400 truncate">
                {user ? user.email : t.syncLocalOnly}
              </div>
              <div className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
                {syncStatus === 'offline_synced' || syncStatus === 'local_only' ? (
                  <CloudOff className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                )}
                <span>{syncLabel}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={onManualSync}
                  disabled={syncStatus === 'syncing'}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-xs font-semibold text-emerald-300 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      syncStatus === 'syncing' ? 'animate-spin' : ''
                    }`}
                  />
                  <span>{t.syncNow}</span>
                </button>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onSignIn}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-50 border border-white/15 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Users className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{authBusy ? t.signingIn : t.switchAccount}</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-4 h-4 text-amber-400" />
                  <span>{t.signOut}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignIn}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-xs font-bold text-slate-950 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                <span>{authBusy ? t.signingIn : t.signInGoogle}</span>
              </button>
            )}
          </div>
        </div>
        {!user && (
          <div className="space-y-1">
            <p className="text-xs text-slate-300 bn-text">{t.guestHint}</p>
            <p className="text-[11px] text-slate-400 bn-text">
              {t.authSelectAccountHint}
            </p>
          </div>
        )}
        {authError && (
          <AuthErrorNotice
            error={authError}
            authBusy={authBusy}
            t={t}
            onRetryRedirect={onSignInRedirect}
            onDismiss={onDismissAuthError}
          />
        )}
      </div>

      {/* Tournament Name, Overs & Squad Size */}
      <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-4 sm:p-5 space-y-5">
        <div>
          <label
            htmlFor="setup-tournament-name"
            className="block text-sm font-bold text-white mb-2 bn-text"
          >
            {t.tournamentNameLabel}
          </label>
          <input
            id="setup-tournament-name"
            type="text"
            maxLength={100}
            value={match.tournamentName ?? ''}
            onChange={(e) => onUpdateTournamentName(e.target.value)}
            placeholder={t.tournamentNamePlaceholder}
            className="w-full min-h-[44px] rounded-xl bg-[#15201c] border border-white/15 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
          />
          <p className="text-[11px] text-slate-400 mt-1.5 bn-text">
            {t.tournamentNameHint}
          </p>
        </div>

        <div className="pt-4 border-t border-white/10">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <label className="text-sm font-bold text-white">
              {t.oversPerInningsLabel}
            </label>
            <span className="text-sm font-bold text-emerald-400 bn-text">
              {t.currentLabel}: {formatLocalizedNumber(rules.oversLimit, language)}{' '}
              {t.oversUnit}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
            {presets.map((ov) => {
              const active = rules.oversLimit === ov && !customOpen;
              return (
                <button
                  key={ov}
                  type="button"
                  onClick={() => handleSelectPreset(ov)}
                  className={`min-h-[48px] px-1.5 rounded-xl border text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer bn-text ${
                    active
                      ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                      : 'bg-[#15201c] hover:bg-[#1c2b25] text-slate-200 border-white/10'
                  }`}
                >
                  {formatLocalizedNumber(ov, language)} {t.oversUnit}
                </button>
              );
            })}

            <button
              type="button"
              aria-expanded={customOpen}
              onClick={() => {
                setCustomOversInput(String(rules.oversLimit));
                setCustomOversError(false);
                setCustomOpen((prev) => !prev);
              }}
              className={`min-h-[48px] px-1.5 rounded-xl border text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer bn-text flex items-center justify-center gap-1 ${
                customOpen || isCustomActive
                  ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                  : 'bg-[#15201c] hover:bg-[#1c2b25] text-emerald-300 border-emerald-500/35'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {isCustomActive && !customOpen
                  ? `${formatLocalizedNumber(rules.oversLimit, language)} ${t.oversUnit}`
                  : t.customOversLabel}
              </span>
            </button>
          </div>

          {customOpen && (
            <div className="mt-2.5 p-3 rounded-xl bg-[#121c18] border border-emerald-500/35 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="setup-custom-overs-input"
                  className="text-xs font-semibold text-emerald-300 bn-text"
                >
                  {t.customOversInputLabel}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setCustomOpen(false);
                    setCustomOversError(false);
                  }}
                  aria-label={t.closeLabel}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="setup-custom-overs-input"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={50}
                  step={1}
                  autoFocus
                  value={customOversInput}
                  onChange={(e) => {
                    setCustomOversInput(e.target.value);
                    if (customOversError) setCustomOversError(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleApplyCustomOvers();
                    }
                  }}
                  className="flex-1 min-w-0 min-h-[42px] rounded-xl bg-[#0c1411] border border-white/15 px-3 font-mono-num text-sm font-bold text-white focus:outline-none focus:border-emerald-400"
                />
                <button
                  type="button"
                  onClick={handleApplyCustomOvers}
                  className="min-h-[42px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer bn-text"
                >
                  {t.applyLabel}
                </button>
              </div>
              {customOversError && (
                <p className="text-[11px] text-rose-400 font-medium bn-text">
                  {t.invalidOversWarn}
                </p>
              )}
            </div>
          )}

          <p className="text-[11px] text-slate-400 mt-2 bn-text">{t.oversHint}</p>
        </div>

        <div className="pt-4 border-t border-white/10">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <label className="text-sm font-bold text-white bn-text">
              {t.playersPerSideLabel}
            </label>
            <span className="text-xs sm:text-sm font-bold text-amber-400 bn-text">
              {formatLocalizedNumber(rules.playersPerSide, language)} {t.playersUnit}{' '}
              ({formatLocalizedNumber(rules.playersPerSide - 1, language)}{' '}
              {t.maxWicketsSuffix})
            </span>
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {[6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((num) => {
              const active = rules.playersPerSide === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => onUpdateRules({ ...rules, playersPerSide: num })}
                  className={`min-h-[44px] rounded-xl border text-sm font-bold transition-colors cursor-pointer bn-text ${
                    active
                      ? 'bg-amber-500 text-slate-950 border-amber-300'
                      : 'bg-[#15201c] hover:bg-[#1c2b25] text-slate-200 border-white/10'
                  }`}
                >
                  {formatLocalizedNumber(num, language)}
                </button>
              );
            })}
          </div>
          {(() => {
            const shortTeams = match.teams.filter(
              (tm) => getSquadShortfall(tm, rules.playersPerSide) > 0
            );
            if (shortTeams.length === 0) return null;
            return (
              <div
                role="alert"
                className="mt-3 rounded-xl bg-amber-500/12 border border-amber-400/40 px-3.5 py-2.5 space-y-1"
              >
                {shortTeams.map((tm) => (
                  <div
                    key={tm.id}
                    className="flex items-start gap-2 text-xs font-medium text-amber-200 leading-snug"
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      {formatSquadShortfallWarning(
                        tm.name,
                        tm.players.length,
                        rules.playersPerSide,
                        language
                      )}
                    </span>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>

        <div className="pt-4 border-t border-white/10">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <label className="text-sm font-bold text-white bn-text">
              {t.maxOversPerBowlerLabel}
            </label>
            <span className="text-xs sm:text-sm font-bold text-emerald-400 bn-text">
              {typeof rules.maxOversPerBowler === 'number' &&
              rules.maxOversPerBowler > 0
                ? `${formatLocalizedNumber(rules.maxOversPerBowler, language)} ${t.oversUnit}`
                : t.noLimitLabel}
            </span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateRules({ ...rules, maxOversPerBowler: null })
              }
              className={`min-h-[44px] px-2 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer bn-text whitespace-nowrap ${
                !rules.maxOversPerBowler
                  ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                  : 'bg-[#15201c] hover:bg-[#1c2b25] text-slate-200 border-white/10'
              }`}
            >
              {t.noLimitLabel}
            </button>
            {[1, 2, 3, 4, 5].map((num) => {
              const active = rules.maxOversPerBowler === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() =>
                    onUpdateRules({ ...rules, maxOversPerBowler: num })
                  }
                  className={`min-h-[44px] px-2 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer bn-text whitespace-nowrap ${
                    active
                      ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                      : 'bg-[#15201c] hover:bg-[#1c2b25] text-slate-200 border-white/10'
                  }`}
                >
                  {formatLocalizedNumber(num, language)} {t.oversUnit}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400 mt-2 bn-text">
            {t.maxOversPerBowlerHint}
          </p>
        </div>
      </div>

      {/* Scoring Rules Toggles */}
      <div className="rounded-2xl bg-[#0e1613] border border-white/10 divide-y divide-white/10">
        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-white">
              {t.wideExtraTitle}
            </div>
            <div className="text-xs text-slate-400">{t.wideExtraDesc}</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={rules.wideExtraRun}
            onClick={() =>
              onUpdateRules({ ...rules, wideExtraRun: !rules.wideExtraRun })
            }
            className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 cursor-pointer ${
              rules.wideExtraRun ? 'bg-emerald-500' : 'bg-slate-700'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                rules.wideExtraRun ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-white">
              {t.nbExtraTitle}
            </div>
            <div className="text-xs text-slate-400">{t.nbExtraDesc}</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={rules.noBallExtraRun}
            onClick={() =>
              onUpdateRules({ ...rules, noBallExtraRun: !rules.noBallExtraRun })
            }
            className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 cursor-pointer ${
              rules.noBallExtraRun ? 'bg-emerald-500' : 'bg-slate-700'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                rules.noBallExtraRun ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-white">
              {t.autoSwapTitle}
            </div>
            <div className="text-xs text-slate-400">{t.autoSwapDesc}</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={rules.autoRotateStrike}
            onClick={() =>
              onUpdateRules({
                ...rules,
                autoRotateStrike: !rules.autoRotateStrike,
              })
            }
            className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 cursor-pointer ${
              rules.autoRotateStrike ? 'bg-emerald-500' : 'bg-slate-700'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                rules.autoRotateStrike ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-white">
              {t.freeHitTitle}
            </div>
            <div className="text-xs text-slate-400">{t.freeHitDesc}</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={Boolean(rules.freeHitOnNoBall)}
            onClick={() =>
              onUpdateRules({
                ...rules,
                freeHitOnNoBall: !rules.freeHitOnNoBall,
              })
            }
            className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 cursor-pointer ${
              rules.freeHitOnNoBall ? 'bg-emerald-500' : 'bg-slate-700'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                rules.freeHitOnNoBall ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Match Lifecycle & JSON Backup */}
      <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-4 sm:p-5 space-y-4">
        <h3 className="text-sm font-bold text-white">{t.backupSectionTitle}</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onOpenNewMatch}
            className="min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{t.newMatch}</span>
          </button>

          {!confirmDemoReset ? (
            <button
              type="button"
              onClick={() => setConfirmDemoReset(true)}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#15201c] hover:bg-[#1c2b25] border border-white/15 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-amber-400" />
              <span>{t.resetDemo}</span>
            </button>
          ) : (
            <div className="rounded-xl bg-amber-500/15 border border-amber-500/40 px-3 py-2 flex items-center justify-between gap-2">
              <span className="text-xs text-amber-200 font-medium">
                {t.resetDemoConfirm}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmDemoReset(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 text-xs text-slate-200 cursor-pointer"
                >
                  {t.no}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetDemo();
                    setConfirmDemoReset(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  {t.yesReset}
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onExportBackup}
            className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#15201c] hover:bg-[#1c2b25] border border-white/15 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>{t.exportJson}</span>
          </button>

          <label className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#15201c] hover:bg-[#1c2b25] border border-white/15 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer">
            <Upload className="w-4 h-4 text-amber-400" />
            <span>{t.importJson}</span>
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="sr-only"
            />
          </label>
        </div>

        {importFeedback && (
          <p className="text-xs font-medium text-emerald-300">{importFeedback}</p>
        )}
      </div>

      {/* About & Creator Credit + PWA Install */}
      <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-4 sm:p-5 space-y-4">
        <button
          type="button"
          onClick={() => setAboutOpen(true)}
          aria-label={language === 'bn' ? 'MSI Cricket Zone সম্পর্কে' : 'About MSI Cricket Zone'}
          className="w-full text-left flex items-center justify-between gap-3 rounded-xl cursor-pointer active:scale-[0.99] transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
        >
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={BRAND_LOGO_URL}
              alt="MSI Cricket Zone"
              className="w-12 h-12 rounded-xl object-cover border border-amber-400/40 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center min-w-0">
                <BrandWordmark className="h-[38px]" />
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {t.createdByLabel}{' '}
                <span className="text-emerald-300 font-semibold">
                  {t.creatorName}
                </span>
              </div>
            </div>
          </div>
        </button>
        <PWAInstallButton t={t} />
      </div>

      {/* About Popup Dialog */}
      {aboutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-msi-title"
          onClick={() => setAboutOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[88vh] flex flex-col rounded-2xl bg-[#0e1613] border border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0 bg-[#0e1613]">
              <h3
                id="about-msi-title"
                className="text-base sm:text-lg font-bold text-white truncate"
              >
                {language === 'bn'
                  ? 'MSI Cricket Zone সম্পর্কে'
                  : 'About MSI Cricket Zone'}
              </h3>
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                aria-label={t.closeLabel}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
              {/* Identity Block */}
              <div className="flex flex-col items-center text-center gap-2.5 pb-4 border-b border-white/10">
                <img
                  src={BRAND_LOGO_URL}
                  alt="MSI Cricket Zone"
                  className="w-16 h-16 rounded-2xl object-cover border border-amber-400/40 shadow-lg"
                />
                <BrandWordmark className="h-[38px] object-center" />
                <div className="space-y-0.5 pt-1">
                  <div className="text-sm font-semibold text-emerald-300">
                    Created by MD Shariful Islam
                  </div>
                  <div className="text-xs font-medium text-amber-300/90">
                    {language === 'bn'
                      ? 'প্রতিষ্ঠাতা, MSI Vertex'
                      : 'Founder, MSI Vertex'}
                  </div>
                </div>
              </div>

              {/* Story Paragraphs */}
              {language === 'bn' ? (
                <div className="space-y-4 text-sm text-slate-200 leading-[1.75]">
                  <p>
                    MSI Cricket Zone জন্ম নিয়েছে একটা সহজ স্বপ্ন থেকে — পাড়া-মহল্লা,
                    স্কুল আর কলেজের প্রতিটা ক্রিকেট ম্যাচও বড় স্টেডিয়ামের মতোই সম্মান,
                    উত্তেজনা আর প্রফেশনাল স্কোরিং পাওয়ার যোগ্য।
                  </p>
                  <p>
                    এই অ্যাপের পেছনে আছে MD Shariful Islam-এর গল্প, MSI Vertex-এর
                    প্রতিষ্ঠাতা। সীমিত সামর্থ্য কিন্তু অসীম জেদ নিয়ে তিনি অসংখ্য ঘণ্টা
                    ভেবেছেন, পরিকল্পনা করেছেন আর বানিয়েছেন — বিশ্রাম আর আরাম ত্যাগ করে,
                    ধাপে ধাপে শিখে, কঠিন সময়েও হাল না ছেড়ে। এই অ্যাপের প্রতিটা স্ক্রিন,
                    প্রতিটা বাটন আর প্রতিটা নিয়মে মিশে আছে তাঁর পরিশ্রম, ধৈর্য আর অধ্যবসায়।
                  </p>
                  <p>
                    MSI Vertex তাঁর নিজের প্রতিষ্ঠান, একটা বিশ্বাসের উপর দাঁড়িয়ে: প্রযুক্তি
                    সাধারণ মানুষ আর তাদের আবেগের সেবায় লাগা উচিত। MSI Cricket Zone সেই
                    যাত্রার প্রথম ধাপ — তৃণমূল ক্রিকেটের প্রতি ভালোবাসা থেকে, ছোট মাঠে বড়
                    স্বপ্ন দেখা প্রতিটা খেলোয়াড়ের জন্য।
                  </p>
                  <div className="pt-2 border-t border-white/10 space-y-1">
                    <p className="text-slate-100 font-medium">
                      এই যাত্রায় পাশে থাকার জন্য ধন্যবাদ।
                    </p>
                    <p className="text-emerald-300 font-semibold">
                      — MD Shariful Islam, প্রতিষ্ঠাতা, MSI Vertex
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 text-sm text-slate-200 leading-relaxed">
                  <p>
                    MSI Cricket Zone was born from a simple dream — that every
                    para-moholla, school and college cricket match deserves the same
                    respect, excitement and professional scoring as the big stadiums.
                  </p>
                  <p>
                    Behind this app is the story of MD Shariful Islam, founder of MSI
                    Vertex. With limited resources but unlimited determination, he spent
                    countless hours thinking, planning and building — sacrificing rest and
                    comfort, learning step by step, and never giving up when things got
                    difficult. Every screen, every button and every rule in this app
                    carries his hard work, patience and perseverance.
                  </p>
                  <p>
                    MSI Vertex is his own venture, built on one belief: technology should
                    serve ordinary people and their passion. MSI Cricket Zone is the first
                    step of that journey — made with love for grassroots cricket and for
                    every player who dreams big on a small field.
                  </p>
                  <div className="pt-2 border-t border-white/10 space-y-1">
                    <p className="text-slate-100 font-medium">
                      Thank you for being part of this journey.
                    </p>
                    <p className="text-emerald-300 font-semibold">
                      — MD Shariful Islam, Founder, MSI Vertex
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
