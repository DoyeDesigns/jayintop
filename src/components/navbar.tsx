"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useMenu } from "@/components/menu";
import { FillLink } from "@/components/motion/fill-link";

const desktopLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Selected work", href: "/selected-work" },
  { label: "Resume", href: "/resume" },
];

function linkActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const { openMenu, covered, shown } = useMenu();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const away = hidden && !shown;

  useEffect(() => {
    setHidden(false);
    lastY.current = window.scrollY;
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    if (away) root.dataset.navHidden = "true";
    else delete root.dataset.navHidden;
    return () => {
      delete root.dataset.navHidden;
    };
  }, [away]);

  useEffect(() => {
    lastY.current = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY.current;
      lastY.current = y;
      setScrolled(y > 20);
      if (y <= 8) {
        setHidden(false);
        return;
      }
      if (delta > 6) setHidden(true);
      else if (delta < -6) setHidden(false);
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <header
        data-hidden={away ? "true" : undefined}
        className={`motion-nav-bar fixed inset-x-0 top-0 z-40 border-b border-[#C0C0C0] bg-[#131313] bg-[url('/backgrounds/default.svg')] bg-cover bg-fixed bg-center md:border-b-0 ${
          scrolled ? "shadow-[0_8px_24px_rgba(0,0,0,0.45)]" : ""
        } ${covered ? "invisible" : ""} ${away ? "pointer-events-none" : ""}`}
      >
        <div className="relative flex h-[93px] w-full items-center justify-between px-8 md:h-[84px] md:px-10">
          <Link href="/" className="relative z-10 flex items-center gap-3">
            <img
              src="/logo-orange.svg"
              alt="Jayintop"
              width={35}
              height={52}
              className="h-[52px] w-[35px] md:hidden"
            />
            <img
              src="/logo-white.svg"
              alt=""
              width={22}
              height={32}
              className="hidden h-8 w-[22px] md:block"
            />
            <span className="hidden font-inter text-[30px] leading-[31.47px] font-medium tracking-[-0.04em] text-brand-white uppercase md:inline">
              Jayintop
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="pointer-events-none absolute inset-x-0 top-1/2 hidden -translate-y-1/2 justify-center md:flex"
          >
            <ul className="pointer-events-auto flex items-center gap-8">
              {desktopLinks.map((item) => {
                const active = linkActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      data-active={active ? "true" : undefined}
                      className="motion-nav-link inline-flex items-center pb-2 font-bespoke text-[14px] leading-[1.5] font-normal tracking-normal text-brand-white uppercase"
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="relative z-10 hidden shrink-0 items-center md:flex">
            <FillLink
              href="/contact"
              className="inline-flex h-[52px] cursor-pointer items-center justify-center rounded-tl-[12px] rounded-bl-[12px] rounded-tr-[1000px] rounded-br-[1000px] bg-brand px-6 font-tanker text-[20px] leading-[1.2] font-normal tracking-normal whitespace-nowrap text-brand-white uppercase"
            >
              Work with me
            </FillLink>
          </div>

          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={false}
            aria-controls="site-menu"
            onClick={openMenu}
            className={`inline-flex h-[49px] cursor-pointer flex-col items-end justify-center gap-[6px] md:hidden ${
              covered ? "invisible" : ""
            }`}
          >
            <span className="h-[4px] w-[43px] bg-brand-white" />
            <span className="h-[4px] w-[43px] bg-brand-white" />
          </button>
        </div>
      </header>
      <div aria-hidden className="h-[93px] shrink-0 md:h-[84px]" />
    </>
  );
}
