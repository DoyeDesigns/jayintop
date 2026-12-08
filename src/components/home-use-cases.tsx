"use client";

import Link from "next/link";
import { startTransition, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Reveal } from "@/components/motion/reveal";

export type HomeUseCase = {
  title: string;
  href: string;
  imageSrc: string;
  videoSrc?: string;
  brand: string;
  tag: string;
};

export type HomeCategory = {
  title: string;
  body: string;
  imageSrc: string;
  videoSrc?: string;
  tags: string[];
  corners: HomeUseCase[];
};

function art(label: string, hue: number): string {
  const h2 = (hue + 45) % 360;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="hsl(${hue},72%,56%)"/>` +
    `<stop offset="1" stop-color="hsl(${h2},78%,36%)"/></linearGradient></defs>` +
    `<rect width="400" height="400" fill="url(#g)"/>` +
    `<circle cx="300" cy="110" r="70" fill="hsl(${h2},90%,78%)" opacity=".35"/>` +
    `<circle cx="90" cy="150" r="34" fill="#fff" opacity=".12"/>` +
    `<path d="M0 330 Q120 250 220 310 T400 280 V400 H0Z" fill="#000" opacity=".18"/>` +
    `<text x="24" y="374" font-family="sans-serif" font-size="28" font-weight="700" fill="#fff" opacity=".9">${label}</text>` +
    `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function corner(title: string, brand: string, tag: string, hue: number): HomeUseCase {
  return { title, brand, tag, href: "#", imageSrc: art(title, hue) };
}

export const defaultCategories: HomeCategory[] = [
  {
    title: "Design",
    body: "Brand systems, layouts and visuals that feel intentional.",
    imageSrc: art("Design", 18),
    tags: ["Brand", "UI"],
    corners: [
      corner("Brand Identity", "Acme Co", "Logo", 200),
      corner("Packaging", "Nova", "Print", 280),
      corner("App Screens", "Flow", "UI", 150),
      corner("Posters", "Studio", "Print", 330),
    ],
  },
  {
    title: "Video",
    body: "Short-form edits and films made to hold attention.",
    imageSrc: art("Video", 210),
    tags: ["Edit", "Film"],
    corners: [
      corner("Launch Film", "Orbit", "Promo", 20),
      corner("Reels", "Pulse", "Social", 300),
      corner("Interviews", "Kite", "Doc", 170),
      corner("Ads", "Bolt", "Paid", 60),
    ],
  },
  {
    title: "Web",
    body: "Fast, accessible sites and landing pages that convert.",
    imageSrc: art("Web", 140),
    tags: ["Next.js", "Landing"],
    corners: [
      corner("Landing Page", "Lumen", "Site", 240),
      corner("Storefront", "Mart", "Shop", 10),
      corner("Dashboard", "Metric", "App", 190),
      corner("Portfolio", "Folio", "Site", 320),
    ],
  },
  {
    title: "Motion",
    body: "Interaction and animation that makes interfaces feel alive.",
    imageSrc: art("Motion", 320),
    tags: ["Animation"],
    corners: [
      corner("Micro-interactions", "Tap", "UI", 90),
      corner("Logo Sting", "Spark", "Brand", 260),
      corner("Explainers", "Clear", "Video", 40),
      corner("Transitions", "Glide", "UI", 200),
    ],
  },
];

const slots = [
  "absolute top-4 left-2 md:top-6 md:left-4 xl:top-10 xl:left-10",
  "absolute top-4 right-2 md:top-6 md:right-4 xl:top-10 xl:right-10",
  "absolute bottom-20 left-2 md:bottom-24 md:left-4 xl:bottom-10 xl:left-10",
  "absolute right-2 bottom-20 md:right-4 md:bottom-24 xl:right-10 xl:bottom-10",
];

const CARD_WIDTH_MIN = 7.5;
const CARD_WIDTH_MAX = 14;
const CARD_POS_MIN = 28;
const CARD_POS_MAX = 72;

const STACK_Y = 6;
const STACK_Z = 5;
const EXIT_Y = 14;
/** One card, front to back. A multi-tab jump plays this once per step. */
/** Lower = snappier, higher = floatier. */
const SMOOTH_TIME = 0.28;
/** Speed limit in cards per second. Keeps multi-tab jumps readable. */
const MAX_SPEED = 2.4;

function smoothDamp(
  current: number,
  target: number,
  vel: number,
  smoothTime: number,
  maxSpeed: number,
  dt: number,
): [number, number] {
  const omega = 2 / smoothTime;
  const x = omega * dt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);

  const maxChange = maxSpeed * smoothTime;
  const change = Math.max(-maxChange, Math.min(maxChange, current - target));
  const clampedTarget = current - change;

  const temp = (vel + omega * change) * dt;
  let nextVel = (vel - omega * temp) * exp;
  let out = clampedTarget + (change + temp) * exp;

  // Prevent overshooting the real target.
  if (target - current > 0 === out > target) {
    out = target;
    nextVel = 0;
  }
  return [out, nextVel];
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

export type DeckPose = {
  y: number;
  z: number;
  rot: number;
  scale: number;
  opacity: number;
  zIndex: number;
};

export function deckPose(index: number, pos: number, total: number): DeckPose {
  const last = total - 1;
  const d = mod(index - pos, total);

  if (d <= last) {
    return {
      y: -STACK_Y * d,
      z: -STACK_Z * d,
      rot: 0,
      scale: 1,
      opacity: 1,
      zIndex: total - Math.floor(d),
    };
  }

  const w = total - d;
  const backY = -STACK_Y * last;
  const backZ = -STACK_Z * last;

  if (w < 0.5) {
    const t = w * 2;
    const fade = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
    return {
      y: EXIT_Y * t,
      z: 0,
      rot: 0,
      scale: 1 + 0.08 * t,
      opacity: fade,
      zIndex: total + 1,
    };
  }

  const t = (w - 0.5) * 2;
  return {
    y: backY - EXIT_Y * (1 - t),
    z: backZ,
    rot: 0,
    scale: 1.08 - 0.08 * t,
    opacity: t,
    zIndex: 1,
  };
}

function paintCard(el: HTMLElement, pose: DeckPose) {
  el.style.zIndex = String(pose.zIndex);
  el.style.opacity = String(pose.opacity);
  el.style.transform = `translateX(-50%) translateY(${pose.y}rem) translateZ(${pose.z}rem) scaleY(${pose.scale})`;
  el.style.pointerEvents = pose.opacity < 0.5 ? "none" : "auto";
}

type CardPose = {
  top: number;
  left: number;
  width: number;
  tick: number;
};

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function randomPose(tick: number, band: "top" | "bottom"): CardPose {
  const top = band === "top" ? rand(CARD_POS_MIN, 44) : rand(56, CARD_POS_MAX);

  return {
    top,
    left: rand(CARD_POS_MIN, CARD_POS_MAX),
    width: rand(CARD_WIDTH_MIN, CARD_WIDTH_MAX),
    tick,
  };
}

function randomPoses(count: number, tick: number): CardPose[] {
  const poses = [
    randomPose(tick, "top"),
    randomPose(tick, "top"),
    randomPose(tick, "bottom"),
    randomPose(tick, "bottom"),
  ];
  return poses.slice(0, count);
}

const CORNER_GAP = 40;

function cornerBox(el: HTMLElement) {
  const parent = el.offsetParent as HTMLElement | null;
  if (!parent?.clientWidth || !parent.clientHeight) return null;
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  if (!w || !h) return null;
  const parentRect = parent.getBoundingClientRect();
  const cx = parentRect.left + (parseFloat(el.style.left) / 100) * parent.clientWidth;
  const cy = parentRect.top + (parseFloat(el.style.top) / 100) * parent.clientHeight;
  return { left: cx - w / 2, right: cx + w / 2, top: cy - h / 2, bottom: cy + h / 2, cx, cy, w, h };
}

function moveCorner(el: HTMLElement, cx: number, cy: number) {
  const parent = el.offsetParent as HTMLElement | null;
  if (!parent?.clientWidth || !parent.clientHeight) return;
  const parentRect = parent.getBoundingClientRect();
  el.style.left = `${((cx - parentRect.left) / parent.clientWidth) * 100}%`;
  el.style.top = `${((cy - parentRect.top) / parent.clientHeight) * 100}%`;
}

/** Keep each random corner card in its own side lane, clear of the center card and the tabs. */
function fitCornerCards(stage: HTMLElement, main: HTMLElement, tabs: HTMLElement) {
  const corners = [...stage.querySelectorAll<HTMLElement>(".use-case-corner")];
  if (!corners.length) return;
  const stageBox = stage.getBoundingClientRect();
  const mainBox = main.getBoundingClientRect();
  const tabBox = tabs.getBoundingClientRect();
  const inset = 16;

  const place = (el: HTMLElement, index: number) => {
    const side = index % 2 === 0 ? "left" : "right";
    const gutter =
      side === "left"
        ? mainBox.left - CORNER_GAP - (stageBox.left + inset)
        : stageBox.right - inset - (mainBox.right + CORNER_GAP);
    if (gutter <= 0) return;
    if (el.offsetWidth > gutter) el.style.width = `${Math.floor(gutter)}px`;

    const box = cornerBox(el);
    if (!box) return;
    let cx = box.cx;
    let cy = box.cy;
    const w = el.offsetWidth;
    const h = el.offsetHeight;

    if (side === "left") {
      cx = Math.min(cx, mainBox.left - CORNER_GAP - w / 2);
      cx = Math.max(cx, stageBox.left + inset + w / 2);
    } else {
      cx = Math.max(cx, mainBox.right + CORNER_GAP + w / 2);
      cx = Math.min(cx, stageBox.right - inset - w / 2);
    }

    const minCy = stageBox.top + inset + h / 2;
    const maxCy = tabBox.top - CORNER_GAP - h / 2;
    cy = maxCy >= minCy ? Math.min(Math.max(cy, minCy), maxCy) : (minCy + maxCy) / 2;
    moveCorner(el, cx, cy);
  };

  corners.forEach(place);

  for (const side of [0, 1]) {
    const topEl = corners[side];
    const bottomEl = corners[side + 2];
    if (!topEl || !bottomEl) continue;
    const top = cornerBox(topEl);
    const bottom = cornerBox(bottomEl);
    if (!top || !bottom || bottom.top - top.bottom >= CORNER_GAP) continue;
    const push = (CORNER_GAP - (bottom.top - top.bottom)) / 2;
    moveCorner(topEl, top.cx, top.cy - push);
    moveCorner(bottomEl, bottom.cx, bottom.cy + push);
    place(topEl, side);
    place(bottomEl, side + 2);
    const againTop = cornerBox(topEl);
    const againBottom = cornerBox(bottomEl);
    if (!againTop || !againBottom || againBottom.top - againTop.bottom >= CORNER_GAP) continue;
    for (const el of [topEl, bottomEl]) {
      el.style.width = `${Math.max(72, Math.floor(el.offsetWidth * 0.82))}px`;
    }
    place(topEl, side);
    place(bottomEl, side + 2);
  }
}

function Media({
  imageSrc,
  videoSrc,
  alt,
  mirror = false,
  fillFrame = false,
}: {
  imageSrc: string;
  videoSrc?: string;
  alt: string;
  mirror?: boolean;
  fillFrame?: boolean;
}) {
  const frame = mirror
    ? "absolute inset-0 scale-x-[-1] overflow-hidden rounded-md"
    : fillFrame
      ? "motion-image-shift absolute inset-0 overflow-hidden rounded-lg"
      : "motion-image-shift relative aspect-square w-full overflow-hidden rounded-md";

  return (
    <div className={frame}>
      {videoSrc ? (
        <video
          src={mirror ? `${videoSrc}#t=0.1` : videoSrc}
          className="absolute inset-0 h-full w-full object-cover"
          loop={!mirror}
          autoPlay={!mirror}
          muted
          playsInline
        />
      ) : (
        <img
          src={imageSrc}
          alt={alt}
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
}

function UseCaseCard({
  item,
  place,
  pose,
}: {
  item: HomeUseCase;
  place: string;
  pose: CardPose;
}) {
  return (
    <div className={`h-[40%] w-[28%] md:h-[45%] md:w-[30%] ${place}`}>
      <div
        className="use-case-corner absolute origin-center"
        style={{
          top: `${pose.top}%`,
          left: `${pose.left}%`,
          width: `${pose.width}rem`,
        }}
      >
        <Link
          href={item.href}
          className="flip-scene motion-lift group relative block w-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          <div className="flip-card grid w-full">
            <div className="flip-face flip-front relative col-start-1 row-start-1 rounded-lg border border-[#B9B9B9] bg-white p-1.5 shadow-sm md:p-2">
              {item.title ? (
                <div className="flip-tag absolute top-2 right-px z-[2] max-w-[calc(100%-8px)] rounded-sm bg-[#F9A000] px-2 py-1 font-tanker text-[9px] leading-[1.1] font-normal tracking-normal text-[#131313] uppercase md:top-4 md:px-4 md:py-2 md:text-[12px]">
                  {item.title}
                </div>
              ) : null}
              <Media imageSrc={item.imageSrc} videoSrc={item.videoSrc} alt={item.title} />
            </div>

            <div className="flip-face flip-back relative col-start-1 row-start-1 rounded-lg border border-[#B9B9B9] bg-white p-1.5 md:p-2">
              <div className="absolute inset-1.5 md:inset-2">
                <Media imageSrc={item.imageSrc} videoSrc={item.videoSrc} alt="" mirror />
                <div className="absolute inset-0 rounded-md bg-black/60 backdrop-blur-[4px]" />
                <div className="absolute inset-0 flex flex-col items-start justify-center gap-1.5 p-2 md:gap-2 md:p-3">
                  {item.brand ? (
                    <span className="font-tanker text-[9px] leading-[1.2] font-normal tracking-wider text-brand-white uppercase md:text-[12px]">
                      {item.brand}
                    </span>
                  ) : null}
                  {item.tag ? (
                    <span className="inline-block max-w-full rounded-sm bg-[#F9A000] px-1.5 py-0.5 font-tanker text-[8px] leading-[1.2] font-normal tracking-normal text-[#131313] uppercase md:px-2 md:py-1 md:text-[10px]">
                      {item.tag}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}

function CategoryCard({
  item,
  onSelect,
  sizer = false,
  cardRef,
}: {
  item: HomeCategory;
  onSelect: () => void;
  sizer?: boolean;
  cardRef?: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onSelect}
      tabIndex={sizer ? -1 : undefined}
      aria-hidden={sizer || undefined}
      className={`group flex w-[90vw] max-w-[400px] flex-col items-start overflow-hidden rounded-lg bg-white p-2 text-left shadow-[0px_4px_4px_0px_#00000040] lg:w-[400px] ${
        sizer
          ? "relative invisible pointer-events-none"
          : "absolute top-0 left-1/2 cursor-pointer transition-none will-change-[transform,opacity]"
      }`}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-lg">
        <Media imageSrc={item.imageSrc} videoSrc={item.videoSrc} alt={item.title} fillFrame />
      </div>
      {item.title.trim() || item.body.trim() ? (
        <div className="mt-4 flex w-full flex-col gap-2">
          {item.title.trim() ? (
            <h3 className="font-tanker text-[20px] leading-[1.2] font-normal tracking-normal text-black uppercase md:text-[30px]">
              {item.title}
            </h3>
          ) : null}
          {item.body.trim() ? (
            <p className="font-bespoke text-[16px] leading-[1.5] font-normal tracking-normal text-black">
              {item.body}
            </p>
          ) : null}
        </div>
      ) : null}
    </button>
  );
}

function CategoryTabs({
  categories,
  active,
  onChange,
  barRef,
}: {
  categories: HomeCategory[];
  active: number;
  onChange: (index: number) => void;
  barRef?: (el: HTMLDivElement | null) => void;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ x: 8, w: 84 });

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const button = row.querySelectorAll("button")[active] as HTMLButtonElement | undefined;
    if (!button) return;
    setPill({ x: button.offsetLeft, w: button.offsetWidth });
  }, [active, categories.length]);

  return (
    <div
      ref={barRef}
      className="relative z-30 mx-auto h-[52px] w-full max-w-full touch-pan-y overflow-x-auto overflow-y-hidden rounded-[4px] bg-[#1A1A1A] px-3 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:w-auto"
    >
      <div ref={rowRef} className="relative inline-flex h-full min-w-full items-center md:min-w-0">
        <span
          aria-hidden
          className="pointer-events-none absolute top-0 bottom-0 left-0 rounded-tl-[12px] rounded-bl-[12px] rounded-tr-[1000px] rounded-br-[1000px] bg-brand transition-[transform,width] duration-500 ease-out"
          style={{ transform: `translate3d(${pill.x}px, 0, 0)`, width: pill.w }}
        />
        {categories.map((category, index) => (
          <button
            key={category.title}
            type="button"
            onClick={() => onChange(index)}
            className="relative cursor-pointer px-3 py-2 font-tanker text-[16px] leading-[1.2] font-normal tracking-normal text-brand-white uppercase whitespace-nowrap md:text-[20px]"
          >
            {category.title}
          </button>
        ))}
      </div>
    </div>
  );
}

export function HomeUseCases({
  categories = defaultCategories,
}: {
  categories?: HomeCategory[];
}) {
  const list = categories.filter((item) => item.title.trim());
  const n = list.length;

  const [active, setActive] = useState(0);
  const [poses, setPoses] = useState<CardPose[]>([]);

  const posRef = useRef(0);
  const velRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef(0);
  const cardEls = useRef<(HTMLButtonElement | null)[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);
  const sizerRef = useRef<HTMLButtonElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  const cards = (list[active]?.corners ?? []).slice(0, 4);

  const paint = useCallback(
    (pos: number) => {
      cardEls.current.forEach((el, index) => {
        if (!el) return;
        paintCard(el, deckPose(index, pos, n));
      });
    },
    [n],
  );

  useLayoutEffect(() => {
    paint(posRef.current);
  }, [paint, n]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const main = sizerRef.current;
    const tabs = tabsRef.current;
    if (!stage || !main || !tabs) return;
    fitCornerCards(stage, main, tabs);
  });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const fit = () => {
      const main = sizerRef.current;
      const tabs = tabsRef.current;
      if (!main || !tabs) return;
      fitCornerCards(stage, main, tabs);
    };
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [poses, active]);

  useEffect(() => {
    if (!cards.length) return;
    setPoses((current) =>
      current.length === cards.length ? current : randomPoses(cards.length, 0),
    );
  }, [cards.length]);

  useEffect(() => {
    if (n < 2) return;
    const neighbors = [list[mod(active + 1, n)], list[mod(active - 1, n)]];
    for (const category of neighbors) {
      for (const corner of category?.corners ?? []) {
        if (!corner.imageSrc) continue;
        const img = new Image();
        img.src = corner.imageSrc;
      }
    }
  }, [active, list, n]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  function run() {
    if (rafRef.current) return; // loop already running, it will pick up the new target
  
    let last = performance.now();
  
    const tick = (now: number) => {
      // Clamp dt so a dropped frame never causes a visible jump.
      const dt = Math.min(Math.max((now - last) / 1000, 0.001), 1 / 30);
      last = now;
  
      const [pos, vel] = smoothDamp(
        posRef.current,
        targetRef.current,
        velRef.current,
        SMOOTH_TIME,
        MAX_SPEED,
        dt,
      );
      posRef.current = pos;
      velRef.current = vel;
      paint(pos);
  
      if (Math.abs(targetRef.current - pos) < 0.001 && Math.abs(vel) < 0.02) {
        posRef.current = targetRef.current;
        velRef.current = 0;
        paint(posRef.current);
        rafRef.current = 0;
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
  
    rafRef.current = requestAnimationFrame(tick);
  }

  function selectCategory(index: number) {
    if (n < 2) return;
  
    const current = mod(Math.round(targetRef.current), n);
    if (index === current) return;
  
    let delta = mod(index - current, n);
    if (delta > n / 2) delta -= n;
    targetRef.current = Math.round(targetRef.current) + delta;
  
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      velRef.current = 0;
      posRef.current = targetRef.current;
      paint(targetRef.current);
    } else {
      run(); // animation starts before any React work
    }
  
    startTransition(() => {
      setActive(index);
      setPoses(randomPoses((list[index]?.corners ?? []).slice(0, 4).length, Date.now()));
    });
  }

  if (!n) return null;

  return (
    <Reveal className="relative left-1/2 -ml-[50vw] flex w-screen flex-col items-center px-4 pt-16 pb-5 text-brand-white md:px-[30px] md:pt-24 md:pb-16">
      <h2 className="relative z-20 text-center font-tanker text-[40px] leading-[1.2] font-normal tracking-normal uppercase md:text-[60px]">
        What I do
      </h2>

      <div className="relative z-20 mt-30 md:mt-20 flex w-full max-w-[1380px] flex-col items-center">
        <div
          ref={stageRef}
          className="relative flex w-full flex-col items-center justify-center py-16 md:min-h-[640px] md:pb-24 md:pt-40 [clip-path:inset(-50vmax_-100vw_0_-100vw)]"
        >
          <div className="relative z-20 block [perspective:30rem]">
            <CategoryCard
              item={list[active] ?? list[0]}
              onSelect={() => {}}
              sizer
              cardRef={(el) => {
                sizerRef.current = el;
              }}
            />
            {list.map((item, index) => (
              <CategoryCard
                key={item.title}
                item={item}
                cardRef={(el) => {
                  cardEls.current[index] = el;
                }}
                onSelect={() => selectCategory(index)}
              />
            ))}
          </div>

          {cards.length > 0 && poses.length > 0 ? (
            <div className="pointer-events-none absolute inset-0 z-10 hidden md:block">
              <div className="pointer-events-auto absolute inset-0">
                {cards.map((item, index) => (
                  <UseCaseCard
                    key={`${active}-${index}`}
                    item={item}
                    place={slots[index]}
                    pose={poses[index] ?? randomPose(0, index < 2 ? "top" : "bottom")}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <CategoryTabs
          categories={list}
          active={active}
          onChange={selectCategory}
          barRef={(el) => {
            tabsRef.current = el;
          }}
        />
      </div>
    </Reveal>
  );
}