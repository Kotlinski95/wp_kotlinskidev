import { clamp01, easeOutCubic, staggerProgress } from "../easing";
import { mixRgb, rgba } from "../palette";
import type { DrawContext, FeatureCanvasPalette, Rect } from "../types";
import { dot, drawLabel, fillRounded, roundedRectPath } from "./shared";
import { liveWeight, seconds, wave } from "./live";

interface AssetRow {
  name: string;
  before: number;
  after: number;
  beforeKb: number;
  afterKb: number;
}

const ASSETS: readonly AssetRow[] = [
  { name: "IMG", before: 1, after: 0.16, beforeKb: 2400, afterKb: 310 },
  { name: "JS", before: 0.72, after: 0.28, beforeKb: 880, afterKb: 210 },
  { name: "CSS", before: 0.46, after: 0.14, beforeKb: 240, afterKb: 38 },
  { name: "FONT", before: 0.34, after: 0.12, beforeKb: 180, afterKb: 46 },
];

const LCP_FROM = 4.8;
const LCP_TO = 1.1;

const formatSize = (kb: number): string =>
  kb >= 1000 ? `${(kb / 1000).toFixed(1)} MB` : `${Math.round(kb)} kB`;

const AUDIT_SECONDS = 3.2;
const SCAN_SHARE = 0.7;
const SCORE_FROM = 41;
const SCORE_TO = 98;
const RING_START = Math.PI * 0.75;
const RING_SWEEP = Math.PI * 1.5;

const accentMix = (palette: FeatureCanvasPalette, t: number, alpha = 1): string =>
  rgba(mixRgb(palette.muted, palette.accent, clamp01(t)), alpha);

const drawBrowserFrame = (
  ctx: CanvasRenderingContext2D,
  frame: Rect,
  palette: FeatureCanvasPalette
): Rect => {
  roundedRectPath(ctx, frame, 8);
  ctx.fillStyle = rgba(palette.surface, 1);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(palette.strong, 0.55);
  ctx.stroke();

  const bar = Math.max(14, frame.h * 0.11);
  ctx.beginPath();
  ctx.moveTo(frame.x, frame.y + bar);
  ctx.lineTo(frame.x + frame.w, frame.y + bar);
  ctx.strokeStyle = rgba(palette.line, 0.9);
  ctx.stroke();

  [0, 1, 2].forEach((index) => {
    dot(ctx, frame.x + 10 + index * 8, frame.y + bar / 2, 2.2, rgba(palette.muted, 0.55));
  });
  fillRounded(
    ctx,
    { x: frame.x + 40, y: frame.y + bar * 0.28, w: frame.w * 0.42, h: bar * 0.44 },
    bar * 0.22,
    rgba(palette.line, 0.8)
  );

  return { x: frame.x + 12, y: frame.y + bar + 12, w: frame.w - 24, h: frame.h - bar - 24 };
};

const drawScoreRing = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  cx: number,
  cy: number,
  radius: number,
  progress: number,
  liveSeconds: number,
  live: number
): void => {
  const eased = easeOutCubic(progress);
  const audit = Math.floor(liveSeconds / AUDIT_SECONDS);
  const drift = live > 0 ? Math.round((wave(audit * 1.9) - 0.5) * 3) : 0;
  const score = Math.min(100, Math.round(SCORE_FROM + (SCORE_TO - SCORE_FROM) * eased) + drift);
  const fraction = score / 100;

  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(2.5, radius * 0.09);
  ctx.strokeStyle = rgba(palette.line, 1);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, RING_START, RING_START + RING_SWEEP);
  ctx.stroke();

  ctx.strokeStyle = accentMix(palette, eased);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, RING_START, RING_START + RING_SWEEP * fraction);
  ctx.stroke();

  const lcp = (LCP_FROM + (LCP_TO - LCP_FROM) * eased - drift * 0.05).toFixed(1);
  drawLabel(
    ctx,
    String(score),
    cx,
    cy - radius * 0.08,
    radius * 0.58,
    rgba(palette.muted, 0.75 + 0.25 * eased),
    "center",
    true
  );
  drawLabel(
    ctx,
    `LCP ${lcp}s`,
    cx,
    cy + radius * 0.5,
    radius * 0.2,
    rgba(palette.muted, 0.8),
    "center"
  );
};

