import { BAND_THRESHOLDS, bandRootMargin, readInViewBandConfig } from "@utils/in-view-band";
import { applyTarget } from "./animation-loop";
import type { CanvasInstance } from "./canvas-instance";
import type { FeatureCanvasTrigger } from "./types";
import { IN_VIEW_HOVER_SELECTOR } from "../../scripts/in-view-hover-selector";
import { isEligible } from "../../scripts/in-view-hover/eligibility";

const IN_VIEW_THRESHOLD = 0.4;
const HOVER_NONE_QUERY = "(hover: none)";
const CARD_HIGHLIGHT_CLASS = "is-in-view-hover";

export interface InputBindingOptions {
  host: HTMLElement;
  trigger: FeatureCanvasTrigger;
  touchAutoplay: boolean;
}

type Cleanup = () => void;

const HOVER_FOCUS_EVENT_TARGETS: ReadonlyArray<readonly [string, number]> = [
  ["mouseenter", 1],
  ["mouseleave", 0],
  ["focusin", 1],
  ["focusout", 0],
];

const bindHoverAndFocus = (instance: CanvasInstance, hoverTarget: Element): Cleanup[] =>
  HOVER_FOCUS_EVENT_TARGETS.map(([type, target]) => {
    const handler = (): void => applyTarget(instance, target);
    hoverTarget.addEventListener(type, handler);
    return () => hoverTarget.removeEventListener(type, handler);
  });

const bindInViewTrigger = (
  instance: CanvasInstance,
  options: InputBindingOptions,
  touchOnly: boolean
): Cleanup[] => {
  if (typeof IntersectionObserver === "undefined") {
    applyTarget(instance, 1);
    return [];
  }
  const bandConfig = readInViewBandConfig();
  const useBand = touchOnly && options.touchAutoplay && bandConfig.enabled;
  const viewObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          applyTarget(instance, 1);
          return;
        }
        instance.progress = 0;
        instance.target = 0;
      });
    },
    useBand
      ? { rootMargin: bandRootMargin(bandConfig), threshold: BAND_THRESHOLDS }
      : { threshold: IN_VIEW_THRESHOLD }
  );
  viewObserver.observe(options.host);
  return [() => viewObserver.disconnect()];
};

let activeTouchInstance: CanvasInstance | null = null;

export const activateTouchInstance = (instance: CanvasInstance): void => {
  if (activeTouchInstance && activeTouchInstance !== instance) {
    applyTarget(activeTouchInstance, 0);
  }
  activeTouchInstance = instance;
  applyTarget(instance, 1);
};

export const deactivateTouchInstance = (instance: CanvasInstance): void => {
  if (activeTouchInstance === instance) {
    activeTouchInstance = null;
  }
  applyTarget(instance, 0);
};

export const resetActiveTouchInstance = (): void => {
  activeTouchInstance = null;
};

const followsCardHighlight = (hoverTarget: Element): boolean =>
  hoverTarget.matches(IN_VIEW_HOVER_SELECTOR) &&
  isEligible(hoverTarget, readInViewBandConfig().links);

const bindCardHighlight = (instance: CanvasInstance, hoverTarget: Element): Cleanup[] => {
  const sync = (): void => {
    if (hoverTarget.classList.contains(CARD_HIGHLIGHT_CLASS)) {
      activateTouchInstance(instance);
    } else {
      deactivateTouchInstance(instance);
    }
  };
  const classObserver = new MutationObserver(sync);
  classObserver.observe(hoverTarget, { attributes: true, attributeFilter: ["class"] });
  if (hoverTarget.classList.contains(CARD_HIGHLIGHT_CLASS)) {
    sync();
  }
  return [
    () => classObserver.disconnect(),
    () => {
      if (activeTouchInstance === instance) {
        activeTouchInstance = null;
      }
    },
  ];
};

const bindTouchCentreBand = (
  instance: CanvasInstance,
  hoverTarget: Element,
  touchAutoplay: boolean
): Cleanup[] => {
  const bandConfig = readInViewBandConfig();
  if (!touchAutoplay || !bandConfig.enabled || typeof IntersectionObserver === "undefined") {
    return [];
  }
  if (followsCardHighlight(hoverTarget)) {
    return bindCardHighlight(instance, hoverTarget);
  }
  const centreObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          activateTouchInstance(instance);
        }
      });
    },
    { rootMargin: bandRootMargin(bandConfig), threshold: BAND_THRESHOLDS }
  );
  const viewportObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          deactivateTouchInstance(instance);
        }
      });
    },
    { threshold: 0 }
  );
  centreObserver.observe(hoverTarget);
  viewportObserver.observe(hoverTarget);
  return [
    () => centreObserver.disconnect(),
    () => viewportObserver.disconnect(),
    () => {
      if (activeTouchInstance === instance) {
        activeTouchInstance = null;
      }
    },
  ];
};

export const bindInputToInstance = (
  instance: CanvasInstance,
  options: InputBindingOptions
): Cleanup => {
  const hoverTarget: Element =
    options.host.closest(".kt-feature-card") ??
    options.host.closest(".wp-block-group") ??
    options.host;
  let inputCleanups: Cleanup[] = [];

  const releaseInput = (): void => {
    inputCleanups.forEach((cleanup) => cleanup());
    inputCleanups = [];
  };

  const bindInput = (touchOnly: boolean): void => {
    releaseInput();
    applyTarget(instance, 0);
    if (options.trigger === "in-view") {
      inputCleanups = bindInViewTrigger(instance, options, touchOnly);
    } else if (!touchOnly) {
      inputCleanups = bindHoverAndFocus(instance, hoverTarget);
    } else {
      inputCleanups = bindTouchCentreBand(instance, hoverTarget, options.touchAutoplay);
    }
  };

  const hoverQuery = window.matchMedia(HOVER_NONE_QUERY);
  bindInput(hoverQuery.matches);
  const onHoverQueryChange = (event: MediaQueryListEvent): void => bindInput(event.matches);
  hoverQuery.addEventListener?.("change", onHoverQueryChange);

  return () => {
    hoverQuery.removeEventListener?.("change", onHoverQueryChange);
    releaseInput();
  };
};
