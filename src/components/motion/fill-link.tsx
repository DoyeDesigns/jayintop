import Link from "next/link";
import type { ReactNode } from "react";

export function FillLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={`motion-fill-btn ${className}`}>
      {children}
    </Link>
  );
}
