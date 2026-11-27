"use client";

import type { CSSProperties, ReactNode } from "react";
import { useInView } from "@/components/motion/in-view";
import { motionConfig } from "@/lib/motion";
import { plainRich, RichText } from "@/lib/rich-text";

export function TextReveal({
  text,
  highlight,
  as: Tag = "p",
  className,
  delay = 0,
}: {
  text: string;
  highlight?: string;
  as?: "p" | "h1" | "h2" | "h3";
  className?: string;
  delay?: number;
}) {
  const { ref, visible } = useInView<HTMLElement>(true);
  const lines = text.split("\n");
  const label = plainRich(text);

  return (
    <Tag
      ref={(node) => {
        ref.current = node;
      }}
      className={[className, visible ? "is-visible" : ""].filter(Boolean).join(" ")}
      aria-label={label}
      style={
        {
          "--motion-delay": `${delay * 1000}ms`,
          "--motion-duration": `${motionConfig.duration * 1000}ms`,
          "--motion-stagger": `${motionConfig.stagger * 1000}ms`,
        } as CSSProperties
      }
    >
      {lines.map((line, index) => (
        <span
          key={`${index}-${line.slice(0, 24)}`}
          className="motion-line"
          style={{ ["--stagger-i" as string]: index } as CSSProperties}
        >
          <span aria-hidden className="motion-line-inner">
            {line ? <RichText text={line} highlight={highlight} /> : "\u00A0"}
          </span>
        </span>
      ))}
    </Tag>
  );
}

export function TypeLine({
  text,
  className,
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const { ref, visible } = useInView<HTMLSpanElement>(true);

  return (
    <span
      ref={ref}
      className={["motion-line", visible ? "is-visible" : "", className]
        .filter(Boolean)
        .join(" ")}
      aria-label={text}
      style={
        {
          "--motion-delay": `${delay * 1000}ms`,
          "--motion-duration": `${motionConfig.durationFast * 1000}ms`,
        } as CSSProperties
      }
    >
      <span aria-hidden className="motion-line-inner">
        {text}
      </span>
    </span>
  );
}

export function ClipReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const { ref, visible } = useInView<HTMLDivElement>(true);

  return (
    <div
      ref={ref}
      className={["motion-clip", visible ? "is-visible" : "", className]
        .filter(Boolean)
        .join(" ")}
      style={
        {
          "--motion-delay": `${delay * 1000}ms`,
          "--motion-duration": `${motionConfig.durationSlow * 1000}ms`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
