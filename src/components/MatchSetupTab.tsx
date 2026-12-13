import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Download,
  Globe,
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
  Translations,
} from '../i18n/translations';
import { SyncStatus } from '../services/cloudSyncService';
import { MatchRules, MatchState } from '../types/cricket';
import { AuthErrorState } from '../utils/authHelpers';
import { MATCH_OVER_PRESETS } from '../utils/cricketEngine';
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
  onChangeLanguage: (lang: AppLanguage) => void;
  onSignIn: () => void;
  onSignInRedirect: () => void;
  onDismissAuthError: () => void;
  onManualSync: () => void;
  onSignOut: () => void;
  onUpdateRules: (rules: MatchRules) => void;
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
  onChangeLanguage,
  onSignIn,
  onSignInRedirect,
  onDismissAuthError,
  onManualSync,
  onSignOut,
  onUpdateRules,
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

      {/* 3-Language Switcher Card */}
      <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-emerald-400" />
          <span className="text-sm font-bold text-white">{t.languageLabel}</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'mixed', label: t.langMixed },
              { id: 'bn', label: t.langBn },
              { id: 'en', label: t.langEn },
            ] as const
          ).map((item) => {
            const active = language === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeLanguage(item.id)}
                className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-500 text-slate-950 border-emerald-300 font-bold'
                    : 'bg-[#15201c] hover:bg-[#1c2b25] text-slate-200 border-white/10'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Overs & Squad Size */}
      <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-4 sm:p-5 space-y-5">
        <div>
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
        <div className="flex items-center justify-between gap-3">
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
        </div>
        <PWAInstallButton t={t} />
      </div>
    </div>
  );
}
