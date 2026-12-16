import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Loader2,
  MessageCircle,
  RefreshCw,
  Share2,
  WifiOff,
  X,
} from 'lucide-react';
import { Translations } from '../i18n/translations';

export type LiveShareModalState = 'live' | 'signed_out' | 'offline' | 'error';

interface ShareLiveModalProps {
  shareUrl: string;
  shareMessage: string;
  syncState: LiveShareModalState;
  errorMessage?: string | null;
  retrying?: boolean;
  t: Translations;
  onRetry?: () => void;
  onClose: () => void;
}

export function ShareLiveModal({
  shareUrl,
  shareMessage,
  syncState,
  errorMessage,
  retrying = false,
  t,
  onRetry,
  onClose,
}: ShareLiveModalProps) {
  const [copied, setCopied] = useState(false);

  const isLive = syncState === 'live';
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = shareUrl;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } catch {
        // ignore
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.shareLiveModalTitle}
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#0e1613] border border-white/15 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Share2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <h3 className="text-base font-bold text-white truncate">
              {t.shareLiveModalTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {t.shareLiveModalSub}
          </p>

          <div className="rounded-xl bg-[#131d19] border border-white/10 p-3 text-xs text-slate-200 whitespace-pre-line font-mono-num leading-relaxed break-words">
            {shareMessage}
          </div>

          {syncState === 'live' && (
            <div className="rounded-xl px-3 py-2.5 text-xs leading-relaxed border bg-emerald-500/10 border-emerald-500/35 text-emerald-200 flex items-start gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse mt-1 shrink-0" />
              <span>{t.shareLiveActiveNote}</span>
            </div>
          )}

          {syncState === 'signed_out' && (
            <div className="rounded-xl px-3 py-2.5 text-xs leading-relaxed border bg-amber-500/10 border-amber-500/35 text-amber-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{t.shareLiveSignInNote}</span>
            </div>
          )}

          {syncState === 'offline' && (
            <div className="rounded-xl px-3 py-2.5 text-xs leading-relaxed border bg-amber-500/10 border-amber-500/35 text-amber-200 flex items-start gap-2">
              <WifiOff className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{t.shareLiveOfflineNote}</span>
            </div>
          )}

          {syncState === 'error' && (
            <div
              role="alert"
              className="rounded-xl px-3 py-2.5 text-xs leading-relaxed border bg-rose-500/12 border-rose-500/40 text-rose-200 space-y-1"
            >
              <div className="flex items-center gap-2 font-bold text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{t.shareLiveFailedTitle}</span>
              </div>
              {errorMessage && (
                <p className="text-rose-100/95 break-words">{errorMessage}</p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            {(syncState === 'error' || syncState === 'offline') && onRetry && (
              <button
                type="button"
                disabled={retrying}
                onClick={onRetry}
                className="w-full min-h-[46px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {retrying ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                <span>{retrying ? t.sharePublishingLabel : t.shareLiveRetryBtn}</span>
              </button>
            )}

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full min-h-[46px] px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors ${
                isLive
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                  : 'bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100'
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {isLive ? t.shareOnWhatsApp : t.shareSnapshotOnWhatsApp}
              </span>
            </a>

            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full min-h-[44px] px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-100 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4 text-slate-300" />
              )}
              <span>{copied ? t.linkCopiedLabel : t.copyLinkBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
