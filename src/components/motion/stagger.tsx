"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { useInView } from "@/components/motion/in-view";
import { motionConfig } from "@/lib/motion";

export function Stagger({
  children,
  className,
  delay = 0,
  stagger = motionConfig.stagger,
  once = true,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  stagger?: number;
  once?: boolean;
}) {
  const { ref, visible } = useInView<HTMLDivElement>(once);

  return (
    <div
      ref={ref}
      className={["motion-stagger", visible ? "is-visible" : "", className]
        .filter(Boolean)
        .join(" ")}
      style={
        {
          "--motion-delay": `${delay * 1000}ms`,
          "--motion-stagger": `${stagger * 1000}ms`,
        } as CSSProperties
      }
    >
      {Children.map(children, (child, index) => {
        if (!isValidElement<{ style?: CSSProperties }>(child)) return child;
        return cloneElement(child as ReactElement<{ style?: CSSProperties }>, {
          style: {
            ...child.props.style,
            ["--stagger-i" as string]: index,
          },
        });
      })}
    </div>
  );
}

export function StaggerItem({
  children,
  className,
  style,
  y = motionConfig.revealY,
  duration = motionConfig.duration,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  y?: number;
  duration?: number;
}) {
  return (
    <div
      className={["motion-stagger-item", className].filter(Boolean).join(" ")}
      style={
        {
          ...style,
          "--motion-duration": `${duration * 1000}ms`,
          "--motion-y": `${y}px`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
