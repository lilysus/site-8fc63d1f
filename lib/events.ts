// The site's one anonymous event helper (runtimePrivacy.analytics is
// "aggregate": counts only, no visitor id, no cookies). Every event is
// recorded into window.__shipsiteEvents (QA reads that) and fired to the
// Worker's funnel route, which stores it in D1 (shipsite_events) so the
// growth record can read the visit -> use -> result funnel.
type EventProps = Record<string, unknown>;

type FunnelEvent = { name: string; path: string; at: number; props?: EventProps };

declare global {
  interface Window {
    __shipsiteEvents?: FunnelEvent[];
    dataLayer?: { push: (entry: Record<string, unknown>) => void };
    plausible?: (name: string, options?: { props?: EventProps }) => void;
    clarity?: (action: string, key: string, value?: unknown) => void;
  }
}

let attemptId = "";

// In-memory id for this page load: the funnel groups one visitor's task
// events by it. Never stored in a cookie or storage.
export function attemptIdForLoad(): string {
  if (!attemptId) {
    attemptId = Math.random().toString(16).slice(2, 10) + Math.random().toString(16).slice(2, 10);
  }
  return attemptId;
}

function postToFunnel(name: string, props: EventProps) {
  const path = typeof location !== "undefined" ? location.pathname : "/";
  const body = JSON.stringify({ name, path, props });
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      if (navigator.sendBeacon("/api/_site/events", new Blob([body], { type: "application/json" }))) return;
    }
  } catch {
    // fall through to fetch
  }
  try {
    void fetch("/api/_site/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    })
      // keepalive needs the body released once the send is done.
      .then((response) => response.body?.cancel())
      .catch(() => {});
  } catch {
    // offline: the event is only lost, never retried into a flood
  }
}

// Forward to the owner's analytics platforms when their tags are loaded
// (production only; none are configured today, so this stays a no-op).
function forwardToAnalytics(name: string, props: EventProps) {
  if (typeof window === "undefined") return;
  try {
    window.dataLayer?.push({ event: name, ...props });
    window.plausible?.(name, { props });
    window.clarity?.("event", name);
  } catch {
    // a half-loaded tag must never break the tool
  }
}

export function track(name: string, props?: EventProps) {
  if (typeof window === "undefined") return;
  const event: FunnelEvent = { name, path: window.location.pathname, at: Date.now() };
  if (props) event.props = props;
  (window.__shipsiteEvents ??= []).push(event);
  forwardToAnalytics(name, props ?? {});
  postToFunnel(name, props ?? {});
}

// The visit step: one page_view per page open; entrance marks the visit's
// first page, which is what the growth record counts as a visit. Analytics
// mode is aggregate, so this is computed without keeping anything in the
// browser (no cookie, no sessionStorage, no localStorage): the referrer is
// empty or another host, and the page was not a reload.
export function trackPageView() {
  if (typeof window === "undefined") return;
  let entrance = true;
  try {
    let internalReferrer = false;
    if (document.referrer) {
      internalReferrer = new URL(document.referrer).host === window.location.host;
    }
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const reloaded = nav?.type === "reload";
    entrance = !internalReferrer && !reloaded;
  } catch {
    entrance = true;
  }
  track("page_view", { entrance });
}

// The tool funnel's task events (each carries this page load's attempt id):
// use = task_start, fired on every calculator press with retry counting the
// later presses; result = task_complete, counted exactly once per page-load
// attempt; task_error carries a short code, never the visitor's input or
// the error text. Extra props (tool, source) come from the tool itself.
export function trackTaskStart(retry: boolean, extra?: EventProps) {
  track("task_start", { attempt_id: attemptIdForLoad(), retry, ...extra });
}

let completeCounted = false;

export function trackTaskComplete(extra?: EventProps) {
  if (completeCounted) return;
  completeCounted = true;
  track("task_complete", { attempt_id: attemptIdForLoad(), ...extra });
}

export function trackTaskError(reason: string, extra?: EventProps) {
  track("task_error", { attempt_id: attemptIdForLoad(), reason, ...extra });
}
