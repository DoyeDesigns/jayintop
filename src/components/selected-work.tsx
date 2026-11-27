"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ContentImage } from "@/components/content-image";
import { matchesWorkFilter, selectedWorkPath, workPath } from "@/lib/public-work";
import type { WorkItem } from "@/lib/work";

const tabClass =
  "relative z-10 inline-flex h-[42px] shrink-0 cursor-pointer items-center gap-[6.66px] rounded-tl-[8px] rounded-tr-[666px] rounded-br-[666px] rounded-bl-[8px] border-b-2 pt-[8px] pb-[8px] font-tanker text-[20px] leading-[1.2] font-normal tracking-normal whitespace-nowrap uppercase";

function placePill(row: HTMLElement | null, pill: HTMLElement | null, button?: HTMLElement | null) {
  if (!row || !pill) return;
  const target =
    button ?? (row.querySelector('[aria-pressed="true"]') as HTMLElement | null);
  if (!target) return;
  pill.style.width = `${target.offsetWidth}px`;
  pill.style.height = `${target.offsetHeight}px`;
  pill.style.transform = `translate3d(${target.offsetLeft}px, ${target.offsetTop}px, 0)`;
}

export function SelectedWork({
  items,
  filters = [],
  initialFilter = "",
}: {
  items: WorkItem[];
  filters?: { label: string; all?: boolean }[];
  initialFilter?: string;
}) {
  const router = useRouter();
  const options = filters.length ? filters : [{ label: "All", all: true }];
  const start =
    options.find((item) => item.label.toLowerCase() === initialFilter.trim().toLowerCase())
      ?.label ?? options[0].label;
  const [filter, setFilter] = useState(start);
  const [stuck, setStuck] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const firstFilter = useRef(true);
  const active = options.find((item) => item.label === filter) ?? options[0];
  const activeFilter = active.label;

  const selectFilter = (item: { label: string; all?: boolean }) => {
    setFilter(item.label);
    router.replace(selectedWorkPath(item), { scroll: false });
  };

  useEffect(() => {
    if (firstFilter.current) {
      firstFilter.current = false;
      return;
    }
    const list = listRef.current;
    const bar = barRef.current;
    if (!list || !bar) return;
    const nav = window.matchMedia("(min-width: 768px)").matches ? 84 : 93;
    const top = list.getBoundingClientRect().top + window.scrollY - nav - bar.offsetHeight;
    if (window.scrollY > top) {
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  }, [filter]);

  useLayoutEffect(() => {
    const row = tabsRef.current;
    if (!row) return;
    const place = () => placePill(row, pillRef.current);
    place();
    const observer = new ResizeObserver(place);
    observer.observe(row);
    return () => observer.disconnect();
  }, [filter, options.length]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setStuck(!entry.isIntersecting);
      },
      {
        rootMargin: window.matchMedia("(min-width: 768px)").matches
          ? "-84px 0px 0px 0px"
          : "-93px 0px 0px 0px",
      },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const visible = items.filter((item) =>
    matchesWorkFilter(item, active.label, Boolean(active.all)),
  );
  const logoGrid = !active.all && /logo/i.test(active.label);
  const useMenu = options.length > 4;

  return (
    <div>
      <div ref={sentinelRef} aria-hidden className="h-px" />
      <div
        ref={barRef}
        className={`sticky top-[93px] z-30 md:top-[84px] ${
          stuck
            ? "bg-[#131313] bg-[url('/backgrounds/default.svg')] bg-cover bg-fixed bg-center"
            : ""
        }`}
      >
        <div className="py-4">
          {useMenu ? <div className="relative md:hidden">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-10 w-full cursor-pointer items-center justify-between rounded-[4px] border border-[#D5D7DA] bg-brand px-3 py-2 font-tanker text-[20px] leading-[1.2] font-normal tracking-normal text-brand-white uppercase"
            >
              {activeFilter}
              <ChevronDown size={20} strokeWidth={1.75} />
            </button>
            {menuOpen ? (
              <>
                <button
                  type="button"
                  aria-label="Close project filters"
                  onClick={() => setMenuOpen(false)}
                  className="fixed inset-0 z-20 cursor-default"
                />
                <ul
                  role="listbox"
                  aria-label="Filter projects"
                  className="absolute top-[calc(100%+8px)] right-0 left-0 z-30 overflow-hidden rounded-[4px] border border-[#D5D7DA] bg-[#1A1A1A] py-1 px-3"
                >
                  {options.map((item) => {
                    const selected = filter === item.label;
                    return (
                      <li key={item.label}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            selectFilter(item);
                            setMenuOpen(false);
                          }}
                          className={`flex w-full cursor-pointer pr-3 py-2 text-left font-tanker text-[20px] leading-[1.2] font-normal tracking-normal uppercase ${
                            selected ? "text-brand" : "text-brand-white"
                          }`}
                        >
                          {item.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : null}
          </div> : null}

          <nav
            ref={tabsRef}
            aria-label="Filter projects"
            className={`${useMenu ? "hidden" : "flex"} relative flex-wrap justify-center gap-6 overflow-x-auto md:flex md:flex-nowrap md:justify-start`}
          >
            <span ref={pillRef} aria-hidden className="work-tab-pill" />
            {options.map((item) => {
              const selected = filter === item.label;
              return (
                <button
                  key={item.label}
                  type="button"
                  aria-pressed={selected}
                  onClick={(event) => {
                    placePill(tabsRef.current, pillRef.current, event.currentTarget);
                    selectFilter(item);
                  }}
                  className={`${tabClass} border-transparent px-[12px] text-brand-white`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div ref={listRef}>
      <div
        key={active.label}
        className={`work-fade ${
          logoGrid
            ? "mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6"
            : "mt-8 flex flex-col gap-12"
        }`}
      >
        {visible.map((item) => {
          const media = (
            <>
              <div
                className={`relative w-full overflow-hidden rounded-lg bg-[#1A1A1A] ${
                  logoGrid ? "aspect-square" : ""
                }`}
              >
                {logoGrid ? (
                  <ContentImage
                    src={item.imageMobile || item.image}
                    alt={item.title}
                    fill
                    sizes="33vw"
                    className="object-cover"
                  />
                ) : (
                  <>
                    <ContentImage
                      src={item.imageMobile || item.image}
                      alt=""
                      width={1280}
                      height={640}
                      sizes="370px"
                      className="motion-work-thumb block h-auto w-full md:hidden"
                    />
                    <ContentImage
                      src={item.image}
                      alt=""
                      width={1280}
                      height={640}
                      sizes="1200px"
                      className="motion-work-thumb hidden h-auto w-full md:block"
                    />
                    <span
                      aria-hidden
                      className="motion-work-overlay pointer-events-none absolute inset-0 hidden items-center justify-center bg-black/40 font-tanker text-[20px] uppercase tracking-normal text-brand-white md:flex"
                    >
                      View case study
                    </span>
                  </>
                )}
              </div>
              {logoGrid ? null : (
                <div className="mt-4 flex flex-col items-start gap-1 text-left md:flex-row md:items-end md:justify-between">
                  <h2 className="font-tanker md:text-[40px] text-[20px] leading-[1.2] font-normal tracking-normal text-brand-white uppercase">
                    {item.title}
                  </h2>
                </div>
              )}
            </>
          );

          return (
            <article key={item.id}>
              {logoGrid ? (
                media
              ) : (
                <Link
                  href={active.all ? workPath(item) : workPath(item, active.label)}
                  className="group block"
                >
                  {media}
                </Link>
              )}
            </article>
          );
        })}
      </div>
      </div>
    </div>
  );
}
