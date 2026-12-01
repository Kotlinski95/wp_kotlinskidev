import { clamp01, easeOutCubic, staggerProgress } from "../easing";
import { mixRgb, rgba } from "../palette";
import type { DrawContext, FeatureCanvasPalette, Rect } from "../types";
import { dot, drawLabel, fillRounded, roundedRectPath, strokeTick } from "./shared";
import { liveWeight, seconds, wave } from "./live";

interface Vital {
  name: string;
  from: number;
  to: number;
  unit: string;
  digits: number;
}

interface Request {
  start: number;
  length: number;
}

const VITALS: readonly Vital[] = [
  { name: "LCP", from: 4.6, to: 1.2, unit: "s", digits: 1 },
  { name: "INP", from: 480, to: 90, unit: "ms", digits: 0 },
  { name: "CLS", from: 0.31, to: 0.02, unit: "", digits: 2 },
];

const WATERFALL: ReadonlyArray<{ start: number; before: number; after: number }> = [
  { start: 0, before: 0.22, after: 0.14 },
  { start: 0.18, before: 0.34, after: 0.12 },
  { start: 0.22, before: 0.5, after: 0.18 },
  { start: 0.3, before: 0.42, after: 0.1 },
  { start: 0.5, before: 0.46, after: 0.14 },
  { start: 0.62, before: 0.36, after: 0.1 },
];

const SAMPLE_SECONDS = 1.4;
const HISTORY_MIN = 3;
const HISTORY_MAX = 18;
const REQUESTS_PER_SECOND = 0.9;
const LIVE_FINISH = 0.42;

const accentMix = (palette: FeatureCanvasPalette, t: number, alpha = 1): string =>
  rgba(mixRgb(palette.muted, palette.accent, clamp01(t)), alpha);

const sampleRatio = (vitalIndex: number, sample: number): number =>
  0.03 + 0.95 * Math.exp(-sample / 0.7) + 0.06 * (wave(sample * 1.7 + vitalIndex * 4) - 0.5);

const liveValue = (vital: Vital, vitalIndex: number, sample: number): number =>
  vital.to + (vital.from - vital.to) * clamp01(sampleRatio(vitalIndex, sample));

const REQUESTS_PER_LOAD = 6;

const generatedRequest = (id: number): Request => {
  const order = ((id % REQUESTS_PER_LOAD) + REQUESTS_PER_LOAD) % REQUESTS_PER_LOAD;
  return {
    start: 0.02 + order * 0.055 + 0.03 * wave(id * 1.37),
    length: 0.06 + 0.1 * wave(id * 2.11 + 3),
  };
};

const finishSeconds = (finish: number): number => 1.2 + ((finish - LIVE_FINISH) / 0.5) * 3.4;

