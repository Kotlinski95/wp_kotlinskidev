import { clamp01, easeOutCubic, staggerProgress } from "../easing";
import { mixRgb, rgba } from "../palette";
import type { DrawContext, FeatureCanvasPalette, Rect } from "../types";
import { dot, drawLabel, fillRounded, roundedRectPath } from "./shared";
import { liveWeight, pulse, seconds, wave } from "./live";

const KPIS: ReadonlyArray<{ label: string; from: number; to: number; suffix: string }> = [
  { label: "USERS", from: 120, to: 1840, suffix: "" },
  { label: "ORDERS", from: 8, to: 312, suffix: "" },
  { label: "UPTIME", from: 97.1, to: 99.9, suffix: "%" },
];

const SERIES = [0.32, 0.4, 0.36, 0.5, 0.46, 0.6, 0.57, 0.72, 0.68, 0.84];
const TABLE_ROWS = 3;
const CHART_POINTS_PER_SECOND = 0.7;
const ROW_SECONDS = 2.6;
const USERS_PER_SECOND = 2.4;
const ORDERS_PER_SECOND = 0.35;

const liveSeriesValue = (position: number): number => 0.18 + 0.68 * wave(position * 0.32);

const accentMix = (palette: FeatureCanvasPalette, t: number, alpha = 1): string =>
  rgba(mixRgb(palette.muted, palette.accent, clamp01(t)), alpha);

const formatCount = (value: number): string =>
  value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(Math.round(value));

const formatKpi = (value: number, suffix: string): string =>
  suffix === "%" ? `${value.toFixed(1)}%` : formatCount(value);

const drawSidebar = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  side: Rect,
  progress: number
): void => {
  ctx.beginPath();
  ctx.moveTo(side.x + side.w, side.y);
  ctx.lineTo(side.x + side.w, side.y + side.h);
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(palette.line, 0.9);
  ctx.stroke();

  dot(ctx, side.x + side.w / 2, side.y + 16, 6, rgba(palette.muted, 0.6));
  const active = 1;
  [0, 1, 2, 3, 4].forEach((index) => {
    const y = side.y + 44 + index * 22;
    const isActive = index === active;
    if (isActive) {
      fillRounded(
        ctx,
        { x: side.x + 6, y: y - 8, w: side.w - 12, h: 16 },
        4,
        rgba(palette.line, 0.6 + 0.4 * progress)
      );
    }
    fillRounded(
      ctx,
      { x: side.x + side.w / 2 - 5, y: y - 3, w: 10, h: 6 },
      2,
      isActive ? accentMix(palette, progress, 0.9) : rgba(palette.muted, 0.45)
    );
  });
};

