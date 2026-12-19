import { jsPDF } from 'jspdf';
import {
  BRAND_LOGO_URL,
  BRAND_WORDMARK_URL,
  DEFAULT_PLAYER_AVATAR_URL,
} from '../constants/brand';
import {
  AppLanguage,
  formatLocalizedNumber,
  getMatchesWord,
  Translations,
} from '../i18n/translations';
import {
  InningsState,
  MatchState,
  OverSummary,
  Player,
  Team,
} from '../types/cricket';
import {
  calculateEconomy,
  calculateRunRate,
  calculateStrikeRate,
  extractTournamentName,
  filterAppearancesByPeriod,
  formatDismissalDisplay,
  formatMatchResultDisplay,
  formatOvers,
  formatTossSummary,
  getActivePlayingPlayers,
  getBenchPlayers,
  getPlayerById,
  getPlayerDetailedBreakdown,
  getTeamById,
  isPlayerCaptain,
  isPlayerViceCaptain,
  isPlayerWicketKeeper,
  StatsPeriod,
} from './cricketEngine';

function formatPdfRoleTags(team: Team, playerId: string): string {
  const tags: string[] = [];
  if (isPlayerCaptain(team, playerId)) tags.push('C');
  else if (isPlayerViceCaptain(team, playerId)) tags.push('VC');
  if (isPlayerWicketKeeper(team, playerId)) tags.push('WK');
  return tags.length > 0 ? ` (${tags.join(', ')})` : '';
}

// Standard A4 (210mm x 297mm) logical dimensions @ 96dpi rendered at 3.0x (~2382x3369 px, ~287 DPI)
// Safe within iOS Safari's 16.7M px canvas cap while delivering razor-sharp print clarity.
const A4_W_MM = 210;
const A4_H_MM = 297;
const PAGE_W = 794;
const PAGE_H = 1123;
const SCALE = 3.0;
const MM_PER_PX = A4_W_MM / PAGE_W;

const MARGIN = 26;
const CONTENT_W = PAGE_W - MARGIN * 2;
const FOOTER_H = 34;
const BODY_MAX_Y = PAGE_H - MARGIN - FOOTER_H;

const FONT_UI = '"Hind Siliguri", "Noto Sans Bengali", system-ui, -apple-system, sans-serif';
const FONT_DISPLAY = '"Barlow Condensed", "Hind Siliguri", "Noto Sans Bengali", sans-serif';
const FONT_BRAND = '"Montserrat", system-ui, -apple-system, sans-serif';
const FONT_MONO = '"JetBrains Mono", "Noto Sans Bengali", "Hind Siliguri", monospace';

function detectLanguage(t: Translations): AppLanguage {
  if (t.oversUnit === 'ওভার') return 'bn';
  return 'en';
}

function formatDateLabel(timestamp: number, lang: AppLanguage): string {
  try {
    const d = new Date(timestamp);
    const day = d.getDate();
    const year = d.getFullYear();
    const monthNamesEn = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    const monthNamesBn = [
      'জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে',
    ];
    if (lang === 'bn') {
      return `${formatLocalizedNumber(day, 'bn')} ${monthNamesBn[d.getMonth()]}, ${formatLocalizedNumber(year, 'bn')}`;
    }
    return `${day} ${monthNamesEn[d.getMonth()]}, ${year}`;
  } catch {
    return new Date(timestamp).toDateString();
  }
}

function formatOversNum(legalBalls: number, lang: AppLanguage): string {
  return formatLocalizedNumber(formatOvers(legalBalls), lang);
}

function parseMatchHeaderMeta(
  match: MatchState,
  t: Translations,
  lang: AppLanguage
): {
  cupName: string;
  matchType: string;
  metaLine: string;
  metaTopLine: string;
  metaBottomLine: string;
} {
  const raw = (match.title || '').trim();
  const explicitTournament = (match.tournamentName || '').trim();
  const emParts = raw.split(/\s+—\s+/);
  const dotParts = raw.split(/\s+·\s+/);

  let cupName = '';
  let matchType = '';

  if (explicitTournament) {
    cupName = explicitTournament;
    matchType = raw;
  } else if (emParts.length > 1) {
    cupName = emParts[0].trim();
    matchType = emParts.slice(1).join(' — ').trim();
  } else if (dotParts.length > 1) {
    cupName = dotParts[0].trim();
    const rest = dotParts
      .slice(1)
      .join(' · ')
      .replace(/^[\d০-৯]+\s*(Overs|ওভার)(\s+Match)?$/i, '')
      .trim();
    matchType = rest;
  } else {
    cupName = extractTournamentName(raw);
  }

  if (!matchType) {
    matchType = lang === 'bn' ? 'প্রীতি ম্যাচ' : 'Friendly Match';
  }

  const dateStr = formatDateLabel(match.createdAt, lang);
  const metaTopLine = `${formatLocalizedNumber(match.rules.oversLimit, lang)} ${t.oversUnit} · ${formatLocalizedNumber(match.rules.playersPerSide, lang)} ${t.playersUnit}`;
  const metaBottomLine = dateStr;
  const metaLine = `${metaTopLine} · ${metaBottomLine}`;
  return { cupName, matchType, metaLine, metaTopLine, metaBottomLine };
}

async function ensureFontsLoaded(): Promise<void> {
  if (document.fonts?.load) {
    await Promise.allSettled([
      document.fonts.load('900 24px "Montserrat"'),
      document.fonts.load('700 18px "Barlow Condensed"'),
      document.fonts.load('600 14px "Hind Siliguri"'),
      document.fonts.load('700 14px "Hind Siliguri"'),
      document.fonts.load('600 14px "Noto Sans Bengali"'),
      document.fonts.load('700 14px "Noto Sans Bengali"'),
      document.fonts.load('600 14px "JetBrains Mono"'),
    ]);
  }
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
}

interface CanvasPage {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

interface NativePngPlacement {
  pageIndex: number;
  alias: string;
  base64: string;
  x: number;
  y: number;
  w: number;
  h: number;
  radius?: number;
}

interface NativePngAsset {
  base64: string;
  alias: string;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function loadNativePngAsset(
  url: string,
  alias: string
): Promise<NativePngAsset | null> {
  if (!url) return null;
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    window.clearTimeout(timer);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (contentType && !contentType.includes('png')) {
      return null;
    }
    const buf = await res.arrayBuffer();
    if (buf.byteLength === 0) return null;
    return { base64: arrayBufferToBase64(buf), alias };
  } catch {
    return null;
  }
}

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('/')) {
      img.crossOrigin = 'anonymous';
    }
    const timer = window.setTimeout(() => resolve(null), 4000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 1
) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  const raw = String(text ?? '');
  if (ctx.measureText(raw).width <= maxWidth) return raw;
  const ellipsis = '…';
  let lo = 0;
  let hi = raw.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (ctx.measureText(raw.slice(0, mid) + ellipsis).width <= maxWidth) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return lo > 0 ? raw.slice(0, lo) + ellipsis : ellipsis;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string
): string[] {
  ctx.save();
  ctx.font = font;
  const tokens = String(text ?? '').split(/(\s+·\s+|\s+)/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const tok of tokens) {
    const next = line + tok;
    if (ctx.measureText(next.trim()).width > maxWidth && line.trim().length > 0) {
      lines.push(line.trim());
      line = tok.trimStart();
    } else {
      line = next;
    }
  }
  if (line.trim().length > 0) lines.push(line.trim());
  ctx.restore();
  return lines.length > 0 ? lines : [''];
}

function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: {
    font?: string;
    color?: string;
    align?: CanvasTextAlign;
    baseline?: CanvasTextBaseline;
    maxWidth?: number;
  } = {}
) {
  ctx.save();
  if (options.font) ctx.font = options.font;
  if (options.color) ctx.fillStyle = options.color;
  ctx.textAlign = options.align ?? 'left';
  ctx.textBaseline = options.baseline ?? 'middle';
  const rendered =
    options.maxWidth !== undefined
      ? fitText(ctx, text, options.maxWidth)
      : text;
  ctx.fillText(rendered, x, y);
  ctx.restore();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  focusTop = false
) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.clip();
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);
  let dw = w;
  let dh = h;
  let dx = x;
  let dy = y;
  if (imgRatio > boxRatio) {
    dh = h;
    dw = h * imgRatio;
    dx = x - (dw - w) / 2;
  } else {
    dw = w;
    dh = w / imgRatio;
    dy = focusTop ? y : y - (dh - h) / 2;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

function drawPlayerThumb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  player: Player | undefined,
  img: HTMLImageElement | null,
  accent: 'emerald' | 'amber',
  isDefaultAvatar = false
) {
  if (img) {
    const radius = size * 0.5;
    if (isDefaultAvatar) {
      const pad = size * 0.025;
      ctx.save();
      roundRectPath(ctx, x, y, size, size, radius);
      ctx.clip();
      ctx.drawImage(img, x - pad, y - pad, size + pad * 2, size + pad * 2);
      ctx.restore();
    } else {
      drawCoverImage(ctx, img, x, y, size, size, radius, true);
    }
    ctx.save();
    roundRectPath(ctx, x, y, size, size, radius);
    ctx.strokeStyle =
      accent === 'amber'
        ? 'rgba(245, 158, 11, 0.6)'
        : 'rgba(16, 185, 129, 0.6)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.restore();
    return;
  }

  const grad = ctx.createLinearGradient(x, y, x + size, y + size);
  if (accent === 'amber') {
    grad.addColorStop(0, '#5c2404');
    grad.addColorStop(1, '#131827');
  } else {
    grad.addColorStop(0, '#065f46');
    grad.addColorStop(1, '#0f172a');
  }

  fillRoundRect(
    ctx,
    x,
    y,
    size,
    size,
    size * 0.28,
    grad,
    accent === 'amber' ? 'rgba(245, 158, 11, 0.55)' : 'rgba(16, 185, 129, 0.55)',
    1.25
  );

  const initials = (player?.name || 'P')
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  drawText(ctx, initials || 'P', x + size / 2, y + size / 2 + 0.5, {
    font: `700 ${Math.round(size * 0.44)}px ${FONT_DISPLAY}`,
    color: accent === 'amber' ? '#fde68a' : '#6ee7b7',
    align: 'center',
  });
}

function drawTeamShield(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  shortName: string,
  accent: 'emerald' | 'amber'
) {
  const grad = ctx.createLinearGradient(x, y, x + size, y + size);
  if (accent === 'amber') {
    grad.addColorStop(0, '#fbbf24');
    grad.addColorStop(1, '#b45309');
  } else {
    grad.addColorStop(0, '#10b981');
    grad.addColorStop(1, '#047857');
  }
  fillRoundRect(
    ctx,
    x,
    y,
    size,
    size,
    10,
    grad,
    'rgba(255,255,255,0.32)',
    1.2
  );
  drawText(
    ctx,
    shortName.slice(0, 4).toUpperCase(),
    x + size / 2,
    y + size / 2 + 1,
    {
      font: `700 ${Math.round(size * 0.38)}px ${FONT_DISPLAY}`,
      color: '#04120c',
      align: 'center',
      maxWidth: size - 6,
    }
  );
}