const drawSparkline = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  area: Rect,
  vitalIndex: number,
  liveSeconds: number,
  live: number
): void => {
  const samples = liveSeconds / SAMPLE_SECONDS;
  const count = Math.min(HISTORY_MAX, HISTORY_MIN + samples);
  const first = Math.max(0, samples + HISTORY_MIN - HISTORY_MAX);
  const span = Math.max(1, count - 1);
  ctx.beginPath();
  for (let step = 0; step <= Math.ceil(span); step += 1) {
    const sample = first + Math.min(step, span);
    const ratio = clamp01(sampleRatio(vitalIndex, sample));
    const x = area.x + (area.w * Math.min(step, span)) / span;
    const y = area.y + area.h * (0.1 + 0.8 * (1 - ratio));
    if (step === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.lineWidth = 1;
  ctx.lineJoin = "round";
  ctx.strokeStyle = rgba(palette.muted, 0.55 * live);
  ctx.stroke();
  const lastRatio = clamp01(sampleRatio(vitalIndex, first + span));
  dot(
    ctx,
    area.x + area.w,
    area.y + area.h * (0.1 + 0.8 * (1 - lastRatio)),
    2,
    rgba(palette.muted, 0.9 * live)
  );
};

const drawBadge = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  badge: Rect,
  t: number
): void => {
  roundedRectPath(ctx, badge, badge.h / 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = t > 0.95 ? accentMix(palette, 0.85, 0.9) : rgba(palette.line, 1);
  ctx.stroke();
  ctx.lineCap = "round";
  if (t > 0.6) {
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = accentMix(palette, t);
    strokeTick(
      ctx,
      badge.x + badge.w / 2,
      badge.y + badge.h / 2,
      badge.h * 0.32,
      clamp01((t - 0.6) / 0.4)
    );
    return;
  }
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = rgba(palette.muted, 0.6 * (1 - t / 0.6));
  const cx = badge.x + badge.w / 2;
  const cy = badge.y + badge.h / 2;
  const r = badge.h * 0.18;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy - r);
  ctx.lineTo(cx + r, cy + r);
  ctx.moveTo(cx + r, cy - r);
  ctx.lineTo(cx - r, cy + r);
  ctx.stroke();
};

const drawVitals = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  area: Rect,
  progress: number,
  liveSeconds: number,
  live: number
): void => {
  const rowH = area.h / VITALS.length;
  const sample = Math.floor(liveSeconds / SAMPLE_SECONDS) + HISTORY_MIN - 1;
  VITALS.forEach((vital, index) => {
    const t = easeOutCubic(staggerProgress(progress, index, VITALS.length, 0.4));
    const y = area.y + rowH * index + rowH / 2;
    const size = Math.min(11, rowH * 0.3);
    drawLabel(ctx, vital.name, area.x, y, size, rgba(palette.muted, 0.95), "left", true);

    const introValue = vital.from + (vital.to - vital.from) * t;
    const value =
      live > 0 ? liveValue(vital, index, sample) * live + introValue * (1 - live) : introValue;
    drawLabel(
      ctx,
      `${value.toFixed(vital.digits)}${vital.unit}`,
      area.x + area.w * 0.42,
      y,
      size,
      rgba(palette.muted, 0.7 + 0.3 * t),
      "right"
    );

    const badgeSize = Math.min(rowH * 0.62, 22);
    const badge: Rect = {
      x: area.x + area.w - badgeSize,
      y: y - badgeSize / 2,
      w: badgeSize,
      h: badgeSize,
    };
    if (live > 0) {
      drawSparkline(
        ctx,
        palette,
        {
          x: area.x + area.w * 0.48,
          y: y - rowH * 0.22,
          w: badge.x - 8 - (area.x + area.w * 0.48),
          h: rowH * 0.44,
        },
        index,
        liveSeconds,
        live
      );
    }
    drawBadge(ctx, palette, badge, t);

    if (index < VITALS.length - 1) {
      ctx.beginPath();
      ctx.moveTo(area.x, area.y + rowH * (index + 1));
      ctx.lineTo(area.x + area.w, area.y + rowH * (index + 1));
      ctx.lineWidth = 1;
      ctx.strokeStyle = rgba(palette.line, 0.6);
      ctx.stroke();
    }
  });
};

const drawRequestBar = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  plot: Rect,
  y: number,
  thickness: number,
  request: Request,
  alpha: number
): void => {
  fillRounded(
    ctx,
    {
      x: plot.x + plot.w * request.start,
      y,
      w: Math.max(thickness, plot.w * request.length),
      h: thickness,
    },
    thickness / 2,
    rgba(palette.muted, alpha)
  );
};

