"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

export function BlockThumbnail({
  path,
  title,
}: {
  path: string;
  title: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    if (!host.current) return;
    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "160px" },
    );
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={host} className="pointer-events-none absolute inset-0">
      {visible && (
        <iframe
          src={`${path}/${resolvedTheme === "dark" ? "dark" : "light"}`}
          title={`${title} thumbnail`}
          aria-hidden="true"
          tabIndex={-1}
          sandbox="allow-same-origin"
          loading="lazy"
          className="absolute top-0 left-0 h-[333.333%] w-[333.333%] origin-top-left scale-[0.3] border-0 bg-background"
        />
      )}
    </div>
  );
}