interface PdfHeaderMeta {
  cupName: string;
  matchType: string;
  metaLine: string;
  metaTopLine?: string;
  metaBottomLine?: string;
}

class PdfDocBuilder {
  pages: CanvasPage[] = [];
  nativePlacements: NativePngPlacement[] = [];
  current!: CanvasPage;
  y = MARGIN;
  logoImg: HTMLImageElement | null;
  wordmarkImg: HTMLImageElement | null;
  logoAsset: NativePngAsset | null;
  wordmarkAsset: NativePngAsset | null;
  t: Translations;
  lang: AppLanguage;
  continuationCup = '';
  continuationEvent = '';
  centeredHeader = false;

  constructor(opts: {
    logoImg: HTMLImageElement | null;
    wordmarkImg: HTMLImageElement | null;
    logoAsset: NativePngAsset | null;
    wordmarkAsset: NativePngAsset | null;
    t: Translations;
    lang: AppLanguage;
    continuationCup?: string;
    continuationEvent?: string;
    centeredHeader?: boolean;
  }) {
    this.logoImg = opts.logoImg;
    this.wordmarkImg = opts.wordmarkImg;
    this.logoAsset = opts.logoAsset;
    this.wordmarkAsset = opts.wordmarkAsset;
    this.t = opts.t;
    this.lang = opts.lang;
    this.continuationCup = opts.continuationCup ?? '';
    this.continuationEvent = opts.continuationEvent ?? opts.t.scorecardTitle;
    this.centeredHeader = Boolean(opts.centeredHeader);
    this.newPage(false);
  }