const drawWaterfall = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  area: Rect,
  progress: number,
  liveSeconds: number,
  live: number
): void => {
  drawLabel(
    ctx,
    "WATERFALL",
    area.x,
    area.y + 6,
    Math.min(8, area.h * 0.06),
    rgba(palette.muted, 0.7)
  );
  const plot: Rect = { x: area.x, y: area.y + 18, w: area.w, h: area.h - 30 };
  [0.25, 0.5, 0.75, 1].forEach((fraction) => {
    ctx.beginPath();
    ctx.moveTo(plot.x + plot.w * fraction, plot.y);
    ctx.lineTo(plot.x + plot.w * fraction, plot.y + plot.h);
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(palette.line, 0.45);
    ctx.stroke();
  });

  const eased = easeOutCubic(progress);
  const rowH = plot.h / WATERFALL.length;
  const thickness = Math.max(3, rowH * 0.42);

  ctx.save();
  ctx.beginPath();
  ctx.rect(plot.x - 2, plot.y, plot.w + 4, plot.h);
  ctx.clip();
  if (live < 1) {
    WATERFALL.forEach((request, index) => {
      drawRequestBar(
        ctx,
        palette,
        plot,
        plot.y + rowH * index + rowH / 2 - thickness / 2,
        thickness,
        {
          start: request.start * (1 - 0.55 * eased),
          length: request.before + (request.after - request.before) * eased,
        },
        (0.35 + 0.25 * eased) * (1 - live)
      );
    });
  }
  if (live > 0) {
    const position = liveSeconds * REQUESTS_PER_SECOND;
    const base = Math.floor(position);
    const offset = position - base;
    for (let index = 0; index <= WATERFALL.length; index += 1) {
      const id = base + index;
      const y = plot.y + rowH * (index - offset) + rowH / 2 - thickness / 2;
      const entering = index === WATERFALL.length ? clamp01(1 - offset * 3) : 0;
      const grow = index === WATERFALL.length ? easeOutCubic(clamp01(offset * 2.5)) : 1;
      const request = generatedRequest(id);
      drawRequestBar(
        ctx,
        palette,
        plot,
        y,
        thickness,
        { start: request.start, length: request.length * grow },
        0.55 * live * (1 - entering * 0.6)
      );
    }
  }
  ctx.restore();

  const introFinish = 0.92 - 0.5 * eased;
  const finish =
    introFinish * (1 - live) + (LIVE_FINISH + 0.02 * Math.sin(liveSeconds * 1.3)) * live;
  const markerX = plot.x + plot.w * finish;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(markerX, plot.y - 2);
  ctx.lineTo(markerX, plot.y + plot.h + 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = accentMix(palette, eased * 0.85, 0.85);
  ctx.stroke();
  ctx.setLineDash([]);
  drawLabel(
    ctx,
    `${finishSeconds(finish).toFixed(1)}s`,
    markerX + 4,
    plot.y + plot.h + 8,
    Math.min(9, area.h * 0.07),
    rgba(palette.muted, 0.85),
    "left"
  );
};

export const drawChartGrowth = ({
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
  const report: Rect = { x: margin, y: margin, w: width - margin * 2, h: height - margin * 2 };
  roundedRectPath(ctx, report, 8);
  ctx.fillStyle = rgba(palette.surface, 1);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(palette.strong, 0.55);
  ctx.stroke();

  const header = Math.max(16, report.h * 0.12);
  fillRounded(
    ctx,
    { x: report.x + 14, y: report.y + header * 0.35, w: report.w * 0.22, h: header * 0.35 },
    3,
    rgba(palette.muted, 0.5)
  );
  const monitoring = live > 0 ? 0.5 + 0.5 * Math.sin(liveSeconds * 3) : 0;
  dot(
    ctx,
    report.x + report.w - 14 - 92,
    report.y + header * 0.52,
    2.5,
    rgba(palette.muted, 0.35 + 0.5 * monitoring * live)
  );
  drawLabel(
    ctx,
    "CORE WEB VITALS",
    report.x + report.w - 14,
    report.y + header * 0.52,
    Math.min(8, header * 0.4),
    rgba(palette.muted, 0.7),
    "right"
  );
  ctx.beginPath();
  ctx.moveTo(report.x, report.y + header);
  ctx.lineTo(report.x + report.w, report.y + header);
  ctx.strokeStyle = rgba(palette.line, 0.9);
  ctx.stroke();

  const body: Rect = {
    x: report.x + 14,
    y: report.y + header + 10,
    w: report.w - 28,
    h: report.h - header - 20,
  };
  drawVitals(
    ctx,
    palette,
    { x: body.x, y: body.y, w: body.w * 0.48, h: body.h },
    progress,
    liveSeconds,
    live
  );

  ctx.beginPath();
  ctx.moveTo(body.x + body.w * 0.53, body.y);
  ctx.lineTo(body.x + body.w * 0.53, body.y + body.h);
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(palette.line, 0.9);
  ctx.stroke();

  drawWaterfall(
    ctx,
    palette,
    { x: body.x + body.w * 0.58, y: body.y, w: body.w * 0.42, h: body.h },
    progress,
    liveSeconds,
    live
  );
};
