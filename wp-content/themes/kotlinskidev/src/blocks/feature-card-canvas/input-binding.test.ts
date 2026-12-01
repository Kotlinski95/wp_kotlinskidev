import { applyTarget } from "./animation-loop";
import type { CanvasInstance } from "./canvas-instance";
import {
  activateTouchInstance,
  deactivateTouchInstance,
  resetActiveTouchInstance,
} from "./input-binding";

jest.mock("./animation-loop", () => ({ applyTarget: jest.fn() }));

const instance = (): CanvasInstance => ({}) as CanvasInstance;

describe("touch activation", () => {
  beforeEach(() => {
    resetActiveTouchInstance();
    (applyTarget as jest.Mock).mockClear();
  });

  it("plays the card that reaches the centre band", () => {
    const first = instance();
    activateTouchInstance(first);
    expect(applyTarget).toHaveBeenCalledWith(first, 1);
  });

  it("rewinds the previous card when the next one becomes active", () => {
    const first = instance();
    const second = instance();
    activateTouchInstance(first);
    activateTouchInstance(second);
    expect(applyTarget).toHaveBeenCalledWith(first, 0);
    expect(applyTarget).toHaveBeenLastCalledWith(second, 1);
  });

  it("does not rewind a card that re-enters the band while already active", () => {
    const first = instance();
    activateTouchInstance(first);
    activateTouchInstance(first);
    expect(applyTarget).not.toHaveBeenCalledWith(first, 0);
  });

  it("rewinds a card that leaves the viewport and frees the active slot", () => {
    const first = instance();
    const second = instance();
    activateTouchInstance(first);
    deactivateTouchInstance(first);
    expect(applyTarget).toHaveBeenLastCalledWith(first, 0);
    (applyTarget as jest.Mock).mockClear();
    activateTouchInstance(second);
    expect(applyTarget).toHaveBeenCalledTimes(1);
    expect(applyTarget).toHaveBeenCalledWith(second, 1);
  });
});
