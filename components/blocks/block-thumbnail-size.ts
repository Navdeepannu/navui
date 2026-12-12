/** Measure a script-free, same-origin thumbnail after its CSS and fonts settle. */
export function observeNaturalThumbnail(
  frame: HTMLIFrameElement,
  onHeight: (height: number) => void,
) {
  let disposeDocument = () => {};
  let disposed = false;
  function connect() {
    disposeDocument();
    const document = frame.contentDocument;
    const content = document?.querySelector<HTMLElement>(
      "[data-block-thumbnail][data-natural-size]",
    );
    // iframe load waits for linked stylesheets and initial images. Never measure
    // about:blank or an HTML document that is still arriving without its CSS.
    if (!document || document.readyState !== "complete" || !content) return;
    let active = true;
    let ready = false;
    let pending = 0;
    let previous = 0;
    function measure() {
      pending = 0;
      if (!active || !ready || !content) return;
      // The thumbnail CSS gives viewport-height blocks a stable desktop
      // reference. Measure the flow root, never body/viewport scrollHeight.
      const height = Math.ceil(content.getBoundingClientRect().height);
      if (height <= 0 || height === previous) return;
      previous = height;
      onHeight(height);
    }
    function schedule() {
      if (active && ready && !pending) pending = requestAnimationFrame(measure);
    }
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(schedule);
    observer?.observe(content);
    document.addEventListener("load", schedule, true);
    document.fonts?.addEventListener("loadingdone", schedule);
    void (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (!active) return;
      ready = true;
      schedule();
    });
    disposeDocument = () => {
      active = false;
      cancelAnimationFrame(pending);
      observer?.disconnect();
      document.removeEventListener("load", schedule, true);
      document.fonts?.removeEventListener("loadingdone", schedule);
    };
  }
  function load() {
    if (!disposed) connect();
  }
  frame.addEventListener("load", load);
  connect();
  return () => {
    disposed = true;
    frame.removeEventListener("load", load);
    disposeDocument();
  };
}