  newPage(drawContinuationHeader = true) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(PAGE_W * SCALE);
    canvas.height = Math.round(PAGE_H * SCALE);
    const ctx = canvas.getContext('2d')!;
    ctx.scale(SCALE, SCALE);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Rich deep stadium backdrop with subtle top floodlight glow
    const bg = ctx.createLinearGradient(0, 0, 0, PAGE_H);
    bg.addColorStop(0, '#050b09');
    bg.addColorStop(0.45, '#08120e');
    bg.addColorStop(1, '#040807');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);

    const glow = ctx.createRadialGradient(
      PAGE_W * 0.18,
      60,
      20,
      PAGE_W * 0.18,
      60,
      440
    );
    glow.addColorStop(0, 'rgba(16, 185, 129, 0.10)');
    glow.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, PAGE_W, 420);

    // Crisp championship top accent bar
    const topBar = ctx.createLinearGradient(0, 0, PAGE_W, 0);
    topBar.addColorStop(0, '#10b981');
    topBar.addColorStop(0.5, '#fbbf24');
    topBar.addColorStop(1, '#10b981');
    ctx.fillStyle = topBar;
    ctx.fillRect(0, 0, PAGE_W, 4);

    this.current = { canvas, ctx };
    this.pages.push(this.current);
    this.y = MARGIN;

    if (drawContinuationHeader) {
      this.drawContinuationBar();
    }
  }

  private drawLogoBox(x: number, y: number, size: number, radius: number, borderWidth = 1.6) {
    const { ctx } = this.current;
    const pageIndex = this.pages.length - 1;

    if (this.logoAsset) {
      this.nativePlacements.push({
        pageIndex,
        alias: this.logoAsset.alias,
        base64: this.logoAsset.base64,
        x,
        y,
        w: size,
        h: size,
        radius,
      });
    } else if (this.logoImg) {
      drawCoverImage(ctx, this.logoImg, x, y, size, size, radius);
    }

    ctx.save();
    roundRectPath(ctx, x, y, size, size, radius);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
    ctx.lineWidth = borderWidth;
    ctx.stroke();
    ctx.restore();
  }

  private drawBrandWordmark(x: number, centerY: number, targetHeight: number) {
    const { ctx } = this.current;
    const pageIndex = this.pages.length - 1;

    if (
      this.wordmarkAsset &&
      this.wordmarkImg &&
      this.wordmarkImg.naturalWidth > 0 &&
      this.wordmarkImg.naturalHeight > 0
    ) {
      const ratio = this.wordmarkImg.naturalWidth / this.wordmarkImg.naturalHeight;
      const drawW = targetHeight * ratio;
      const drawY = centerY - targetHeight / 2;
      this.nativePlacements.push({
        pageIndex,
        alias: this.wordmarkAsset.alias,
        base64: this.wordmarkAsset.base64,
        x,
        y: drawY,
        w: drawW,
        h: targetHeight,
      });
      return;
    }

    if (
      this.wordmarkImg &&
      this.wordmarkImg.naturalWidth > 0 &&
      this.wordmarkImg.naturalHeight > 0
    ) {
      const ratio = this.wordmarkImg.naturalWidth / this.wordmarkImg.naturalHeight;
      const drawW = targetHeight * ratio;
      const drawY = centerY - targetHeight / 2;
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(this.wordmarkImg, x, drawY, drawW, targetHeight);
      ctx.restore();
      return;
    }

    // Crisp stacked fallback if the wordmark PNG fails to load offline
    const topSize = Math.round(targetHeight * 0.56);
    const botSize = Math.round(targetHeight * 0.34);
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    ctx.font = `900 ${topSize}px ${FONT_BRAND}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('MSI', x, centerY - targetHeight * 0.18);

    ctx.font = `900 ${botSize}px ${FONT_BRAND}`;
    const bottomY = centerY + targetHeight * 0.28;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#5C0D18';
    ctx.lineWidth = Math.max(0.8, botSize * 0.08);
    ctx.strokeText('Cricket', x, bottomY);
    const redGrad = ctx.createLinearGradient(
      0,
      bottomY - botSize * 0.45,
      0,
      bottomY + botSize * 0.45
    );
    redGrad.addColorStop(0, '#FF6270');
    redGrad.addColorStop(0.5, '#F02236');
    redGrad.addColorStop(1, '#B81022');
    ctx.fillStyle = redGrad;
    ctx.fillText('Cricket', x, bottomY);

    const cricketW = ctx.measureText('Cricket ').width;
    ctx.fillStyle = '#FBBF24';
    ctx.fillText('Zone', x + cricketW, bottomY);
    ctx.restore();
  }

  private drawFittedText(
    text: string,
    x: number,
    y: number,
    opts: {
      fontFamily: string;
      weight: string;
      maxSize: number;
      minSize: number;
      color: string;
      align: CanvasTextAlign;
      maxWidth: number;
    }
  ) {
    const { ctx } = this.current;
    let size = opts.maxSize;
    ctx.save();
    while (size > opts.minSize) {
      ctx.font = `${opts.weight} ${size}px ${opts.fontFamily}`;
      if (ctx.measureText(text).width <= opts.maxWidth) break;
      size -= 0.5;
    }
    ctx.font = `${opts.weight} ${size}px ${opts.fontFamily}`;
    ctx.fillStyle = opts.color;
    ctx.textAlign = opts.align;
    ctx.textBaseline = 'middle';
    ctx.fillText(fitText(ctx, text, opts.maxWidth), x, y);
    ctx.restore();
  }

  private drawContinuationBar() {
    const { ctx } = this.current;
    const h = 44;
    const barGrad = ctx.createLinearGradient(MARGIN, this.y, MARGIN + CONTENT_W, this.y + h);
    barGrad.addColorStop(0, '#091f17');
    barGrad.addColorStop(0.55, '#0c261c');
    barGrad.addColorStop(1, '#091b14');
    fillRoundRect(
      ctx,
      MARGIN,
      this.y,
      CONTENT_W,
      h,
      10,
      barGrad,
      'rgba(16, 185, 129, 0.3)',
      1.1
    );

    // Left: Logo + stacked MSI Cricket Zone seamlessly blended
    this.drawLogoBox(MARGIN + 10, this.y + 7, 30, 7, 1.2);
    this.drawBrandWordmark(MARGIN + 48, this.y + h / 2, 23);

    if (this.centeredHeader) {
      const headerCenterX = MARGIN + CONTENT_W / 2;
      const centerMaxW = 360;
      if (this.continuationCup && this.continuationEvent) {
        drawText(ctx, this.continuationCup, headerCenterX, this.y + 14.5, {
          font: `700 12px ${FONT_UI}`,
          color: '#fbbf24',
          align: 'center',
          maxWidth: centerMaxW,
        });
        drawText(ctx, this.continuationEvent, headerCenterX, this.y + 30.5, {
          font: `700 12.5px ${FONT_UI}`,
          color: '#e2e8f0',
          align: 'center',
          maxWidth: centerMaxW,
        });
      } else if (this.continuationCup || this.continuationEvent) {
        drawText(
          ctx,
          this.continuationEvent || this.continuationCup,
          headerCenterX,
          this.y + h / 2,
          {
            font: `700 12.5px ${FONT_UI}`,
            color: '#e2e8f0',
            align: 'center',
            maxWidth: centerMaxW,
          }
        );
      }
    } else {
      // Center: event / report label
      if (this.continuationEvent) {
        drawText(ctx, this.continuationEvent, MARGIN + CONTENT_W / 2, this.y + h / 2, {
          font: `700 12.5px ${FONT_UI}`,
          color: '#e2e8f0',
          align: 'center',
          maxWidth: 260,
        });
      }

      // Right: cup / tournament name
      if (this.continuationCup) {
        drawText(ctx, this.continuationCup, PAGE_W - MARGIN - 14, this.y + h / 2, {
          font: `700 12.5px ${FONT_UI}`,
          color: '#fbbf24',
          align: 'right',
          maxWidth: 210,
        });
      }
    }

    this.y += h + 10;
  }

  ensureSpace(neededHeight: number) {
    if (this.y + neededHeight > BODY_MAX_Y) {
      this.newPage(true);
    }
  }

  /**
   * Seamless 3-part horizontal green/dark sports header:
   * - LEFT:   App logo + stacked "MSI Cricket Zone" wordmark seamlessly blended (no separate black box).
   * - CENTER: Stylish match/event name or report type.
   * - RIGHT:  Large bold cup/tournament name + single-line overs, players & date (no "A4" label).
   */
  drawHeroBanner(meta: PdfHeaderMeta) {
    const { ctx } = this.current;
    const h = 92;

    // One cohesive deep green/emerald sports gradient across the entire header (no black box on left)
    const grad = ctx.createLinearGradient(
      MARGIN,
      this.y,
      MARGIN + CONTENT_W,
      this.y + h
    );
    grad.addColorStop(0, '#092218');
    grad.addColorStop(0.5, '#0c2a1e');
    grad.addColorStop(1, '#081d15');

    fillRoundRect(
      ctx,
      MARGIN,
      this.y,
      CONTENT_W,
      h,
      14,
      grad,
      'rgba(16, 185, 129, 0.38)',
      1.3
    );

    // Subtle internal top stadium sheen
    ctx.save();
    roundRectPath(ctx, MARGIN, this.y, CONTENT_W, h, 14);
    ctx.clip();
    const sheen = ctx.createRadialGradient(
      MARGIN + 150,
      this.y + 8,
      10,
      MARGIN + 150,
      this.y + 8,
      260
    );
    sheen.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
    sheen.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(MARGIN, this.y, CONTENT_W, h);

    const goldGlow = ctx.createRadialGradient(
      PAGE_W - MARGIN - 90,
      this.y + 24,
      10,
      PAGE_W - MARGIN - 90,
      this.y + 24,
      210
    );
    goldGlow.addColorStop(0, 'rgba(251, 191, 36, 0.10)');
    goldGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = goldGlow;
    ctx.fillRect(MARGIN, this.y, CONTENT_W, h);
    ctx.restore();

    const centerY = this.y + h / 2;

    if (this.centeredHeader) {
      // Symmetric 3-part layout placing both tournament name & match title at exact center
      const headerCenterX = MARGIN + CONTENT_W / 2;
      const sideWidth = 202;
      const leftDividerX = MARGIN + sideWidth;
      const rightDividerX = PAGE_W - MARGIN - sideWidth;

      // 1. LEFT SECTION: Fixed Logo + Stacked "MSI Cricket Zone" wordmark
      const logoSize = 56;
      const logoX = MARGIN + 12;
      const logoY = this.y + (h - logoSize) / 2;
      this.drawLogoBox(logoX, logoY, logoSize, 12, 1.5);

      const wmX = logoX + logoSize + 8;
      const wmTargetH = 40;
      this.drawBrandWordmark(wmX, centerY, wmTargetH);

      // Symmetric vertical hairlines
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(leftDividerX, this.y + 16);
      ctx.lineTo(leftDividerX, this.y + h - 16);
      ctx.moveTo(rightDividerX, this.y + 16);
      ctx.lineTo(rightDividerX, this.y + h - 16);
      ctx.stroke();
      ctx.restore();

      // 2. CENTER SECTION: Tournament Name + Match Title centered at exact header midpoint
      const centerMaxW = rightDividerX - leftDividerX - 24;
      const centerFontFam = this.lang === 'bn' ? FONT_UI : FONT_DISPLAY;

      if (meta.cupName) {
        this.drawFittedText(meta.cupName, headerCenterX, centerY - 17, {
          fontFamily: FONT_UI,
          weight: '700',
          maxSize: 19,
          minSize: 12.5,
          color: '#fbbf24',
          align: 'center',
          maxWidth: centerMaxW,
        });
        this.drawFittedText(meta.matchType, headerCenterX, centerY + 11, {
          fontFamily: centerFontFam,
          weight: '700',
          maxSize: this.lang === 'bn' ? 18 : 22,
          minSize: 13.5,
          color: '#f8fafc',
          align: 'center',
          maxWidth: centerMaxW,
        });
        const lineGrad = ctx.createLinearGradient(
          headerCenterX - 54,
          0,
          headerCenterX + 54,
          0
        );
        lineGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
        lineGrad.addColorStop(0.5, 'rgba(52, 211, 153, 0.85)');
        lineGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.save();
        ctx.fillStyle = lineGrad;
        ctx.fillRect(headerCenterX - 54, centerY + 26, 108, 2);
        ctx.restore();
      } else {
        this.drawFittedText(meta.matchType, headerCenterX, centerY - 3, {
          fontFamily: centerFontFam,
          weight: '700',
          maxSize: this.lang === 'bn' ? 19 : 23,
          minSize: 14,
          color: '#f8fafc',
          align: 'center',
          maxWidth: centerMaxW,
        });
        const lineGrad = ctx.createLinearGradient(
          headerCenterX - 54,
          0,
          headerCenterX + 54,
          0
        );
        lineGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
        lineGrad.addColorStop(0.5, 'rgba(52, 211, 153, 0.85)');
        lineGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.save();
        ctx.fillStyle = lineGrad;
        ctx.fillRect(headerCenterX - 54, centerY + 13, 108, 2);
        ctx.restore();
      }

      // 3. RIGHT SECTION: Overs, Players & Date cleanly stacked
      const rightX = PAGE_W - MARGIN - 14;
      const rightMaxW = rightX - rightDividerX - 12;
      if (meta.metaTopLine && meta.metaBottomLine) {
        this.drawFittedText(meta.metaTopLine, rightX, centerY - 11, {
          fontFamily: FONT_UI,
          weight: '700',
          maxSize: 12.5,
          minSize: 9.5,
          color: '#a7f3d0',
          align: 'right',
          maxWidth: rightMaxW,
        });
        this.drawFittedText(meta.metaBottomLine, rightX, centerY + 12, {
          fontFamily: FONT_UI,
          weight: '600',
          maxSize: 12.5,
          minSize: 9.5,
          color: '#cbd5e1',
          align: 'right',
          maxWidth: rightMaxW,
        });
      } else {
        this.drawFittedText(meta.metaLine, rightX, centerY, {
          fontFamily: FONT_UI,
          weight: '600',
          maxSize: 12,
          minSize: 9,
          color: '#a7f3d0',
          align: 'right',
          maxWidth: rightMaxW,
        });
      }

      this.y += h + 10;
      return;
    }

    // 1. LEFT SECTION: Fixed Logo + Stacked "MSI Cricket Zone" wordmark
    const logoSize = 60;
    const logoX = MARGIN + 13;
    const logoY = this.y + (h - logoSize) / 2;
    this.drawLogoBox(logoX, logoY, logoSize, 12, 1.5);

    const wmX = logoX + logoSize + 10;
    const wmTargetH = 48; // Slightly inset vertically inside 60px logo borders
    this.drawBrandWordmark(wmX, centerY, wmTargetH);

    // Subtle vertical hairlines separating Left | Center | Right
    const leftDividerX = MARGIN + 229;
    const rightDividerX = MARGIN + 462;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(leftDividerX, this.y + 16);
    ctx.lineTo(leftDividerX, this.y + h - 16);
    ctx.moveTo(rightDividerX, this.y + 16);
    ctx.lineTo(rightDividerX, this.y + h - 16);
    ctx.stroke();
    ctx.restore();

    // 2. CENTER SECTION: Stylish Match / Event Name or Type
    const centerX = (leftDividerX + rightDividerX) / 2;
    const centerMaxW = rightDividerX - leftDividerX - 20;
    const centerFontFam = this.lang === 'bn' ? FONT_UI : FONT_DISPLAY;
    const centerBaseSize = this.lang === 'bn' ? 18 : 22;

    const eventLines = wrapTextLines(
      ctx,
      meta.matchType,
      centerMaxW,
      `700 ${centerBaseSize}px ${centerFontFam}`
    ).slice(0, 2);

    if (eventLines.length === 1) {
      this.drawFittedText(eventLines[0], centerX, centerY - 3, {
        fontFamily: centerFontFam,
        weight: '700',
        maxSize: centerBaseSize,
        minSize: 13.5,
        color: '#f8fafc',
        align: 'center',
        maxWidth: centerMaxW,
      });
      // Stylish emerald-to-gold underline accent
      const lineGrad = ctx.createLinearGradient(centerX - 42, 0, centerX + 42, 0);
      lineGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
      lineGrad.addColorStop(0.5, 'rgba(52, 211, 153, 0.85)');
      lineGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.save();
      ctx.fillStyle = lineGrad;
      ctx.fillRect(centerX - 42, centerY + 13, 84, 2);
      ctx.restore();
    } else {
      const twoLineSize = this.lang === 'bn' ? 15.5 : 18.5;
      this.drawFittedText(eventLines[0], centerX, centerY - 12, {
        fontFamily: centerFontFam,
        weight: '700',
        maxSize: twoLineSize,
        minSize: 12.5,
        color: '#f8fafc',
        align: 'center',
        maxWidth: centerMaxW,
      });
      this.drawFittedText(eventLines[1], centerX, centerY + 10, {
        fontFamily: centerFontFam,
        weight: '700',
        maxSize: twoLineSize,
        minSize: 12.5,
        color: '#d1fae5',
        align: 'center',
        maxWidth: centerMaxW,
      });
    }

    // 3. RIGHT SECTION: Large Cup/Tournament Name + Single-Line Overs, Players & Date
    const rightX = PAGE_W - MARGIN - 14;
    const rightMaxW = rightX - rightDividerX - 12;

    this.drawFittedText(meta.cupName, rightX, centerY - 14, {
      fontFamily: FONT_UI,
      weight: '700',
      maxSize: 22,
      minSize: 14.5,
      color: '#fbbf24',
      align: 'right',
      maxWidth: rightMaxW,
    });

    this.drawFittedText(meta.metaLine, rightX, centerY + 14, {
      fontFamily: FONT_UI,
      weight: '600',
      maxSize: 11.8,
      minSize: 9.2,
      color: '#a7f3d0',
      align: 'right',
      maxWidth: rightMaxW,
    });

    this.y += h + 10;
  }

  savePdf(filename: string) {
    const totalPages = this.pages.length;
    for (let i = 0; i < totalPages; i++) {
      const { ctx } = this.pages[i];
      const footerY = PAGE_H - MARGIN - 15;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(MARGIN, footerY - 12);
      ctx.lineTo(PAGE_W - MARGIN, footerY - 12);
      ctx.stroke();
      ctx.restore();

      const creditText =
        this.lang === 'bn'
          ? 'MSI Cricket Zone  ·  নির্মাতা: MD SHARIFUL ISLAM'
          : 'MSI Cricket Zone  ·  Created by MD SHARIFUL ISLAM';
      drawText(ctx, creditText, MARGIN, footerY + 3, {
        font: `600 12px ${FONT_UI}`,
        color: '#cbd5e1',
        maxWidth: CONTENT_W - 140,
      });

      const pageText =
        this.lang === 'bn'
          ? `পৃষ্ঠা ${formatLocalizedNumber(i + 1, 'bn')} / ${formatLocalizedNumber(totalPages, 'bn')}`
          : `Page ${i + 1} of ${totalPages}`;
      drawText(ctx, pageText, PAGE_W - MARGIN, footerY + 3, {
        font: `700 12px ${FONT_MONO}`,
        color: '#6ee7b7',
        align: 'right',
      });
    }

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    this.pages.forEach((p, idx) => {
      if (idx > 0) pdf.addPage('a4', 'portrait');
      const imgData = p.canvas.toDataURL('image/jpeg', 0.96);
      pdf.addImage(imgData, 'JPEG', 0, 0, A4_W_MM, A4_H_MM, undefined, 'FAST');

      // Overlay full-resolution native lossless PNG brand logo & wordmark for razor-sharp
      // zoom clarity and rich print-grade output (reused by alias across multi-page PDFs).
      const placements = this.nativePlacements.filter((pl) => pl.pageIndex === idx);
      for (const pl of placements) {
        const xMm = pl.x * MM_PER_PX;
        const yMm = pl.y * MM_PER_PX;
        const wMm = pl.w * MM_PER_PX;
        const hMm = pl.h * MM_PER_PX;
        if (pl.radius && pl.radius > 0) {
          const rMm = pl.radius * MM_PER_PX;
          pdf.saveGraphicsState();
          pdf.roundedRect(xMm, yMm, wMm, hMm, rMm, rMm, null);
          pdf.clip();
          pdf.discardPath();
          pdf.addImage(pl.base64, 'PNG', xMm, yMm, wMm, hMm, pl.alias, 'FAST');
          pdf.restoreGraphicsState();
          pdf.saveGraphicsState();
          pdf.setDrawColor(251, 191, 36);
          pdf.setLineWidth(pl.w >= 50 ? 0.45 : 0.3);
          pdf.roundedRect(xMm, yMm, wMm, hMm, rMm, rMm, 'S');
          pdf.restoreGraphicsState();
        } else {
          pdf.addImage(pl.base64, 'PNG', xMm, yMm, wMm, hMm, pl.alias, 'FAST');
        }
      }
    });

    pdf.save(filename);
  }
}

function drawMatchTeamSummaryCards(
  builder: PdfDocBuilder,
  match: MatchState,
  t: Translations
) {
  const { ctx } = builder.current;
  const { lang } = builder;
  const cardW = (CONTENT_W - 12) / 2;
  const cardH = 98;

  builder.ensureSpace(cardH + 10);

  const inn1 = match.innings[0];
  const inn2 = match.innings[1];
  const team1 = inn1 ? getTeamById(match.teams, inn1.battingTeamId) : match.teams[0];
  const team2 = inn1 ? getTeamById(match.teams, inn1.bowlingTeamId) : match.teams[1];

  const cards: { team: Team; inn: InningsState | null; label: string }[] = [
    { team: team1, inn: inn1, label: t.innings1 },
    { team: team2, inn: inn2, label: t.innings2 },
  ];

  cards.forEach((item, idx) => {
    const cx = MARGIN + idx * (cardW + 12);
    const cy = builder.y;
    const isAmber = item.team.accent === 'amber';

    fillRoundRect(
      ctx,
      cx,
      cy,
      cardW,
      cardH,
      12,
      '#0e1814',
      isAmber ? 'rgba(245, 158, 11, 0.42)' : 'rgba(16, 185, 129, 0.42)',
      1.2
    );

    drawTeamShield(ctx, cx + 12, cy + 14, 46, item.team.shortName, item.team.accent);

    drawText(ctx, item.label, cx + 68, cy + 22, {
      font: `700 12.5px ${FONT_UI}`,
      color: isAmber ? '#fcd34d' : '#6ee7b7',
      maxWidth: cardW - 185,
    });
    drawText(ctx, item.team.name, cx + 68, cy + 45, {
      font: `700 17.5px ${FONT_UI}`,
      color: '#ffffff',
      maxWidth: cardW - 185,
    });

    if (item.inn) {
      const scoreText = `${formatLocalizedNumber(item.inn.runs, lang)}/${formatLocalizedNumber(item.inn.wickets, lang)}`;
      drawText(ctx, scoreText, cx + cardW - 14, cy + 33, {
        font: `700 36px ${FONT_DISPLAY}`,
        color: '#ffffff',
        align: 'right',
      });
      drawText(
        ctx,
        `${formatOversNum(item.inn.legalBalls, lang)} / ${formatLocalizedNumber(`${match.rules.oversLimit}.0`, lang)} ${t.oversUnit}  ·  ${t.crrLabel} ${formatLocalizedNumber(calculateRunRate(item.inn.runs, item.inn.legalBalls), lang)}`,
        cx + 12,
        cy + 78,
        {
          font: `600 12.5px ${FONT_MONO}`,
          color: '#e2e8f0',
          maxWidth: cardW - 24,
        }
      );
    } else {
      drawText(ctx, '--', cx + cardW - 14, cy + 33, {
        font: `700 30px ${FONT_DISPLAY}`,
        color: '#64748b',
        align: 'right',
      });
      drawText(ctx, t.notSelected, cx + 12, cy + 78, {
        font: `600 12px ${FONT_UI}`,
        color: '#64748b',
      });
    }
  });

  builder.y += cardH + 8;

  const tossSummary = formatTossSummary(match);
  if (tossSummary) {
    builder.ensureSpace(34);
    fillRoundRect(
      ctx,
      MARGIN,
      builder.y,
      CONTENT_W,
      28,
      8,
      'rgba(245, 158, 11, 0.12)',
      'rgba(245, 158, 11, 0.35)'
    );
    const tossPrefix = lang === 'bn' ? 'টস' : 'TOSS';
    drawText(
      ctx,
      `${tossPrefix}: ${tossSummary}`,
      MARGIN + CONTENT_W / 2,
      builder.y + 14,
      {
        font: `600 12.5px ${FONT_UI}`,
        color: '#fde68a',
        align: 'center',
        maxWidth: CONTENT_W - 24,
      }
    );
    builder.y += 34;
  }

  const displayResult = formatMatchResultDisplay(match, lang);
  if (displayResult || match.status === 'innings_break') {
    const bannerText =
      displayResult ||
      `${t.inningsBreakTitle} ${formatLocalizedNumber(match.target ?? '', lang)} ${t.runsWord}`;
    builder.ensureSpace(40);
    fillRoundRect(
      ctx,
      MARGIN,
      builder.y,
      CONTENT_W,
      34,
      10,
      match.status === 'completed'
        ? 'rgba(16, 185, 129, 0.18)'
        : 'rgba(245, 158, 11, 0.16)',
      match.status === 'completed'
        ? 'rgba(16, 185, 129, 0.5)'
        : 'rgba(245, 158, 11, 0.5)'
    );
    drawText(ctx, bannerText, MARGIN + CONTENT_W / 2, builder.y + 17, {
      font: `700 14px ${FONT_UI}`,
      color: match.status === 'completed' ? '#6ee7b7' : '#fde68a',
      align: 'center',
      maxWidth: CONTENT_W - 24,
    });
    builder.y += 40;
  }
}

function drawInningsSection(
  builder: PdfDocBuilder,
  match: MatchState,
  inn: InningsState,
  playerImages: Map<string, HTMLImageElement | null>,
  defaultAvatarImg: HTMLImageElement | null,
  t: Translations
) {
  const { lang } = builder;
  const battingTeam = getTeamById(match.teams, inn.battingTeamId);
  const bowlingTeam = getTeamById(match.teams, inn.bowlingTeamId);

  // Innings Banner
  builder.ensureSpace(120);
  {
    const { ctx } = builder.current;
    const isAmber = battingTeam.accent === 'amber';
    fillRoundRect(
      ctx,
      MARGIN,
      builder.y,
      CONTENT_W,
      38,
      10,
      '#111e19',
      isAmber ? 'rgba(245, 158, 11, 0.45)' : 'rgba(16, 185, 129, 0.45)'
    );
    drawTeamShield(
      ctx,
      MARGIN + 8,
      builder.y + 6,
      26,
      battingTeam.shortName,
      battingTeam.accent
    );
    drawText(
      ctx,
      `${inn.inningsNumber === 1 ? t.innings1 : t.innings2} · ${battingTeam.name}`,
      MARGIN + 42,
      builder.y + 19,
      {
        font: `700 15.5px ${FONT_UI}`,
        color: '#ffffff',
        maxWidth: CONTENT_W - 260,
      }
    );
    drawText(
      ctx,
      `${formatLocalizedNumber(inn.runs, lang)}/${formatLocalizedNumber(inn.wickets, lang)} (${formatOversNum(inn.legalBalls, lang)} ${t.oversUnit})`,
      PAGE_W - MARGIN - 12,
      builder.y + 19,
      {
        font: `700 15.5px ${FONT_MONO}`,
        color: isAmber ? '#fcd34d' : '#34d399',
        align: 'right',
      }
    );
    builder.y += 42;
  }

  // Batting Table Header (full-width balanced spacing & larger legible typography)
  const batColR = MARGIN + 412;
  const batColB = MARGIN + 482;
  const batCol4 = MARGIN + 550;
  const batCol6 = MARGIN + 618;
  const batColSR = MARGIN + CONTENT_W - 14;

  const drawBattingHeader = () => {
    builder.ensureSpace(84);
    const { ctx } = builder.current;
    fillRoundRect(ctx, MARGIN, builder.y, CONTENT_W, 34, 7, '#15251f');
    drawText(ctx, t.batterCol, MARGIN + 12, builder.y + 17, {
      font: `700 13.5px ${FONT_UI}`,
      color: '#cbd5e1',
    });
    drawText(ctx, 'R', batColR, builder.y + 17, {
      font: `700 13.5px ${FONT_MONO}`,
      color: '#cbd5e1',
      align: 'right',
    });
    drawText(ctx, 'B', batColB, builder.y + 17, {
      font: `700 13.5px ${FONT_MONO}`,
      color: '#cbd5e1',
      align: 'right',
    });
    drawText(ctx, '4s', batCol4, builder.y + 17, {
      font: `700 13.5px ${FONT_MONO}`,
      color: '#cbd5e1',
      align: 'right',
    });
    drawText(ctx, '6s', batCol6, builder.y + 17, {
      font: `700 13.5px ${FONT_MONO}`,
      color: '#cbd5e1',
      align: 'right',
    });
    drawText(ctx, 'SR', batColSR, builder.y + 17, {
      font: `700 13.5px ${FONT_MONO}`,
      color: '#cbd5e1',
      align: 'right',
    });
    builder.y += 36;
  };

  drawBattingHeader();

  inn.battingOrder.forEach((pid, idx) => {
    const stat = inn.batterStats[pid];
    if (!stat) return;
    if (builder.y + 46 > BODY_MAX_Y) {
      builder.newPage(true);
      drawBattingHeader();
    }
    const { ctx } = builder.current;
    const player = getPlayerById(match.teams, pid);
    const rowBg = idx % 2 === 0 ? '#0b1310' : '#101a16';
    fillRoundRect(ctx, MARGIN, builder.y, CONTENT_W, 44, 6, rowBg);

    const customBatterImg = playerImages.get(pid) ?? null;
    drawPlayerThumb(
      ctx,
      MARGIN + 8,
      builder.y + 6,
      32,
      player,
      customBatterImg ?? defaultAvatarImg,
      battingTeam.accent,
      !customBatterImg && Boolean(defaultAvatarImg)
    );

    const isAtCrease =
      !inn.isCompleted && (pid === inn.strikerId || pid === inn.nonStrikerId);
    const displayName = `${player?.name ?? 'Batter'}${formatPdfRoleTags(battingTeam, pid)}${
      pid === inn.strikerId && !inn.isCompleted ? ' ★' : ''
    }`;
    drawText(ctx, displayName, MARGIN + 48, builder.y + 15, {
      font: `700 17px ${FONT_UI}`,
      color: isAtCrease ? '#6ee7b7' : '#ffffff',
      maxWidth: 320,
    });
    drawText(ctx, formatDismissalDisplay(stat.dismissalText), MARGIN + 48, builder.y + 33, {
      font: `500 12.5px ${FONT_UI}`,
      color: stat.isOut ? '#94a3b8' : '#34d399',
      maxWidth: 320,
    });

    drawText(ctx, formatLocalizedNumber(stat.runs, lang), batColR, builder.y + 22, {
      font: `700 17px ${FONT_MONO}`,
      color: '#ffffff',
      align: 'right',
    });
    drawText(ctx, formatLocalizedNumber(stat.balls, lang), batColB, builder.y + 22, {
      font: `600 16px ${FONT_MONO}`,
      color: '#e2e8f0',
      align: 'right',
    });
    drawText(ctx, formatLocalizedNumber(stat.fours, lang), batCol4, builder.y + 22, {
      font: `600 16px ${FONT_MONO}`,
      color: '#e2e8f0',
      align: 'right',
    });
    drawText(ctx, formatLocalizedNumber(stat.sixes, lang), batCol6, builder.y + 22, {
      font: `600 16px ${FONT_MONO}`,
      color: '#e2e8f0',
      align: 'right',
    });
    drawText(
      ctx,
      formatLocalizedNumber(calculateStrikeRate(stat.runs, stat.balls), lang),
      batColSR,
      builder.y + 22,
      {
        font: `700 16px ${FONT_MONO}`,
        color: '#6ee7b7',
        align: 'right',
      }
    );

    builder.y += 46;
  });

  // Extras + Did Not Bat + Bench/Extra strip (wrapped cleanly so nothing clips)
  const totalExtras =
    inn.extras.wide + inn.extras.noball + inn.extras.bye + inn.extras.legbye;
  const didNotBat = getActivePlayingPlayers(battingTeam, match.rules.playersPerSide)
    .filter((p) => !inn.battingOrder.includes(p.id))
    .map((p) => `${p.name}${formatPdfRoleTags(battingTeam, p.id)}`);
  const benchList = getBenchPlayers(battingTeam).map((p) => p.name);

  {
    const { ctx } = builder.current;
    const extrasFont = `700 12px ${FONT_MONO}`;
    const listFont = `500 11.5px ${FONT_UI}`;
    const dnbLines =
      didNotBat.length > 0
        ? wrapTextLines(
            ctx,
            `${t.didNotBat}: ${didNotBat.join(', ')}`,
            CONTENT_W - 24,
            listFont
          )
        : [];
    const benchLines =
      benchList.length > 0
        ? wrapTextLines(
            ctx,
            `${t.benchBadge}: ${benchList.join(', ')}`,
            CONTENT_W - 24,
            listFont
          )
        : [];
    const extraBoxH =
      28 + dnbLines.length * 17 + benchLines.length * 17 + (dnbLines.length + benchLines.length > 0 ? 6 : 0);

    builder.ensureSpace(extraBoxH + 8);
    const drawCtx = builder.current.ctx;
    fillRoundRect(
      drawCtx,
      MARGIN,
      builder.y + 2,
      CONTENT_W,
      extraBoxH,
      8,
      '#101a16',
      'rgba(255,255,255,0.1)'
    );
    drawText(
      drawCtx,
      `${t.extrasLabel}: ${formatLocalizedNumber(totalExtras, lang)} (WD ${formatLocalizedNumber(inn.extras.wide, lang)}, NB ${formatLocalizedNumber(inn.extras.noball, lang)}, B ${formatLocalizedNumber(inn.extras.bye, lang)}, LB ${formatLocalizedNumber(inn.extras.legbye, lang)})`,
      MARGIN + 12,
      builder.y + 16,
      {
        font: extrasFont,
        color: '#f1f5f9',
        maxWidth: CONTENT_W - 24,
      }
    );
    let lineY = builder.y + 34;
    for (const ln of dnbLines) {
      drawText(drawCtx, ln, MARGIN + 12, lineY, {
        font: listFont,
        color: '#cbd5e1',
      });
      lineY += 17;
    }
    for (const ln of benchLines) {
      drawText(drawCtx, ln, MARGIN + 12, lineY, {
        font: listFont,
        color: '#7dd3fc',
      });
      lineY += 17;
    }
    builder.y += extraBoxH + 8;
  }

  // Fall of Wickets (wrapped cleanly across lines)
  if (inn.fallOfWickets.length > 0) {
    const fowFont = `600 11.5px ${FONT_MONO}`;
    const fowText = inn.fallOfWickets
      .map(
        (f) =>
          `${formatLocalizedNumber(f.score, lang)}/${formatLocalizedNumber(f.wicketNumber, lang)} (${f.playerName}, ${formatLocalizedNumber(f.oversText, lang)}ov)`
      )
      .join('   ·   ');
    const fowLines = wrapTextLines(builder.current.ctx, fowText, CONTENT_W - 24, fowFont);
    const fowH = 26 + fowLines.length * 16;
    builder.ensureSpace(fowH + 8);
    const { ctx } = builder.current;
    fillRoundRect(
      ctx,
      MARGIN,
      builder.y,
      CONTENT_W,
      fowH,
      8,
      '#121916',
      'rgba(244, 63, 94, 0.32)'
    );
    drawText(ctx, `${t.fowTitle}:`, MARGIN + 12, builder.y + 14, {
      font: `700 12px ${FONT_UI}`,
      color: '#fda4af',
    });
    fowLines.forEach((ln, i) => {
      drawText(ctx, ln, MARGIN + 12, builder.y + 30 + i * 16, {
        font: fowFont,
        color: '#e2e8f0',
      });
    });
    builder.y += fowH + 8;
  }

  // Bowling Header & Rows (full-width balanced spacing & larger legible typography)
  const bowlColO = MARGIN + 356;
  const bowlColM = MARGIN + 416;
  const bowlColR = MARGIN + 480;
  const bowlColW = MARGIN + 544;
  const bowlColECO = MARGIN + 632;
  const bowlColWDNB = MARGIN + CONTENT_W - 14;

  const drawBowlingHeader = () => {
    builder.ensureSpace(82);
    const { ctx } = builder.current;
    fillRoundRect(ctx, MARGIN, builder.y, CONTENT_W, 34, 7, '#1a2017');
    drawText(
      ctx,
      `${t.bowlingCardTitle} (${bowlingTeam.shortName})`,
      MARGIN + 12,
      builder.y + 17,
      {
        font: `700 13px ${FONT_UI}`,
        color: '#fcd34d',
        maxWidth: 260,
      }
    );
    drawText(ctx, 'O', bowlColO, builder.y + 17, {
      font: `700 13.5px ${FONT_MONO}`,
      color: '#cbd5e1',
      align: 'right',
    });
    drawText(ctx, 'M', bowlColM, builder.y + 17, {
      font: `700 13.5px ${FONT_MONO}`,
      color: '#cbd5e1',
      align: 'right',
    });
    drawText(ctx, 'R', bowlColR, builder.y + 17, {
      font: `700 13.5px ${FONT_MONO}`,
      color: '#cbd5e1',
      align: 'right',
    });
    drawText(ctx, 'W', bowlColW, builder.y + 17, {
      font: `700 13.5px ${FONT_MONO}`,
      color: '#cbd5e1',
      align: 'right',
    });
    drawText(ctx, 'ECO', bowlColECO, builder.y + 17, {
      font: `700 13.5px ${FONT_MONO}`,
      color: '#cbd5e1',
      align: 'right',
    });
    drawText(ctx, 'WD/NB', bowlColWDNB, builder.y + 17, {
      font: `700 13.5px ${FONT_MONO}`,
      color: '#cbd5e1',
      align: 'right',
    });
    builder.y += 36;
  };

  drawBowlingHeader();

  if (inn.bowlerOrder.length === 0) {
    const activeBowler = getPlayerById(match.teams, inn.currentBowlerId);
    const { ctx } = builder.current;
    fillRoundRect(ctx, MARGIN, builder.y, CONTENT_W, 40, 6, '#0b1310');
    drawText(
      ctx,
      activeBowler
        ? `${t.openingBowlerLabel}: ${activeBowler.name} (0.0 ${t.oversUnit})`
        : t.notSelected,
      MARGIN + 12,
      builder.y + 20,
      {
        font: `600 14px ${FONT_UI}`,
        color: '#cbd5e1',
      }
    );
    builder.y += 44;
  } else {
    inn.bowlerOrder.forEach((bid, idx) => {
      const stat = inn.bowlerStats[bid];
      if (!stat) return;
      if (builder.y + 44 > BODY_MAX_Y) {
        builder.newPage(true);
        drawBowlingHeader();
      }
      const { ctx } = builder.current;
      const bowler = getPlayerById(match.teams, bid);
      const rowBg = idx % 2 === 0 ? '#0b1310' : '#101a16';
      fillRoundRect(ctx, MARGIN, builder.y, CONTENT_W, 42, 6, rowBg);

      const customBowlerImg = playerImages.get(bid) ?? null;
      drawPlayerThumb(
        ctx,
        MARGIN + 8,
        builder.y + 6,
        30,
        bowler,
        customBowlerImg ?? defaultAvatarImg,
        bowlingTeam.accent,
        !customBowlerImg && Boolean(defaultAvatarImg)
      );
      drawText(
        ctx,
        `${bowler?.name ?? 'Bowler'}${formatPdfRoleTags(bowlingTeam, bid)}`,
        MARGIN + 46,
        builder.y + 21,
        {
          font: `700 17px ${FONT_UI}`,
          color: '#ffffff',
          maxWidth: 258,
        }
      );
      drawText(
        ctx,
        formatOversNum(stat.ballsBowled, lang),
        bowlColO,
        builder.y + 21,
        {
          font: `600 16px ${FONT_MONO}`,
          color: '#f1f5f9',
          align: 'right',
        }
      );
      drawText(
        ctx,
        formatLocalizedNumber(stat.maidens, lang),
        bowlColM,
        builder.y + 21,
        {
          font: `600 16px ${FONT_MONO}`,
          color: '#cbd5e1',
          align: 'right',
        }
      );
      drawText(
        ctx,
        formatLocalizedNumber(stat.runsConceded, lang),
        bowlColR,
        builder.y + 21,
        {
          font: `600 16px ${FONT_MONO}`,
          color: '#e2e8f0',
          align: 'right',
        }
      );
      drawText(
        ctx,
        formatLocalizedNumber(stat.wickets, lang),
        bowlColW,
        builder.y + 21,
        {
          font: `700 17px ${FONT_MONO}`,
          color: '#fbbf24',
          align: 'right',
        }
      );
      drawText(
        ctx,
        formatLocalizedNumber(
          calculateEconomy(stat.runsConceded, stat.ballsBowled),
          lang
        ),
        bowlColECO,
        builder.y + 21,
        {
          font: `700 16px ${FONT_MONO}`,
          color: '#6ee7b7',
          align: 'right',
        }
      );
      drawText(
        ctx,
        `${formatLocalizedNumber(stat.wides, lang)}/${formatLocalizedNumber(stat.noBalls, lang)}`,
        bowlColWDNB,
        builder.y + 21,
        {
          font: `600 15px ${FONT_MONO}`,
          color: '#cbd5e1',
          align: 'right',
        }
      );
      builder.y += 44;
    });
  }

  // Runs Per Over Chart
  const allOvers: OverSummary[] = [...inn.completedOvers];
  if (inn.currentOverDeliveries.length > 0 && !inn.isCompleted) {
    allOvers.push({
      overNumber: inn.completedOvers.length + 1,
      bowlerId: inn.currentOverDeliveries[0].bowlerId,
      runs: inn.currentOverDeliveries.reduce((s, d) => s + d.totalRuns, 0),
      wickets: inn.currentOverDeliveries.filter((d) => d.isWicket).length,
      isMaiden: false,
      deliveries: inn.currentOverDeliveries,
    });
  }

  if (allOvers.length > 0) {
    const chartH = 132;
    builder.ensureSpace(chartH + 12);
    const { ctx } = builder.current;
    fillRoundRect(
      ctx,
      MARGIN,
      builder.y + 4,
      CONTENT_W,
      chartH,
      10,
      '#0d1713',
      'rgba(255,255,255,0.1)'
    );
    drawText(
      ctx,
      `${t.rpoTitle}  (${t.rpoSub})`,
      MARGIN + 14,
      builder.y + 22,
      {
        font: `700 13px ${FONT_UI}`,
        color: '#ffffff',
        maxWidth: CONTENT_W - 28,
      }
    );

    const plotX = MARGIN + 16;
    const plotW = CONTENT_W - 32;
    const baseY = builder.y + chartH - 18;
    const maxBarH = 66;
    const maxRuns = Math.max(12, ...allOvers.map((o) => o.runs));
    const slotW = plotW / allOvers.length;
    const barW = Math.min(28, Math.max(10, slotW - 6));

    allOvers.forEach((ov, idx) => {
      const bx = plotX + idx * slotW + (slotW - barW) / 2;
      const bh = Math.max(4, Math.round((ov.runs / maxRuns) * maxBarH));
      const by = baseY - bh;

      fillRoundRect(
        ctx,
        bx,
        by,
        barW,
        bh,
        4,
        ov.runs >= 10 ? '#34d399' : '#059669'
      );
      drawText(
        ctx,
        formatLocalizedNumber(ov.runs, lang),
        bx + barW / 2,
        by - 9,
        {
          font: `700 11px ${FONT_MONO}`,
          color: '#f1f5f9',
          align: 'center',
        }
      );
      if (ov.wickets > 0) {
        fillRoundRect(ctx, bx + barW / 2 - 10, by - 28, 20, 14, 3, '#e11d48');
        drawText(
          ctx,
          ov.wickets > 1 ? `${ov.wickets}W` : 'W',
          bx + barW / 2,
          by - 21,
          {
            font: `700 9px ${FONT_MONO}`,
            color: '#ffffff',
            align: 'center',
          }
        );
      }
      drawText(
        ctx,
        formatLocalizedNumber(ov.overNumber, lang),
        bx + barW / 2,
        baseY + 11,
        {
          font: `600 10.5px ${FONT_MONO}`,
          color: '#cbd5e1',
          align: 'center',
        }
      );
    });

    builder.y += chartH + 12;
  } else {
    builder.y += 8;
  }
}

export async function exportMatchScorecardPdf(
  match: MatchState,
  t: Translations
): Promise<void> {
  await ensureFontsLoaded();
  const lang = detectLanguage(t);

  const playerIds = new Set<string>();
  for (const inn of match.innings) {
    if (!inn) continue;
    inn.battingOrder.forEach((id) => playerIds.add(id));
    inn.bowlerOrder.forEach((id) => playerIds.add(id));
  }

  const [
    logoImg,
    wordmarkImg,
    logoAsset,
    wordmarkAsset,
    defaultAvatarImg,
    ...loadedPlayers
  ] = await Promise.all([
    loadImageSafe(BRAND_LOGO_URL),
    loadImageSafe(BRAND_WORDMARK_URL),
    loadNativePngAsset(BRAND_LOGO_URL, 'msi-logo'),
    loadNativePngAsset(BRAND_WORDMARK_URL, 'msi-wordmark'),
    loadImageSafe(DEFAULT_PLAYER_AVATAR_URL),
    ...Array.from(playerIds).map(async (pid) => {
      const p = getPlayerById(match.teams, pid);
      const img = p?.photoUrl ? await loadImageSafe(p.photoUrl) : null;
      return [pid, img] as const;
    }),
  ]);

  const playerImages = new Map<string, HTMLImageElement | null>(loadedPlayers);
  const { cupName, matchType, metaLine, metaTopLine, metaBottomLine } =
    parseMatchHeaderMeta(match, t, lang);

  const builder = new PdfDocBuilder({
    logoImg,
    wordmarkImg,
    logoAsset,
    wordmarkAsset,
    t,
    lang,
    continuationCup: cupName,
    continuationEvent: matchType,
    centeredHeader: true,
  });

  builder.drawHeroBanner({
    cupName,
    matchType,
    metaLine,
    metaTopLine,
    metaBottomLine,
  });

  drawMatchTeamSummaryCards(builder, match, t);

  if (match.innings[0]) {
    drawInningsSection(
      builder,
      match,
      match.innings[0],
      playerImages,
      defaultAvatarImg,
      t
    );
  }
  if (match.innings[1]) {
    // 2nd Innings always begins cleanly at the top of a fresh page
    builder.newPage(true);
    drawInningsSection(
      builder,
      match,
      match.innings[1],
      playerImages,
      defaultAvatarImg,
      t
    );
  }

  const safeTitle = (match.title || 'match-scorecard')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  builder.savePdf(`MSI-Cricket-Zone-Scorecard-${safeTitle || 'Match'}.pdf`);
}

export async function exportPlayerProfilePdf(params: {
  player: Player;
  team: Team;
  matches: MatchState[];
  mode: 'match' | 'overall' | 'tournament';
  period?: StatsPeriod;
  year?: number;
  month?: number;
  periodLabel?: string;
  singleMatchId?: string;
  t: Translations;
}): Promise<void> {
  const {
    player,
    team,
    matches,
    mode,
    period = 'all',
    year = new Date().getFullYear(),
    month = new Date().getMonth(),
    periodLabel,
    singleMatchId,
    t,
  } = params;

  await ensureFontsLoaded();
  const lang = detectLanguage(t);

  const [
    logoImg,
    wordmarkImg,
    logoAsset,
    wordmarkAsset,
    defaultAvatarImg,
    playerImg,
  ] = await Promise.all([
    loadImageSafe(BRAND_LOGO_URL),
    loadImageSafe(BRAND_WORDMARK_URL),
    loadNativePngAsset(BRAND_LOGO_URL, 'msi-logo'),
    loadNativePngAsset(BRAND_WORDMARK_URL, 'msi-wordmark'),
    loadImageSafe(DEFAULT_PLAYER_AVATAR_URL),
    player.photoUrl ? loadImageSafe(player.photoUrl) : Promise.resolve(null),
  ]);

  const breakdown = getPlayerDetailedBreakdown(matches, player.id);
  const { tournamentWise } = breakdown;
  const baseAppearances = singleMatchId
    ? breakdown.matchWise.filter((m) => m.matchId === singleMatchId)
    : breakdown.matchWise;
  const periodFiltered =
    mode === 'overall' || singleMatchId
      ? filterAppearancesByPeriod(
          baseAppearances,
          singleMatchId ? 'all' : period,
          year,
          month
        )
      : { filtered: baseAppearances, totals: breakdown.totals };
  const matchWise = periodFiltered.filtered;
  const totals = periodFiltered.totals;

  const singleMatch = singleMatchId
    ? matches.find((m) => m.id === singleMatchId)
    : undefined;

  const reportTypeLabel =
    mode === 'match'
      ? singleMatchId
        ? `${t.matchWiseTab}`
        : t.downloadMatchWisePdf
      : mode === 'overall'
      ? `${t.overallTab}`
      : t.downloadTournamentWisePdf;

  const rightCupName = singleMatch
    ? parseMatchHeaderMeta(singleMatch, t, lang).cupName
    : mode === 'overall' && periodLabel
    ? periodLabel
    : mode === 'tournament'
    ? t.tournamentWiseTab
    : t.playerProfileTitle;

  const dateStr = formatDateLabel(Date.now(), lang);
  const rightMetaLine = singleMatch
    ? parseMatchHeaderMeta(singleMatch, t, lang).metaLine
    : `${player.role} · ${formatLocalizedNumber(totals.matches, lang)} ${getMatchesWord(totals.matches, t)} · ${dateStr}`;

  const builder = new PdfDocBuilder({
    logoImg,
    wordmarkImg,
    logoAsset,
    wordmarkAsset,
    t,
    lang,
    continuationCup: rightCupName,
    continuationEvent: `${player.name} · ${reportTypeLabel}`,
  });

  builder.drawHeroBanner({
    cupName: rightCupName,
    matchType: reportTypeLabel,
    metaLine: rightMetaLine,
  });

  // Player Profile Hero Card
  builder.ensureSpace(112);
  {
    const { ctx } = builder.current;
    const cardH = 104;
    const isAmber = team.accent === 'amber';
    fillRoundRect(
      ctx,
      MARGIN,
      builder.y,
      CONTENT_W,
      cardH,
      14,
      '#0e1814',
      isAmber ? 'rgba(245, 158, 11, 0.45)' : 'rgba(16, 185, 129, 0.45)',
      1.2
    );

    drawPlayerThumb(
      ctx,
      MARGIN + 14,
      builder.y + 11,
      82,
      player,
      playerImg ?? defaultAvatarImg,
      team.accent,
      !playerImg && Boolean(defaultAvatarImg)
    );

    const px = MARGIN + 112;
    drawText(ctx, player.name, px, builder.y + 28, {
      font: `700 24px ${FONT_UI}`,
      color: '#ffffff',
      maxWidth: CONTENT_W - 210,
    });
    drawText(
      ctx,
      `${t.ageLabel} ${formatLocalizedNumber(player.age, lang)}  ·  ${t.jerseyLabel}: #${formatLocalizedNumber(player.jerseyNumber, lang)}  ·  ${player.role}`,
      px,
      builder.y + 56,
      {
        font: `700 13.5px ${FONT_UI}`,
        color: '#6ee7b7',
        maxWidth: CONTENT_W - 210,
      }
    );
    drawText(
      ctx,
      `${player.battingStyle}${player.bowlingStyle !== 'None' ? `  ·  ${player.bowlingStyle}` : ''}`,
      px,
      builder.y + 79,
      {
        font: `600 12.5px ${FONT_UI}`,
        color: '#cbd5e1',
        maxWidth: CONTENT_W - 210,
      }
    );

    drawTeamShield(
      ctx,
      PAGE_W - MARGIN - 72,
      builder.y + 23,
      58,
      team.shortName,
      team.accent
    );

    builder.y += cardH + 10;
  }

  // Role-Tailored KPI Strip
  const dismissalsCount = Math.max(0, totals.inningsBatted - totals.notOuts);
  const batAvg =
    totals.inningsBatted === 0
      ? '0.0'
      : dismissalsCount === 0
      ? `${totals.runs}.0*`
      : (totals.runs / dismissalsCount).toFixed(1);
  const batSr = calculateStrikeRate(totals.runs, totals.balls);
  const bowlEco = calculateEconomy(totals.runsConceded, totals.ballsBowled);
  const bestBowlText =
    totals.ballsBowled > 0
      ? `${formatLocalizedNumber(totals.bestBowlingWickets, lang)}/${formatLocalizedNumber(totals.bestBowlingRuns, lang)}`
      : '--';
  const highScoreText = `${formatLocalizedNumber(totals.highest, lang)}${totals.highestNotOut && totals.inningsBatted > 0 ? '*' : ''}`;

  let kpis: { label: string; value: string; sub: string; color: string }[];
  if (player.role === 'Bowler') {
    kpis = [
      {
        label: t.wicketsLabel,
        value: formatLocalizedNumber(totals.wickets, lang),
        sub: `${t.bestBowlingLabel}: ${bestBowlText}`,
        color: '#fbbf24',
      },
      {
        label: t.economyLabel,
        value: formatLocalizedNumber(bowlEco, lang),
        sub: `${formatOversNum(totals.ballsBowled, lang)} ${t.oversUnit} · ${formatLocalizedNumber(totals.maidens, lang)}M`,
        color: '#34d399',
      },
      {
        label: t.runsBallsLabel,
        value: formatLocalizedNumber(totals.runs, lang),
        sub: `${formatLocalizedNumber(totals.balls, lang)}b · ${t.highestLabel} ${highScoreText}`,
        color: '#ffffff',
      },
      {
        label: `${t.catchesLabel} / ${t.runOutsLabel}`,
        value: formatLocalizedNumber(totals.catches + totals.runOuts, lang),
        sub: `${formatLocalizedNumber(totals.matches, lang)} ${getMatchesWord(totals.matches, t)}`,
        color: '#38bdf8',
      },
    ];
  } else if (player.role === 'Wicket-keeper') {
    kpis = [
      {
        label: t.runsBallsLabel,
        value: formatLocalizedNumber(totals.runs, lang),
        sub: `${t.highestLabel} ${highScoreText} · ${t.battingAvgLabel} ${formatLocalizedNumber(batAvg, lang)}`,
        color: '#34d399',
      },
      {
        label: t.strikeRateLabel,
        value: formatLocalizedNumber(batSr, lang),
        sub: `${formatLocalizedNumber(totals.fours, lang)}×4 · ${formatLocalizedNumber(totals.sixes, lang)}×6`,
        color: '#ffffff',
      },
      {
        label: t.dismissalsLabel,
        value: formatLocalizedNumber(totals.catches + totals.stumpings, lang),
        sub: `${formatLocalizedNumber(totals.catches, lang)} ${t.catchesLabel} · ${formatLocalizedNumber(totals.stumpings, lang)} ${t.stumpingsLabel}`,
        color: '#fbbf24',
      },
      {
        label: `${t.matchesLabel} / ${t.runOutsLabel}`,
        value: formatLocalizedNumber(totals.matches, lang),
        sub: `${formatLocalizedNumber(totals.runOuts, lang)} ${t.runOutsLabel}`,
        color: '#38bdf8',
      },
    ];
  } else if (player.role === 'All-rounder') {
    kpis = [
      {
        label: t.runsBallsLabel,
        value: formatLocalizedNumber(totals.runs, lang),
        sub: `${t.highestLabel} ${highScoreText} · SR ${formatLocalizedNumber(batSr, lang)}`,
        color: '#34d399',
      },
      {
        label: t.wicketsLabel,
        value: formatLocalizedNumber(totals.wickets, lang),
        sub: `${t.bestBowlingLabel} ${bestBowlText} · ECO ${formatLocalizedNumber(bowlEco, lang)}`,
        color: '#fbbf24',
      },
      {
        label: t.foursSixesLabel,
        value: `${formatLocalizedNumber(totals.fours, lang)} / ${formatLocalizedNumber(totals.sixes, lang)}`,
        sub: `${t.battingAvgLabel} ${formatLocalizedNumber(batAvg, lang)} · ${formatLocalizedNumber(totals.matches, lang)}M`,
        color: '#ffffff',
      },
      {
        label: `${t.catchesLabel} / ${t.runOutsLabel}`,
        value: formatLocalizedNumber(
          totals.catches + totals.runOuts + totals.stumpings,
          lang
        ),
        sub: `${formatOversNum(totals.ballsBowled, lang)} ${t.oversShortLabel} · ${formatLocalizedNumber(totals.maidens, lang)}M`,
        color: '#38bdf8',
      },
    ];
  } else {
    kpis = [
      {
        label: t.runsBallsLabel,
        value: formatLocalizedNumber(totals.runs, lang),
        sub: `${formatLocalizedNumber(totals.balls, lang)} ${t.ballsWord} · ${t.highestLabel} ${highScoreText}`,
        color: '#34d399',
      },
      {
        label: `${t.battingAvgLabel} / ${t.strikeRateLabel}`,
        value: formatLocalizedNumber(batAvg, lang),
        sub: `SR ${formatLocalizedNumber(batSr, lang)} · ${formatLocalizedNumber(totals.notOuts, lang)} NO`,
        color: '#ffffff',
      },
      {
        label: t.foursSixesLabel,
        value: `${formatLocalizedNumber(totals.fours, lang)} / ${formatLocalizedNumber(totals.sixes, lang)}`,
        sub: `${formatLocalizedNumber(totals.matches, lang)} ${getMatchesWord(totals.matches, t)}`,
        color: '#fbbf24',
      },
      {
        label: `${t.catchesLabel} / ${t.wicketsLabel}`,
        value: `${formatLocalizedNumber(totals.catches, lang)}C / ${formatLocalizedNumber(totals.wickets, lang)}W`,
        sub: `${formatLocalizedNumber(totals.runOuts, lang)} ${t.runOutsLabel}`,
        color: '#38bdf8',
      },
    ];
  }

  builder.ensureSpace(88);
  {
    const { ctx } = builder.current;
    const gap = 10;
    const boxW = (CONTENT_W - gap * 3) / 4;
    const boxH = 78;
    kpis.forEach((k, idx) => {
      const bx = MARGIN + idx * (boxW + gap);
      const by = builder.y;
      fillRoundRect(
        ctx,
        bx,
        by,
        boxW,
        boxH,
        10,
        '#111d18',
        'rgba(255,255,255,0.12)'
      );
      drawText(ctx, k.label, bx + 12, by + 18, {
        font: `700 11.5px ${FONT_UI}`,
        color: '#cbd5e1',
        maxWidth: boxW - 24,
      });
      drawText(ctx, k.value, bx + 12, by + 44, {
        font: `700 28px ${FONT_DISPLAY}`,
        color: k.color,
        maxWidth: boxW - 24,
      });
      drawText(ctx, k.sub, bx + 12, by + 65, {
        font: `600 10.5px ${FONT_MONO}`,
        color: '#cbd5e1',
        maxWidth: boxW - 24,
      });
    });
    builder.y += boxH + 10;
  }

  // Breakdown Table
  if (mode === 'match' || mode === 'overall') {
    const drawMatchTableHeader = () => {
      builder.ensureSpace(64);
      const { ctx } = builder.current;
      fillRoundRect(ctx, MARGIN, builder.y, CONTENT_W, 30, 7, '#15251f');
      drawText(
        ctx,
        mode === 'overall' ? t.matchByMatchTitle : t.matchWiseTab,
        MARGIN + 10,
        builder.y + 15,
        {
          font: `700 12px ${FONT_UI}`,
          color: '#6ee7b7',
        }
      );
      drawText(ctx, t.teamPlayedForCol, MARGIN + 286, builder.y + 15, {
        font: `700 11.5px ${FONT_MONO}`,
        color: '#cbd5e1',
        align: 'right',
      });
      drawText(ctx, t.opponentCol, MARGIN + 344, builder.y + 15, {
        font: `700 11.5px ${FONT_MONO}`,
        color: '#cbd5e1',
        align: 'right',
      });
      drawText(ctx, 'R (B)', MARGIN + 430, builder.y + 15, {
        font: `700 11.5px ${FONT_MONO}`,
        color: '#cbd5e1',
        align: 'right',
      });
      drawText(ctx, 'SR', MARGIN + 492, builder.y + 15, {
        font: `700 11.5px ${FONT_MONO}`,
        color: '#cbd5e1',
        align: 'right',
      });
      drawText(ctx, 'Bowl (O-R-W)', MARGIN + 610, builder.y + 15, {
        font: `700 11.5px ${FONT_MONO}`,
        color: '#cbd5e1',
        align: 'right',
      });
      drawText(ctx, 'Field / Res', MARGIN + CONTENT_W - 10, builder.y + 15, {
        font: `700 11.5px ${FONT_MONO}`,
        color: '#cbd5e1',
        align: 'right',
      });
      builder.y += 32;
    };

    drawMatchTableHeader();

    if (matchWise.length === 0) {
      builder.ensureSpace(48);
      const { ctx } = builder.current;
      fillRoundRect(ctx, MARGIN, builder.y, CONTENT_W, 42, 8, '#0f1814');
      drawText(ctx, t.noPlayerMatches, MARGIN + CONTENT_W / 2, builder.y + 21, {
        font: `600 13px ${FONT_UI}`,
        color: '#94a3b8',
        align: 'center',
      });
      builder.y += 50;
    } else {
      matchWise.forEach((m, idx) => {
        if (builder.y + 48 > BODY_MAX_Y) {
          builder.newPage(true);
          drawMatchTableHeader();
        }
        const { ctx } = builder.current;
        const rowBg = idx % 2 === 0 ? '#0b1310' : '#101a16';
        fillRoundRect(ctx, MARGIN, builder.y, CONTENT_W, 46, 6, rowBg);

        const dateLabel = formatDateLabel(m.createdAt, lang);
        drawText(ctx, m.matchTitle, MARGIN + 10, builder.y + 15, {
          font: `700 12.5px ${FONT_UI}`,
          color: '#ffffff',
          maxWidth: 220,
        });
        drawText(
          ctx,
          `${dateLabel}${m.resultText ? ` · ${m.resultText}` : ''}`,
          MARGIN + 10,
          builder.y + 32,
          {
            font: `500 10.5px ${FONT_UI}`,
            color: '#94a3b8',
            maxWidth: 220,
          }
        );

        drawText(
          ctx,
          `${m.playerTeamShort}${m.isCaptain ? ' (C)' : ''}`,
          MARGIN + 286,
          builder.y + 23,
          {
            font: `700 12px ${FONT_MONO}`,
            color: '#6ee7b7',
            align: 'right',
          }
        );
        drawText(ctx, m.opponentTeamShort, MARGIN + 344, builder.y + 23, {
          font: `600 12px ${FONT_MONO}`,
          color: '#cbd5e1',
          align: 'right',
        });

        const batTxt = m.batted
          ? `${formatLocalizedNumber(m.runs, lang)}${m.isOut ? '' : '*'} (${formatLocalizedNumber(m.balls, lang)})`
          : 'DNB';
        drawText(ctx, batTxt, MARGIN + 430, builder.y + 16, {
          font: `700 12.5px ${FONT_MONO}`,
          color: m.batted ? '#ffffff' : '#64748b',
          align: 'right',
        });
        if (m.batted) {
          drawText(
            ctx,
            `${formatLocalizedNumber(m.fours, lang)}×4 ${formatLocalizedNumber(m.sixes, lang)}×6`,
            MARGIN + 430,
            builder.y + 32,
            {
              font: `500 10px ${FONT_MONO}`,
              color: '#94a3b8',
              align: 'right',
            }
          );
        }
        drawText(
          ctx,
          m.batted
            ? formatLocalizedNumber(calculateStrikeRate(m.runs, m.balls), lang)
            : '--',
          MARGIN + 492,
          builder.y + 23,
          {
            font: `700 12px ${FONT_MONO}`,
            color: '#6ee7b7',
            align: 'right',
          }
        );
        const bowlTxt = m.bowled
          ? `${formatOversNum(m.ballsBowled, lang)}-${formatLocalizedNumber(m.runsConceded, lang)}-${formatLocalizedNumber(m.wickets, lang)}`
          : '--';
        drawText(ctx, bowlTxt, MARGIN + 610, builder.y + 16, {
          font: `700 12px ${FONT_MONO}`,
          color: m.bowled ? '#fcd34d' : '#64748b',
          align: 'right',
        });
        if (m.bowled) {
          drawText(
            ctx,
            `ECO ${formatLocalizedNumber(calculateEconomy(m.runsConceded, m.ballsBowled), lang)}`,
            MARGIN + 610,
            builder.y + 32,
            {
              font: `500 10px ${FONT_MONO}`,
              color: '#94a3b8',
              align: 'right',
            }
          );
        }

        const fieldParts: string[] = [];
        if (m.catches > 0) fieldParts.push(`${m.catches}C`);
        if (m.stumpings > 0) fieldParts.push(`${m.stumpings}ST`);
        if (m.runOuts > 0) fieldParts.push(`${m.runOuts}RO`);
        drawText(
          ctx,
          fieldParts.length > 0 ? fieldParts.join(' ') : '--',
          MARGIN + CONTENT_W - 10,
          builder.y + 16,
          {
            font: `600 11.5px ${FONT_MONO}`,
            color: fieldParts.length > 0 ? '#38bdf8' : '#64748b',
            align: 'right',
          }
        );
        drawText(
          ctx,
          m.status === 'completed'
            ? t.statusCompleted
            : m.status === 'live'
            ? t.statusLive
            : t.statusBreak,
          MARGIN + CONTENT_W - 10,
          builder.y + 32,
          {
            font: `600 9.5px ${FONT_UI}`,
            color: m.status === 'completed' ? '#34d399' : '#fbbf24',
            align: 'right',
          }
        );

        builder.y += 48;
      });
    }
  } else {
    // Tournament-wise Table
    const drawTourneyTableHeader = () => {
      builder.ensureSpace(64);
      const { ctx } = builder.current;
      fillRoundRect(ctx, MARGIN, builder.y, CONTENT_W, 30, 7, '#15251f');
      drawText(ctx, t.tournamentWiseTab, MARGIN + 10, builder.y + 15, {
        font: `700 12px ${FONT_UI}`,
        color: '#6ee7b7',
      });
      drawText(ctx, 'M', MARGIN + 282, builder.y + 15, {
        font: `700 12px ${FONT_MONO}`,
        color: '#cbd5e1',
        align: 'right',
      });
      drawText(ctx, 'Runs (HS)', MARGIN + 394, builder.y + 15, {
        font: `700 12px ${FONT_MONO}`,
        color: '#cbd5e1',
        align: 'right',
      });
      drawText(ctx, 'Avg / SR', MARGIN + 502, builder.y + 15, {
        font: `700 12px ${FONT_MONO}`,
        color: '#cbd5e1',
        align: 'right',
      });
      drawText(ctx, 'Wkts (ECO)', MARGIN + 628, builder.y + 15, {
        font: `700 12px ${FONT_MONO}`,
        color: '#cbd5e1',
        align: 'right',
      });
      drawText(ctx, 'Field', MARGIN + CONTENT_W - 10, builder.y + 15, {
        font: `700 12px ${FONT_MONO}`,
        color: '#cbd5e1',
        align: 'right',
      });
      builder.y += 32;
    };

    drawTourneyTableHeader();

    if (tournamentWise.length === 0) {
      builder.ensureSpace(48);
      const { ctx } = builder.current;
      fillRoundRect(ctx, MARGIN, builder.y, CONTENT_W, 42, 8, '#0f1814');
      drawText(ctx, t.noPlayerMatches, MARGIN + CONTENT_W / 2, builder.y + 21, {
        font: `600 13px ${FONT_UI}`,
        color: '#94a3b8',
        align: 'center',
      });
      builder.y += 50;
    } else {
      tournamentWise.forEach((tr, idx) => {
        if (builder.y + 44 > BODY_MAX_Y) {
          builder.newPage(true);
          drawTourneyTableHeader();
        }
        const { ctx } = builder.current;
        const rowBg = idx % 2 === 0 ? '#0b1310' : '#101a16';
        fillRoundRect(ctx, MARGIN, builder.y, CONTENT_W, 42, 6, rowBg);

        drawText(ctx, tr.tournamentName, MARGIN + 10, builder.y + 21, {
          font: `700 13.5px ${FONT_UI}`,
          color: '#ffffff',
          maxWidth: 240,
        });
        drawText(
          ctx,
          formatLocalizedNumber(tr.matches, lang),
          MARGIN + 282,
          builder.y + 21,
          {
            font: `700 13px ${FONT_MONO}`,
            color: '#e2e8f0',
            align: 'right',
          }
        );

        const hs = `${formatLocalizedNumber(tr.highest, lang)}${tr.highestNotOut && tr.inningsBatted > 0 ? '*' : ''}`;
        drawText(
          ctx,
          `${formatLocalizedNumber(tr.runs, lang)} (${hs})`,
          MARGIN + 394,
          builder.y + 21,
          {
            font: `700 12.5px ${FONT_MONO}`,
            color: '#ffffff',
            align: 'right',
          }
        );

        const outs = Math.max(0, tr.inningsBatted - tr.notOuts);
        const avg =
          tr.inningsBatted === 0
            ? '0.0'
            : outs === 0
            ? `${tr.runs}*`
            : (tr.runs / outs).toFixed(1);
        const sr = calculateStrikeRate(tr.runs, tr.balls);
        drawText(
          ctx,
          `${formatLocalizedNumber(avg, lang)} / ${formatLocalizedNumber(sr, lang)}`,
          MARGIN + 502,
          builder.y + 21,
          {
            font: `700 12px ${FONT_MONO}`,
            color: '#6ee7b7',
            align: 'right',
          }
        );

        const bowlStr =
          tr.ballsBowled > 0
            ? `${formatLocalizedNumber(tr.wickets, lang)}W (${formatLocalizedNumber(calculateEconomy(tr.runsConceded, tr.ballsBowled), lang)})`
            : '--';
        drawText(ctx, bowlStr, MARGIN + 628, builder.y + 21, {
          font: `700 12px ${FONT_MONO}`,
          color: tr.ballsBowled > 0 ? '#fcd34d' : '#64748b',
          align: 'right',
        });

        const fParts: string[] = [];
        if (tr.catches > 0) fParts.push(`${tr.catches}C`);
        if (tr.stumpings > 0) fParts.push(`${tr.stumpings}ST`);
        if (tr.runOuts > 0) fParts.push(`${tr.runOuts}RO`);
        drawText(
          ctx,
          fParts.length > 0 ? fParts.join(' ') : '--',
          MARGIN + CONTENT_W - 10,
          builder.y + 21,
          {
            font: `600 11.5px ${FONT_MONO}`,
            color: fParts.length > 0 ? '#38bdf8' : '#64748b',
            align: 'right',
          }
        );

        builder.y += 44;
      });
    }
  }

  // Visual Performance Chart
  const chartItems =
    mode === 'match' || mode === 'overall'
      ? matchWise.slice(0, 10).map((m) => ({
          label: `${m.playerTeamShort} v ${m.opponentTeamShort}`,
          runs: m.runs,
          wickets: m.wickets,
        }))
      : tournamentWise.slice(0, 8).map((tr) => ({
          label: tr.tournamentName,
          runs: tr.runs,
          wickets: tr.wickets,
        }));

  if (chartItems.length > 0) {
    const chartH = 140;
    builder.ensureSpace(chartH + 14);
    const { ctx } = builder.current;
    fillRoundRect(
      ctx,
      MARGIN,
      builder.y + 6,
      CONTENT_W,
      chartH,
      10,
      '#0d1713',
      'rgba(255,255,255,0.1)'
    );
    const perfWord = lang === 'bn' ? 'পারফরম্যান্স' : 'Performance';
    drawText(
      ctx,
      mode === 'match'
        ? `${t.matchWiseTab} ${perfWord}`
        : mode === 'overall'
        ? `${t.overallTab}${periodLabel ? ` (${periodLabel})` : ''} ${perfWord}`
        : `${t.tournamentWiseTab} ${perfWord}`,
      MARGIN + 14,
      builder.y + 24,
      {
        font: `700 13px ${FONT_UI}`,
        color: '#ffffff',
      }
    );

    const plotX = MARGIN + 18;
    const plotW = CONTENT_W - 36;
    const baseY = builder.y + chartH - 18;
    const maxBarH = 68;
    const maxVal = Math.max(20, ...chartItems.map((c) => c.runs));
    const slotW = plotW / chartItems.length;
    const barW = Math.min(36, Math.max(12, slotW - 12));

    chartItems.forEach((item, idx) => {
      const bx = plotX + idx * slotW + (slotW - barW) / 2;
      const bh = Math.max(4, Math.round((item.runs / maxVal) * maxBarH));
      const by = baseY - bh;
      fillRoundRect(ctx, bx, by, barW, bh, 4, '#10b981');
      drawText(
        ctx,
        formatLocalizedNumber(item.runs, lang),
        bx + barW / 2,
        by - 9,
        {
          font: `700 11px ${FONT_MONO}`,
          color: '#ffffff',
          align: 'center',
        }
      );
      if (item.wickets > 0) {
        fillRoundRect(ctx, bx + barW / 2 - 11, by - 28, 22, 14, 3, '#f59e0b');
        drawText(ctx, `${item.wickets}W`, bx + barW / 2, by - 21, {
          font: `700 9px ${FONT_MONO}`,
          color: '#04120c',
          align: 'center',
        });
      }
      drawText(ctx, item.label, bx + barW / 2, baseY + 11, {
        font: `600 10.5px ${FONT_UI}`,
        color: '#cbd5e1',
        align: 'center',
        maxWidth: slotW - 4,
      });
    });

    builder.y += chartH + 14;
  }

  const safeName = (player.name || 'player')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  const modeSuffix =
    mode === 'match'
      ? singleMatchId
        ? 'SingleMatch'
        : 'MatchWise'
      : mode === 'overall'
      ? `Overall-${period}`
      : 'TournamentWise';
  builder.savePdf(
    `MSI-Cricket-Zone-${safeName || 'Player'}-${modeSuffix}.pdf`
  );
}
