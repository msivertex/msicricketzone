import { useState } from 'react';
import { Check, Copy, MessageCircle, Share2, X } from 'lucide-react';
import { Translations } from '../i18n/translations';

interface ShareLiveModalProps {
  shareUrl: string;
  shareMessage: string;
  isLiveSynced: boolean;
  t: Translations;
  onClose: () => void;
}

export function ShareLiveModal({
  shareUrl,
  shareMessage,
  isLiveSynced,
  t,
  onClose,
}: ShareLiveModalProps) {
  const [copied, setCopied] = useState(false);

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy via temporary textarea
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

          <div
            className={`rounded-xl px-3 py-2 text-xs leading-relaxed border ${
              isLiveSynced
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
            }`}
          >
            {isLiveSynced ? t.shareLiveActiveNote : t.shareLiveSignInNote}
          </div>

          <div className="flex flex-col gap-2.5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[46px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.shareOnWhatsApp}</span>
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
