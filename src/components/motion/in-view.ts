"use client";

import { useLayoutEffect, useRef, useState } from "react";

export function useInView<T extends HTMLElement>(once = true) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) io.disconnect();
          return;
        }
        if (!once) setVisible(false);
      },
      { rootMargin: "0px 0px -8px 0px", threshold: 0 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [once]);

  return { ref, visible };
}
