import { useEffect, useRef, useState } from 'react';
import { Check, Globe, Loader2, ShieldCheck } from 'lucide-react';
import { BRAND_LOGO_URL } from '../constants/brand';
import { AppLanguage, Translations } from '../i18n/translations';
import { AuthErrorState } from '../utils/authHelpers';
import { AuthErrorNotice } from './AuthErrorNotice';
import { BrandWordmark } from './BrandWordmark';

interface WelcomeScreenProps {
  language: AppLanguage;
  t: Translations;
  authBusy: boolean;
  authError: AuthErrorState | null;
  onChangeLanguage: (lang: AppLanguage) => void;
  onSignIn: () => void;
  onSignInRedirect: () => void;
  onDismissAuthError: () => void;
  onContinueAsGuest: () => void;
}

export function WelcomeScreen({
  language,
  t,
  authBusy,
  authError,
  onChangeLanguage,
  onSignIn,
  onSignInRedirect,
  onDismissAuthError,
  onContinueAsGuest,
}: WelcomeScreenProps) {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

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

  return (
    <div className="min-h-screen bg-[#070b09] text-slate-100 relative overflow-hidden flex flex-col">
      {/* Subtle dark-green ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(16,185,129,0.14),transparent_58%)]"
      />

      {/* Top Bar with Globe Language Selector */}
      <div className="relative z-20 flex items-center justify-end px-4 sm:px-6 pt-4 sm:pt-5">
        <div ref={langMenuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setLangMenuOpen((prev) => !prev)}
            aria-label={t.languageLabel}
            aria-haspopup="menu"
            aria-expanded={langMenuOpen}
            title={language === 'bn' ? 'বাংলা' : 'English'}
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              langMenuOpen
                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                : 'bg-[#101915] hover:bg-[#182620] border-white/15 text-slate-200 hover:text-white'
            }`}
          >
            <Globe className="w-4.5 h-4.5" />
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
                      onChangeLanguage(opt.id);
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
      </div>

      {/* Centered Welcome Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 pb-10 pt-2">
        <div className="w-full max-w-sm rounded-3xl bg-[#0d1612]/95 border border-emerald-500/20 shadow-2xl shadow-black/60 px-6 py-8 sm:px-8 sm:py-10 text-center space-y-6">
          {/* App Logo + MSI Cricket Zone Brand Wordmark */}
          <div className="flex flex-col items-center gap-3.5">
            <div className="p-1.5 rounded-2xl bg-[#111e18] border border-amber-400/35 shadow-lg shadow-emerald-950/50">
              <img
                src={BRAND_LOGO_URL}
                alt="MSI Cricket Zone"
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover block"
              />
            </div>
            <div className="flex flex-col items-center gap-2">
              <BrandWordmark className="h-9 sm:h-11 object-center" />
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-[280px]">
                {t.welcomeSubtitle}
              </p>
            </div>
          </div>

          {/* Auth Error Notice (if sign-in fails) */}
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

          {/* Primary & Secondary Actions */}
          <div className="space-y-3 pt-1">
            <button
              type="button"
              disabled={authBusy}
              onClick={onSignIn}
              className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] disabled:opacity-60 text-slate-950 font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
            >
              {authBusy ? (
                <Loader2 className="w-5 h-5 animate-spin shrink-0" />
              ) : (
                <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-3.5 h-3.5"
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6.01-2.2-7-5.15H1.01v3.14C3.05 21.2 7.24 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5 14.02c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.16H1.01C.37 7.45 0 8.9 0 11.66s.37 4.21 1.01 5.5l3.99-3.14z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.79 0 3.41.62 4.68 1.83l3.5-3.5C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.8 1.01 6.84l3.99 3.14c.99-2.95 3.75-5.23 7-5.23z"
                    />
                  </svg>
                </span>
              )}
              <span>{authBusy ? t.signingIn : t.signInGoogle}</span>
            </button>

            <button
              type="button"
              onClick={onContinueAsGuest}
              className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-300 hover:text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              {t.continueAsGuest}
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-emerald-300/85 leading-snug">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{t.welcomeOfflineNote}</span>
          </div>
        </div>
      </main>
    </div>
  );
}
