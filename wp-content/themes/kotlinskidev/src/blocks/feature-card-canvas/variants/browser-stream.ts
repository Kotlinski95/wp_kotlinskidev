import { clamp01, easeInOutCubic, easeOutCubic, staggerProgress } from "../easing";
import { mixRgb, rgba } from "../palette";
import type { DrawContext, FeatureCanvasPalette, Rect } from "../types";
import { dot, fillRounded, roundedRectPath } from "./shared";
import { liveWeight, seconds } from "./live";

type Layout = "desktop" | "mobile";

interface PageSection {
  height: number;
  draw: (ctx: CanvasRenderingContext2D, area: Rect, look: SectionLook) => void;
}

interface SectionLook {
  palette: FeatureCanvasPalette;
  reveal: number;
  accent: number;
  layout: Layout;
}

const SCROLL_STOPS = [0, 0.34, 0.68, 1, 0];
const STOP_SECONDS = 2.4;
const MOVE_SHARE = 0.42;

const block = (look: SectionLook, alpha = 0.75): string =>
  rgba(look.palette.line, alpha * (0.6 + 0.4 * look.reveal));

const outline = (
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  look: SectionLook,
  radius = 5
): void => {
  roundedRectPath(ctx, rect, radius);
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(look.palette.line, 0.45 + 0.55 * look.reveal);
  ctx.stroke();
};

const heroSection: PageSection = {
  height: 0.62,
  draw: (ctx, area, look) => {
    const desktop = look.layout === "desktop";
    const textW = desktop ? area.w * 0.5 : area.w;
    fillRounded(
      ctx,
      {
        x: area.x,
        y: area.y + area.h * 0.12,
        w: textW * (0.72 + 0.28 * look.reveal),
        h: area.h * 0.1,
      },
      3,
      rgba(look.palette.muted, 0.45 + 0.4 * look.reveal)
    );
    fillRounded(
      ctx,
      { x: area.x, y: area.y + area.h * 0.27, w: textW * 0.8, h: area.h * 0.07 },
      3,
      block(look)
    );
    fillRounded(
      ctx,
      { x: area.x, y: area.y + area.h * 0.38, w: textW * 0.62, h: area.h * 0.06 },
      3,
      block(look, 0.6)
    );
    const cta: Rect = {
      x: area.x,
      y: area.y + area.h * 0.52,
      w: desktop ? area.w * 0.16 : area.w * 0.42,
      h: area.h * 0.12,
    };
    const ctaColor = mixRgb(look.palette.strong, look.palette.accent, look.accent);
    fillRounded(ctx, cta, cta.h / 2, rgba(ctaColor, 0.4 + 0.5 * look.reveal));
    roundedRectPath(ctx, cta, cta.h / 2);
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(ctaColor, 0.6 + 0.4 * look.reveal);
    ctx.stroke();
    if (!desktop) {
      return;
    }
    const media: Rect = {
      x: area.x + area.w * 0.58,
      y: area.y + area.h * 0.06,
      w: area.w * 0.42,
      h: area.h * 0.7,
    };
    roundedRectPath(ctx, media, 6);
    ctx.fillStyle = rgba(look.palette.line, 0.3 + 0.3 * look.reveal);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(media.x, media.y + media.h);
    ctx.lineTo(media.x + media.w * 0.35, media.y + media.h * 0.45);
    ctx.lineTo(media.x + media.w * 0.6, media.y + media.h * 0.75);
    ctx.lineTo(media.x + media.w * 0.78, media.y + media.h * 0.55);
    ctx.lineTo(media.x + media.w, media.y + media.h);
    ctx.closePath();
    ctx.fillStyle = rgba(look.palette.muted, 0.14 + 0.18 * look.reveal);
    ctx.fill();
    dot(
      ctx,
      media.x + media.w * 0.76,
      media.y + media.h * 0.26,
      media.h * 0.08,
      rgba(look.palette.muted, 0.25 + 0.25 * look.reveal)
    );
    ctx.restore();
  },
};

const logosSection: PageSection = {
  height: 0.16,
  draw: (ctx, area, look) => {
    const count = look.layout === "desktop" ? 5 : 3;
    const gap = area.w / count;
    for (let index = 0; index < count; index += 1) {
      fillRounded(
        ctx,
        {
          x: area.x + gap * index + gap * 0.18,
          y: area.y + area.h * 0.35,
          w: gap * 0.64,
          h: area.h * 0.3,
        },
        3,
        block(look, 0.45)
      );
    }
  },
};

