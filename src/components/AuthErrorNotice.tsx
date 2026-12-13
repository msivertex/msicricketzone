import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import { AuthErrorState, isInIframe } from '../utils/authHelpers';

interface AuthErrorNoticeProps {
  error: AuthErrorState;
  authBusy: boolean;
  t: Translations;
  onRetryRedirect?: () => void;
  onDismiss?: () => void;
  compact?: boolean;
}

export function AuthErrorNotice({
  error,
  authBusy,
  t,
  onRetryRedirect,
  onDismiss,
  compact = false,
}: AuthErrorNoticeProps) {
  const [copied, setCopied] = useState(false);

  const isUnauthorizedDomain = error.code === 'auth/unauthorized-domain';
  const isPopupBlocked =
    error.code === 'auth/popup-blocked' ||
    error.code === 'auth/operation-not-supported-in-this-environment' ||
    error.rawMessage.includes('popup-blocked');
  const isPopupClosed =
    error.code === 'auth/popup-closed-by-user' ||
    error.code === 'auth/cancelled-popup-request' ||
    error.rawMessage.includes('popup-closed');
  const isNetworkError = error.code === 'auth/network-request-failed';
  const inFrame = isInIframe();

  const title = isUnauthorizedDomain
    ? t.authUnauthorizedTitle
    : isPopupBlocked
    ? t.authPopupBlockedTitle
    : isPopupClosed
    ? t.authPopupClosedTitle
    : t.authGenericErrorTitle;

  const body = isUnauthorizedDomain
    ? t.authUnauthorizedBody
    : isPopupBlocked
    ? t.authPopupBlockedBody
    : isPopupClosed
    ? t.authPopupClosedBody
    : isNetworkError
    ? t.authNetworkErrorBody
    : error.rawMessage;

  const handleCopyDomain = async () => {
    try {
      await navigator.clipboard.writeText(error.domain);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      try {
        const input = document.createElement('input');
        input.value = error.domain;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } catch {
        // ignore if blocked completely
      }
    }
  };

  return (
    <div
      role="alert"
      className={`rounded-xl border ${
        isUnauthorizedDomain
          ? 'bg-amber-500/10 border-amber-400/40'
          : isPopupClosed
          ? 'bg-slate-500/10 border-white/15'
          : 'bg-rose-500/10 border-rose-400/35'
      } ${compact ? 'p-3' : 'p-3.5'} space-y-2.5 text-left`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          <AlertTriangle
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              isUnauthorizedDomain
                ? 'text-amber-400'
                : isPopupClosed
                ? 'text-slate-300'
                : 'text-rose-400'
            }`}
          />
          <div className="min-w-0 space-y-1">
            <div className="text-xs font-bold text-white leading-snug">
              {title}
            </div>
            <p className="text-[11.5px] leading-relaxed text-slate-200 bn-text">
              {body}
            </p>
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label={t.authErrorDismiss}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {isUnauthorizedDomain && (
        <div className="rounded-lg bg-[#08100d] border border-amber-400/25 p-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider font-semibold text-amber-300/90">
                {t.authDomainLabel}
              </div>
              <code className="block text-xs font-mono font-semibold text-amber-200 break-all mt-0.5">
                {error.domain}
              </code>
            </div>
            <button
              type="button"
              onClick={handleCopyDomain}
              className="min-h-[34px] px-2.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-[11px] font-bold text-amber-200 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span className="text-emerald-200">{t.domainCopiedLabel}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.copyDomainBtn}</span>
                </>
              )}
            </button>
          </div>
          <div className="text-[10.5px] text-slate-400">
            {t.authProjectLabel}:{' '}
            <code className="text-slate-200 font-mono">{error.projectId}</code>
          </div>
        </div>
      )}

      {(isPopupBlocked || (inFrame && !isUnauthorizedDomain)) && (
        <div className="flex flex-wrap items-center gap-2">
          {isPopupBlocked && onRetryRedirect && (
            <button
              type="button"
              disabled={authBusy}
              onClick={onRetryRedirect}
              className="min-h-[36px] px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-[11.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{t.tryRedirectSignIn}</span>
            </button>
          )}
          {inFrame && (
            <p className="text-[11px] text-amber-200/90 leading-snug bn-text">
              {t.authIframeHint}
            </p>
          )}
        </div>
      )}

      <div className="flex items-start gap-1.5 pt-0.5 text-[11px] text-emerald-300/95 leading-snug bn-text">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
        <span>{t.authSafeOfflineNote}</span>
      </div>
    </div>
  );
}
