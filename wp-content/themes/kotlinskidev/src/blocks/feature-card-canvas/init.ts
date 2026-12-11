import "@utils/webpack-public-path";
import { mountFeatureCanvas, type FeatureCanvasHandle } from "./runtime";

const handles = new WeakMap<HTMLElement, FeatureCanvasHandle>();

const init = (): void => {
  const hosts = document.querySelectorAll<HTMLElement>(".kt-feature-canvas[data-variant]");
  if (hosts.length === 0 || !("IntersectionObserver" in window)) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const host = entry.target as HTMLElement;
        const existing = handles.get(host);
        if (existing) {
          existing.setVisible(entry.isIntersecting);
          return;
        }
        if (entry.isIntersecting) {
          handles.set(host, mountFeatureCanvas(host));
        }
      });
    },
    { rootMargin: "200px 0px" }
  );

  hosts.forEach((host) => observer.observe(host));
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