const cardsSection: PageSection = {
  height: 0.5,
  draw: (ctx, area, look) => {
    const desktop = look.layout === "desktop";
    const columns = desktop ? 3 : 1;
    const rows = desktop ? 1 : 2;
    const gap = area.w * 0.04;
    const cardW = (area.w - gap * (columns - 1)) / columns;
    const cardH = (area.h * 0.86 - gap * (rows - 1)) / rows;
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const card: Rect = {
          x: area.x + column * (cardW + gap),
          y: area.y + area.h * 0.07 + row * (cardH + gap),
          w: cardW,
          h: cardH,
        };
        outline(ctx, card, look);
        fillRounded(
          ctx,
          { x: card.x + 8, y: card.y + 8, w: Math.min(card.w * 0.3, 40), h: card.h * 0.18 },
          3,
          block(look, 0.6)
        );
        fillRounded(
          ctx,
          { x: card.x + 8, y: card.y + card.h * 0.5, w: card.w * 0.72, h: card.h * 0.09 },
          2,
          block(look, 0.5)
        );
        fillRounded(
          ctx,
          { x: card.x + 8, y: card.y + card.h * 0.68, w: card.w * 0.5, h: card.h * 0.09 },
          2,
          block(look, 0.4)
        );
      }
    }
  },
};

const quoteSection: PageSection = {
  height: 0.34,
  draw: (ctx, area, look) => {
    const band: Rect = { x: area.x, y: area.y + area.h * 0.1, w: area.w, h: area.h * 0.8 };
    fillRounded(ctx, band, 6, rgba(look.palette.line, 0.25 + 0.2 * look.reveal));
    fillRounded(
      ctx,
      { x: band.x + band.w * 0.2, y: band.y + band.h * 0.3, w: band.w * 0.6, h: band.h * 0.12 },
      3,
      block(look, 0.7)
    );
    fillRounded(
      ctx,
      { x: band.x + band.w * 0.3, y: band.y + band.h * 0.52, w: band.w * 0.4, h: band.h * 0.1 },
      3,
      block(look, 0.5)
    );
    dot(ctx, band.x + band.w / 2, band.y + band.h * 0.78, band.h * 0.07, block(look, 0.8));
  },
};

const footerSection: PageSection = {
  height: 0.3,
  draw: (ctx, area, look) => {
    ctx.beginPath();
    ctx.moveTo(area.x, area.y + area.h * 0.1);
    ctx.lineTo(area.x + area.w, area.y + area.h * 0.1);
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(look.palette.line, 0.8);
    ctx.stroke();
    const columns = look.layout === "desktop" ? 4 : 2;
    const colW = area.w / columns;
    for (let column = 0; column < columns; column += 1) {
      [0, 1, 2].forEach((line) => {
        fillRounded(
          ctx,
          {
            x: area.x + colW * column,
            y: area.y + area.h * (0.28 + line * 0.2),
            w: colW * (line === 0 ? 0.5 : 0.7),
            h: area.h * 0.08,
          },
          2,
          block(look, line === 0 ? 0.7 : 0.45)
        );
      });
    }
  },
};

const SECTIONS: readonly PageSection[] = [
  heroSection,
  logosSection,
  cardsSection,
  quoteSection,
  footerSection,
];

const pageLength = (viewportH: number): number =>
  SECTIONS.reduce((sum, section) => sum + section.height * viewportH, 0);

const scrollFraction = (elapsed: number, live: number): number => {
  if (live <= 0) {
    return 0;
  }
  const cycle = seconds(elapsed) / STOP_SECONDS;
  const index = Math.floor(cycle) % (SCROLL_STOPS.length - 1);
  const phase = clamp01((cycle - Math.floor(cycle)) / MOVE_SHARE);
  const from = SCROLL_STOPS[index];
  const to = SCROLL_STOPS[index + 1];
  return (from + (to - from) * easeInOutCubic(phase)) * live;
};

const drawScrollingPage = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  viewport: Rect,
  layout: Layout,
  progress: number,
  fraction: number
): void => {
  const contentH = viewport.h * (layout === "desktop" ? 1 : 0.78);
  const total = pageLength(contentH);
  const maxScroll = Math.max(0, total - viewport.h + 12);
  const offset = maxScroll * fraction;

  ctx.save();
  ctx.beginPath();
  ctx.rect(viewport.x - 2, viewport.y, viewport.w + 4, viewport.h);
  ctx.clip();
  let y = viewport.y - offset;
  SECTIONS.forEach((section, index) => {
    const h = section.height * contentH;
    if (y + h > viewport.y && y < viewport.y + viewport.h) {
      const reveal = easeOutCubic(staggerProgress(progress, Math.min(index, 3), 4, 0.55));
      section.draw(
        ctx,
        { x: viewport.x, y: y + h * 0.06, w: viewport.w, h: h * 0.88 },
        {
          palette,
          reveal,
          accent: clamp01(reveal * progress),
          layout,
        }
      );
    }
    y += h;
  });
  ctx.restore();

  if (maxScroll > 0 && fraction > 0) {
    const trackH = viewport.h;
    const thumbH = Math.max(12, trackH * (viewport.h / total));
    const thumbY = viewport.y + (trackH - thumbH) * fraction;
    fillRounded(
      ctx,
      { x: viewport.x + viewport.w + 4, y: thumbY, w: 2, h: thumbH },
      1,
      rgba(palette.muted, 0.35)
    );
  }
};

