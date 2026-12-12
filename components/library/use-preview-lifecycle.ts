"use client";

import { useEffect, useRef, useState } from "react";

export function usePreviewLifecycle() {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [nearby, setNearby] = useState(false);

  function load() {
    setMounted(true);
    setNearby(true);
  }

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      const job = requestAnimationFrame(load);
      return () => cancelAnimationFrame(job);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setNearby(entry.isIntersecting);
        // Visibility may pause work, but must never reset the mounted subtree.
        if (entry.isIntersecting) setMounted(true);
      },
      {
        root: element.closest("[data-application-scroll]"),
        rootMargin: "300px 0px",
      },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, mounted, nearby, load };
}