const drawAssetRows = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  area: Rect,
  progress: number,
  liveSeconds: number,
  live: number
): void => {
  const rowHeight = area.h / ASSETS.length;
  const auditPhase = (liveSeconds % AUDIT_SECONDS) / AUDIT_SECONDS;
  const scanPosition = (auditPhase / SCAN_SHARE) * ASSETS.length;
  const scanning = live > 0 && auditPhase < SCAN_SHARE;
  if (scanning) {
    const bandY = area.y + rowHeight * Math.min(ASSETS.length - 1, Math.floor(scanPosition));
    fillRounded(
      ctx,
      { x: area.x - 6, y: bandY + 2, w: area.w + 12, h: rowHeight - 4 },
      4,
      rgba(palette.line, 0.35 * live)
    );
  }
  const labelWidth = Math.min(38, area.w * 0.2);
  const valueWidth = Math.max(48, Math.min(60, area.w * 0.3));
  const barArea = Math.max(8, area.w - labelWidth - valueWidth - 8);
  const thickness = Math.max(4, rowHeight * 0.26);

  ASSETS.forEach((asset, index) => {
    const t = easeOutCubic(staggerProgress(progress, index, ASSETS.length, 0.35));
    const y = area.y + rowHeight * index + rowHeight / 2;
    drawLabel(
      ctx,
      asset.name,
      area.x,
      y,
      Math.min(11, rowHeight * 0.34),
      rgba(palette.muted, 0.95)
    );

    const x = area.x + labelWidth;
    fillRounded(
      ctx,
      { x, y: y - thickness / 2, w: barArea, h: thickness },
      thickness / 2,
      rgba(palette.line, 0.7)
    );

    const ghost = barArea * asset.before;
    fillRounded(
      ctx,
      { x, y: y - thickness / 2, w: ghost, h: thickness },
      thickness / 2,
      rgba(palette.strong, 0.35 * (1 - t) + 0.1)
    );

    const scanDistance = scanning ? Math.abs(scanPosition - (index + 0.5)) : 1;
    const squeeze = live * Math.max(0, 1 - scanDistance) * 0.18;
    const width = barArea * (asset.before + (asset.after - asset.before) * t) * (1 - squeeze);
    fillRounded(
      ctx,
      { x, y: y - thickness / 2, w: Math.max(thickness, width), h: thickness },
      thickness / 2,
      rgba(palette.muted, 0.45 + 0.35 * t)
    );

    const kb = (asset.beforeKb + (asset.afterKb - asset.beforeKb) * t) * (1 - squeeze * 0.5);
    drawLabel(
      ctx,
      formatSize(kb),
      area.x + area.w,
      y,
      Math.min(10, rowHeight * 0.3),
      t > 0.98 ? accentMix(palette, 0.7, 0.9) : rgba(palette.muted, 0.8),
      "right"
    );
  });
};

export const drawDotImageStack = ({
  ctx,
  width,
  height,
  elapsed = 0,
  progress,
  palette,
}: DrawContext): void => {
  ctx.clearRect(0, 0, width, height);
  const live = liveWeight(progress);
  const liveSeconds = seconds(elapsed);
  const margin = Math.max(10, Math.min(width, height) * 0.08);
  const frame: Rect = { x: margin, y: margin, w: width - margin * 2, h: height - margin * 2 };
  const content = drawBrowserFrame(ctx, frame, palette);

  const ringRadius = Math.min(content.h * 0.36, content.w * 0.17);
  const ringCx = content.x + content.w - ringRadius - 6;
  const ringCy = content.y + content.h / 2;
  drawScoreRing(ctx, palette, ringCx, ringCy, ringRadius, progress, liveSeconds, live);

  ctx.beginPath();
  ctx.moveTo(ringCx - ringRadius - 16, content.y + 4);
  ctx.lineTo(ringCx - ringRadius - 16, content.y + content.h - 4);
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(palette.line, 0.9);
  ctx.stroke();

  drawAssetRows(
    ctx,
    palette,
    { x: content.x, y: content.y, w: ringCx - ringRadius - 30 - content.x, h: content.h },
    progress,
    liveSeconds,
    live
  );
};