const drawKpis = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  area: Rect,
  progress: number,
  time: number,
  live: number
): void => {
  const elapsed = seconds(time) * live;
  const liveGain = [elapsed * USERS_PER_SECOND, elapsed * ORDERS_PER_SECOND, 0];
  const gap = area.w * 0.03;
  const tileW = (area.w - gap * 2) / KPIS.length;
  KPIS.forEach((kpi, index) => {
    const t = easeOutCubic(staggerProgress(progress, index, KPIS.length, 0.4));
    const tile: Rect = { x: area.x + index * (tileW + gap), y: area.y, w: tileW, h: area.h };
    roundedRectPath(ctx, tile, 5);
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(palette.line, 1);
    ctx.stroke();
    drawLabel(
      ctx,
      kpi.label,
      tile.x + 8,
      tile.y + tile.h * 0.3,
      Math.min(8, tile.h * 0.2),
      rgba(palette.muted, 0.75)
    );
    drawLabel(
      ctx,
      formatKpi(kpi.from + (kpi.to - kpi.from) * t + Math.floor(liveGain[index]), kpi.suffix),
      tile.x + 8,
      tile.y + tile.h * 0.68,
      Math.min(14, tile.h * 0.34),
      rgba(palette.muted, 0.7 + 0.3 * t),
      "left",
      true
    );
    const sparkX = tile.x + tile.w * 0.62;
    const sparkW = tile.w * 0.3;
    const sparkY = tile.y + tile.h * 0.62;
    const sparkH = tile.h * 0.26;
    ctx.beginPath();
    for (let step = 0; step <= 8; step += 1) {
      const value = wave(step * 0.8 + index * 3 + seconds(time) * 0.9 * live);
      const x = sparkX + (sparkW * step) / 8;
      const y = sparkY + sparkH * (1 - value) * t;
      if (step === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(palette.muted, 0.25 + 0.3 * t);
    ctx.stroke();
  });
};

const drawChart = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  area: Rect,
  progress: number,
  time: number,
  live: number
): void => {
  roundedRectPath(ctx, area, 5);
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(palette.line, 1);
  ctx.stroke();

  const plot: Rect = { x: area.x + 10, y: area.y + 10, w: area.w - 20, h: area.h - 20 };
  [0.33, 0.66].forEach((fraction) => {
    ctx.beginPath();
    ctx.moveTo(plot.x, plot.y + plot.h * fraction);
    ctx.lineTo(plot.x + plot.w, plot.y + plot.h * fraction);
    ctx.strokeStyle = rgba(palette.line, 0.6);
    ctx.stroke();
  });

  const visible = Math.max(2, Math.round(2 + (SERIES.length - 2) * easeOutCubic(progress)));
  const step = plot.w / (SERIES.length - 1);
  const position = seconds(time) * CHART_POINTS_PER_SECOND * live;
  const shift = (position % 1) * live;
  const base = Math.floor(position);
  const count = live > 0 ? SERIES.length + 1 : visible;
  const points = Array.from({ length: count }, (_, index) => {
    const staticValue = SERIES[Math.min(index, SERIES.length - 1)];
    const liveValue = liveSeriesValue(base + index);
    return {
      x: plot.x + step * (index - shift),
      y: plot.y + plot.h * (1 - (staticValue * (1 - live) + liveValue * live)),
    };
  });

  ctx.save();
  ctx.beginPath();
  ctx.rect(plot.x, area.y, plot.w, area.h);
  ctx.clip();

  ctx.beginPath();
  points.forEach((point, index) =>
    index === 0 ? ctx.moveTo(point.x, point.y) : ctx.lineTo(point.x, point.y)
  );
  ctx.lineTo(points[points.length - 1].x, plot.y + plot.h);
  ctx.lineTo(points[0].x, plot.y + plot.h);
  ctx.closePath();
  ctx.fillStyle = rgba(palette.muted, 0.08 + 0.06 * progress);
  ctx.fill();

  ctx.beginPath();
  points.forEach((point, index) =>
    index === 0 ? ctx.moveTo(point.x, point.y) : ctx.lineTo(point.x, point.y)
  );
  ctx.lineWidth = 1.75;
  ctx.lineJoin = "round";
  ctx.strokeStyle = accentMix(palette, progress);
  ctx.stroke();

  ctx.restore();

  const headIndex = live > 0 ? SERIES.length - 1 : points.length - 1;
  const head = points[headIndex];
  const next = points[Math.min(headIndex + 1, points.length - 1)];
  const headX = live > 0 ? plot.x + plot.w : head.x;
  const headY = live > 0 ? head.y + (next.y - head.y) * shift : head.y;
  const glow = pulse(seconds(time), 1.6) * live;
  if (glow > 0) {
    dot(ctx, headX, headY, 3 + 4 * glow, accentMix(palette, progress, 0.18 * (1 - glow * 0.5)));
  }
  dot(ctx, headX, headY, 3, accentMix(palette, progress));
};

const drawTable = (
  ctx: CanvasRenderingContext2D,
  palette: FeatureCanvasPalette,
  area: Rect,
  progress: number,
  time: number,
  live: number
): void => {
  const rowH = area.h / TABLE_ROWS;
  const cycle = live > 0 ? seconds(time) / ROW_SECONDS : 0;
  const slide = live > 0 ? easeOutCubic(Math.min(1, (cycle % 1) / 0.35)) : 1;
  ctx.save();
  ctx.beginPath();
  ctx.rect(area.x - 2, area.y - 2, area.w + 4, area.h + 4);
  ctx.clip();
  for (let index = live > 0 ? -1 : 0; index < TABLE_ROWS; index += 1) {
    const t = index < 0 ? slide : easeOutCubic(staggerProgress(progress, index, TABLE_ROWS, 0.5));
    const y = area.y + rowH * (index + slide) + rowH / 2;
    dot(ctx, area.x + 6, y, 3, rgba(palette.muted, 0.35 + 0.35 * t));
    fillRounded(
      ctx,
      { x: area.x + 16, y: y - 2.5, w: area.w * 0.3, h: 5 },
      2,
      rgba(palette.line, 0.6 + 0.4 * t)
    );
    fillRounded(
      ctx,
      { x: area.x + area.w * 0.5, y: y - 2.5, w: area.w * 0.18, h: 5 },
      2,
      rgba(palette.line, 0.5 + 0.3 * t)
    );
    fillRounded(
      ctx,
      { x: area.x + area.w * 0.8, y: y - 4, w: area.w * 0.2, h: 8 },
      4,
      rgba(palette.line, 0.7 + 0.3 * t)
    );
    if (index < TABLE_ROWS - 1) {
      ctx.beginPath();
      ctx.moveTo(area.x, area.y + rowH * (index + 1));
      ctx.lineTo(area.x + area.w, area.y + rowH * (index + 1));
      ctx.lineWidth = 1;
      ctx.strokeStyle = rgba(palette.line, 0.6);
      ctx.stroke();
    }
  }
  ctx.restore();
};

export const drawNodeTree = ({
  ctx,
  width,
  height,
  elapsed = 0,
  progress,
  palette,
}: DrawContext): void => {
  const time = elapsed;
  const liveAmount = liveWeight(progress);
  ctx.clearRect(0, 0, width, height);
  const margin = Math.max(10, Math.min(width, height) * 0.08);
  const app: Rect = { x: margin, y: margin, w: width - margin * 2, h: height - margin * 2 };
  roundedRectPath(ctx, app, 8);
  ctx.fillStyle = rgba(palette.surface, 1);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(palette.strong, 0.55);
  ctx.stroke();

  const sideW = Math.max(34, app.w * 0.1);
  drawSidebar(ctx, palette, { x: app.x, y: app.y, w: sideW, h: app.h }, progress);

  const main: Rect = { x: app.x + sideW + 12, y: app.y + 12, w: app.w - sideW - 24, h: app.h - 24 };
  const topH = main.h * 0.1;
  fillRounded(
    ctx,
    { x: main.x, y: main.y, w: main.w * 0.28, h: topH * 0.6 },
    3,
    rgba(palette.muted, 0.5)
  );
  const live = liveAmount > 0 ? pulse(seconds(time), 1.4) : 1;
  dot(
    ctx,
    main.x + main.w - 34,
    main.y + topH * 0.3,
    3,
    accentMix(palette, progress, 0.5 + 0.5 * live * progress)
  );
  drawLabel(
    ctx,
    "API",
    main.x + main.w,
    main.y + topH * 0.3,
    Math.min(9, topH * 0.6),
    rgba(palette.muted, 0.8),
    "right"
  );

  const kpiH = main.h * 0.22;
  drawKpis(
    ctx,
    palette,
    { x: main.x, y: main.y + topH + 6, w: main.w, h: kpiH },
    progress,
    time,
    liveAmount
  );

  const lowerY = main.y + topH + kpiH + 14;
  const lowerH = main.y + main.h - lowerY;
  drawChart(
    ctx,
    palette,
    { x: main.x, y: lowerY, w: main.w * 0.56, h: lowerH },
    progress,
    time,
    liveAmount
  );
  drawTable(
    ctx,
    palette,
    { x: main.x + main.w * 0.6, y: lowerY + 4, w: main.w * 0.4, h: lowerH - 8 },
    progress,
    time,
    liveAmount
  );
};