const drawDeviceFrame = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  rect: Rect,
  radius: number
): void => {
  roundedRectPath(ctx, rect, radius);
  ctx.fillStyle = rgba(palette.surface, 1);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(palette.strong, 0.55);
  ctx.stroke();
};

const drawBrowser = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  browser: Rect,
  progress: number,
  fraction: number
): void => {
  drawDeviceFrame(ctx, palette, browser, 8);
  const bar = Math.max(14, browser.h * 0.1);
  ctx.beginPath();
  ctx.moveTo(browser.x, browser.y + bar);
  ctx.lineTo(browser.x + browser.w, browser.y + bar);
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(palette.line, 0.9);
  ctx.stroke();
  [0, 1, 2].forEach((index) => {
    dot(ctx, browser.x + 10 + index * 8, browser.y + bar / 2, 2.2, rgba(palette.muted, 0.55));
  });
  fillRounded(
    ctx,
    { x: browser.x + 40, y: browser.y + bar * 0.28, w: browser.w * 0.38, h: bar * 0.44 },
    bar * 0.22,
    rgba(palette.line, 0.8)
  );

  const navH = browser.h * 0.08;
  const navY = browser.y + bar + 8;
  const inner = browser.w - 28;
  fillRounded(
    ctx,
    { x: browser.x + 14, y: navY + navH * 0.2, w: inner * 0.13, h: navH * 0.6 },
    3,
    rgba(palette.line, 0.9)
  );
  [0, 1, 2, 3].forEach((index) => {
    fillRounded(
      ctx,
      {
        x: browser.x + 14 + inner * (0.52 + index * 0.1),
        y: navY + navH * 0.35,
        w: inner * 0.07,
        h: navH * 0.3,
      },
      2,
      rgba(palette.line, 0.75)
    );
  });

  drawScrollingPage(
    ctx,
    palette,
    {
      x: browser.x + 14,
      y: navY + navH + 6,
      w: inner,
      h: browser.y + browser.h - (navY + navH + 6) - 10,
    },
    "desktop",
    progress,
    fraction
  );
};

const drawPhone = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  phone: Rect,
  progress: number,
  fraction: number
): void => {
  drawDeviceFrame(ctx, palette, phone, phone.w * 0.16);
  fillRounded(
    ctx,
    {
      x: phone.x + phone.w * 0.38,
      y: phone.y + phone.h * 0.035,
      w: phone.w * 0.24,
      h: phone.h * 0.025,
    },
    2,
    rgba(palette.line, 1)
  );
  const inner: Rect = {
    x: phone.x + phone.w * 0.12,
    y: phone.y + phone.h * 0.09,
    w: phone.w * 0.76,
    h: phone.h * 0.84,
  };
  fillRounded(
    ctx,
    { x: inner.x, y: inner.y, w: inner.w * 0.34, h: inner.h * 0.04 },
    2,
    rgba(palette.line, 0.9)
  );
  [0, 1, 2].forEach((line) => {
    fillRounded(
      ctx,
      { x: inner.x + inner.w - 12, y: inner.y + inner.h * 0.005 + line * 4, w: 12, h: 1.5 },
      1,
      rgba(palette.muted, 0.6)
    );
  });
  drawScrollingPage(
    ctx,
    palette,
    { x: inner.x, y: inner.y + inner.h * 0.08, w: inner.w, h: inner.h * 0.92 },
    "mobile",
    progress,
    fraction
  );
};

export const drawBrowserStream = ({
  ctx,
  width,
  height,
  elapsed = 0,
  progress,
  palette,
}: DrawContext): void => {
  ctx.clearRect(0, 0, width, height);
  const margin = Math.max(10, Math.min(width, height) * 0.08);
  const live = liveWeight(progress);
  const fraction = scrollFraction(elapsed, live);

  drawBrowser(
    ctx,
    palette,
    { x: margin, y: margin, w: width * 0.76 - margin, h: height - margin * 2 },
    progress,
    fraction
  );

  const phoneH = height * 0.66;
  const phoneW = phoneH * 0.5;
  const settle = easeOutCubic(progress);
  drawPhone(
    ctx,
    palette,
    {
      x: width - margin - phoneW,
      y: height - margin - phoneH + (1 - settle) * 10,
      w: phoneW,
      h: phoneH,
    },
    progress,
    scrollFraction(Math.max(0, elapsed - STOP_SECONDS * 400), live)
  );
};
