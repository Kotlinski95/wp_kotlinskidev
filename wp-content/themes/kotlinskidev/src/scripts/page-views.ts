import { getScrollTop, onScroll as bindScroll } from "./utils";

interface PageViewAjaxConfig {
  restUrl?: string;
}

interface ConsentCategoriesEventDetail {
  categories?: string[];
}

interface PageViewTracker {
  postId: number;
  restUrl: string;
  statisticsConsentGranted: boolean;
  isTrackPending: boolean;
}

declare global {
  interface Window {
    kotlinskidev_ajax?: PageViewAjaxConfig;
  }
}

const DEFAULT_REST_URL = "/wp-json/kotlinskidev/v1/page-view";
const POST_ID_BODY_CLASS_PREFIXES = ["postid-", "page-id-"];
const POST_ID_BODY_CLASS_PATTERN = /^(postid-|page-id-)/;
const STATISTICS_CONSENT_CATEGORY = "statistics";
const CONSENT_CATEGORIES_EVENT = "cmplz_fire_categories";
const MIN_TIME_ON_PAGE_MS = 3000;
const MIN_SCROLL_TOP_PX = 100;
const FALLBACK_TRACK_DELAY_MS = 10000;

function parseId(value: string): number | null {
  const id = Number.parseInt(value, 10);
  return Number.isNaN(id) ? null : id;
}

function readPostId(): number | null {
  const metaTag = document.querySelector('meta[name="post-id"]') as HTMLMetaElement | null;
  if (metaTag && metaTag.content) {
    const metaId = parseId(metaTag.content);
    if (metaId !== null) {
      return metaId;
    }
  }

  for (const className of document.body.className.split(" ")) {
    if (POST_ID_BODY_CLASS_PREFIXES.some((prefix) => className.startsWith(prefix))) {
      const classId = parseId(className.replace(POST_ID_BODY_CLASS_PATTERN, ""));
      if (classId !== null) {
        return classId;
      }
    }
  }

  return null;
}

function buildStorageKey(postId: number): string {
  return `pv_${postId}_${new Date().toDateString()}`;
}

function postPageView(tracker: PageViewTracker): void {
  const body = new URLSearchParams({ post_id: tracker.postId.toString() });

  if (typeof navigator.sendBeacon === "function" && navigator.sendBeacon(tracker.restUrl, body)) {
    return;
  }

  void fetch(tracker.restUrl, {
    method: "POST",
    body,
    keepalive: true,
    credentials: "same-origin",
  }).catch(() => undefined);
}

function sendPageViewOncePerDay(tracker: PageViewTracker): void {
  const storageKey = buildStorageKey(tracker.postId);

  if (localStorage.getItem(storageKey)) {
    return;
  }

  localStorage.setItem(storageKey, "1");
  postPageView(tracker);
}

function trackPageViewWhenConsented(tracker: PageViewTracker): void {
  if (!tracker.statisticsConsentGranted) {
    tracker.isTrackPending = true;
    return;
  }
  sendPageViewOncePerDay(tracker);
}

function listenForStatisticsConsent(tracker: PageViewTracker): void {
  document.addEventListener(CONSENT_CATEGORIES_EVENT, (event) => {
    const detail = (event as CustomEvent<ConsentCategoriesEventDetail>).detail;
    const categories = detail?.categories ?? [];
    tracker.statisticsConsentGranted = categories.includes(STATISTICS_CONSENT_CATEGORY);

    if (tracker.statisticsConsentGranted && tracker.isTrackPending) {
      tracker.isTrackPending = false;
      sendPageViewOncePerDay(tracker);
    }
  });
}

function scheduleEngagementTracking(tracker: PageViewTracker): void {
  let hasScrolled = false;
  const startTime = Date.now();

  const trackIfEngaged = () => {
    const timeSpent = Date.now() - startTime;

    if (timeSpent >= MIN_TIME_ON_PAGE_MS || hasScrolled) {
      trackPageViewWhenConsented(tracker);
      removeScrollListener();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    }
  };

  const onScrollPastThreshold = () => {
    if (getScrollTop() > MIN_SCROLL_TOP_PX) {
      hasScrolled = true;
      trackIfEngaged();
    }
  };

  const onVisibilityChange = () => {
    if (document.hidden) {
      trackIfEngaged();
    }
  };

  const removeScrollListener = bindScroll(onScrollPastThreshold);
  document.addEventListener("visibilitychange", onVisibilityChange);

  setTimeout(trackIfEngaged, FALLBACK_TRACK_DELAY_MS);
}

function initPageViewTracking(): void {
  if (!window.kotlinskidev_ajax) {
    return;
  }

  const postId = readPostId();
  if (!postId) {
    return;
  }

  const tracker: PageViewTracker = {
    postId,
    restUrl: window.kotlinskidev_ajax?.restUrl || DEFAULT_REST_URL,
    statisticsConsentGranted: false,
    isTrackPending: false,
  };

  listenForStatisticsConsent(tracker);
  scheduleEngagementTracking(tracker);
}

initPageViewTracking();
