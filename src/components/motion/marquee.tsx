"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export function Marquee({
  children,
  className = "",
  speed = 36,
  direction = "rtl",
  pauseOnHover = true,
  gap = 0,
}: {
  children: ReactNode;
  className?: string;
  speed?: number;
  direction?: "rtl" | "ltr";
  pauseOnHover?: boolean;
  gap?: number;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const unitRef = useRef<HTMLDivElement>(null);
  const [repeat, setRepeat] = useState(2);

  useEffect(() => {
    const viewport = viewportRef.current;
    const unit = unitRef.current;
    if (!viewport || !unit) return;

    const measure = () => {
      const unitWidth = unit.getBoundingClientRect().width;
      const viewWidth = viewport.getBoundingClientRect().width;
      if (unitWidth <= 0 || viewWidth <= 0) return;
      const needed = Math.max(1, Math.ceil((viewWidth + 1) / unitWidth));
      setRepeat((current) => (current === needed ? current : needed));
    };

    measure();
    document.fonts?.ready.then(measure).catch(() => {});
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(unit);
    return () => observer.disconnect();
  }, [children, gap]);

  const copies = Array.from({ length: repeat }, (_, index) => index);
  const style = {
    "--marquee-duration": `${speed}s`,
    "--marquee-gap": `${gap}px`,
  } as CSSProperties;

  return (
    <div
      ref={viewportRef}
      className={`motion-marquee ${pauseOnHover ? "motion-marquee-pause" : ""} ${className}`}
    >
      <div
        className={`motion-marquee-track ${direction === "ltr" ? "motion-marquee-reverse" : ""}`}
        style={style}
      >
        <div className="motion-marquee-set">
          {copies.map((index) => (
            <div
              key={index}
              ref={index === 0 ? unitRef : undefined}
              className="motion-marquee-unit"
            >
              {children}
            </div>
          ))}
        </div>
        <div className="motion-marquee-set" aria-hidden>
          {copies.map((index) => (
            <div key={index} className="motion-marquee-unit">
              {children}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
