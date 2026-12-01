import { clamp01 } from "../easing";

const LIVE_FADE_START = 0.8;

export const liveWeight = (progress: number): number =>
  clamp01((progress - LIVE_FADE_START) / (1 - LIVE_FADE_START));

export const seconds = (time: number): number => time / 1000;

export const wave = (x: number): number =>
  0.5 + 0.25 * Math.sin(x * 1.3) + 0.15 * Math.sin(x * 2.7 + 1.1) + 0.1 * Math.sin(x * 5.3 + 2.3);

export const pulse = (t: number, period: number): number =>
  0.5 - 0.5 * Math.cos(((t % period) / period) * Math.PI * 2);
