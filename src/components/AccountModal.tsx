import { User } from 'firebase/auth';
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Globe,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Users,
  X,
} from 'lucide-react';
import { BRAND_LOGO_URL } from '../constants/brand';
import { AppLanguage, Translations } from '../i18n/translations';
import { SyncStatus } from '../services/cloudSyncService';
import { AuthErrorState } from '../utils/authHelpers';
import { AuthErrorNotice } from './AuthErrorNotice';
import { PWAInstallButton } from './PWAInstallButton';

interface AccountModalProps {
  user: User | null;
  authBusy: boolean;
  authError: AuthErrorState | null;
  syncStatus: SyncStatus;
  language: AppLanguage;
  t: Translations;
  onClose: () => void;
  onSignIn: () => void;
  onSignInRedirect: () => void;
  onDismissAuthError: () => void;
  onSignOut: () => void;
  onManualSync: () => void;
  onChangeLanguage: (lang: AppLanguage) => void;
  onOpenNewMatch: () => void;
}

export function AccountModal({
  user,
  authBusy,
  authError,
  syncStatus,
  language,
  t,
  onClose,
  onSignIn,
  onSignInRedirect,
  onDismissAuthError,
  onSignOut,
  onManualSync,
  onChangeLanguage,
  onOpenNewMatch,
}: AccountModalProps) {
  const syncLabel =
    syncStatus === 'saved_gmail'
      ? t.syncSavedGmail
      : syncStatus === 'offline_synced'
      ? t.syncOfflineSynced
      : syncStatus === 'syncing'
      ? t.syncSyncing
      : t.syncLocalOnly;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.accountTitle}
    >
      <div className="w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#0e1613] border border-white/15 shadow-2xl">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between sticky top-0 bg-[#0e1613] z-10">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={BRAND_LOGO_URL}
              alt="MSI Cricket Zone"
              className="w-8 h-8 rounded-lg object-cover border border-amber-400/40 shrink-0"
            />
            <h3 className="text-base font-bold text-white truncate">
              {t.accountTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 cursor-pointer"
            aria-label={t.cancel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* User Identity Card */}
          <div className="rounded-xl bg-[#131e1a] border border-white/10 p-4 space-y-3">
            <div className="flex items-center gap-3">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName ?? 'User'}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl border border-emerald-500/40 object-cover shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <Cloud className="w-6 h-6 text-emerald-400" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-white truncate">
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

            {!user && (
              <div className="space-y-1">
                <p className="text-xs text-slate-300 leading-relaxed bn-text">
                  {t.guestHint}
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed bn-text">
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
                compact
              />
            )}

            <div className="space-y-2 pt-1">
              {user ? (
                <>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onManualSync}
                      disabled={syncStatus === 'syncing'}
                      className="flex-1 min-h-[42px] px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-xs font-semibold text-emerald-300 flex items-center justify-center gap-1.5 cursor-pointer"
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
                      onClick={onSignOut}
                      className="flex-1 min-h-[42px] px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5 text-amber-400" />
                      <span>{t.signOut}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onSignIn}
                    className="w-full min-h-[40px] px-3 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-50 border border-white/10 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{authBusy ? t.signingIn : t.switchAccount}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onSignIn}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{authBusy ? t.signingIn : t.signInGoogle}</span>
                </button>
              )}
            </div>
          </div>

          {/* Language Switcher */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>{t.languageLabel}</span>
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
                    className={`min-h-[42px] rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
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

          {/* Quick New Match */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenNewMatch();
            }}
            className="w-full min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>{t.newMatch}</span>
          </button>

          <PWAInstallButton t={t} />

          <div className="text-center text-[11px] text-slate-500">
            {t.createdByLabel} <span className="text-slate-300">{t.creatorName}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
