"use client";

import type { CSSProperties, ReactNode } from "react";
import { useInView } from "@/components/motion/in-view";
import { motionConfig } from "@/lib/motion";

export function Reveal({
  children,
  className,
  delay = 0,
  y = motionConfig.revealY,
  duration = motionConfig.duration,
  once = true,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
  once?: boolean;
}) {
  const { ref, visible } = useInView<HTMLDivElement>(once);

  return (
    <div
      ref={ref}
      className={["motion-reveal", visible ? "is-visible" : "", className]
        .filter(Boolean)
        .join(" ")}
      style={
        {
          "--motion-delay": `${delay * 1000}ms`,
          "--motion-duration": `${duration * 1000}ms`,
          "--motion-y": `${y}px`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
