"use client";

import { ContentImage } from "@/components/content-image";
import { FillLink } from "@/components/motion/fill-link";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { ClipReveal, TextReveal } from "@/components/motion/text-reveal";

const sideCopy =
  "font-bespoke text-[16px] leading-[1.5] font-normal tracking-normal text-brand-white";

const workLinkClass =
  "inline-flex h-[52px] items-center justify-center rounded-tl-[12px] rounded-tr-[1000px] rounded-br-[1000px] rounded-bl-[12px] bg-brand px-6 font-tanker text-[20px] leading-[1.2] font-normal tracking-normal text-brand-white uppercase";

function Portrait({ src, priority = false }: { src?: string; priority?: boolean }) {
  return (
    <ClipReveal className="relative aspect-square w-[280px] shrink-0 overflow-hidden rounded-full md:w-[340px]">
      <ContentImage
        src={src ?? ""}
        alt=""
        fill
        priority={priority}
        sizes="340px"
        className="object-cover"
      />
    </ClipReveal>
  );
}

export function HomeHero({
  name,
  headline,
  highlight,
  left,
  right,
  cta,
  portraitSrc,
}: {
  name: string;
  headline: string;
  highlight: string;
  left: string;
  right: string;
  cta: string;
  portraitSrc: string;
}) {
  return (
    <>
      <div className="mb-10 flex flex-col items-center md:hidden">
        <Portrait src={portraitSrc} priority />
        <Stagger className="mt-8 flex w-full flex-col items-start text-left" delay={0.12}>
          {name.trim() ? (
            <StaggerItem>
              <p className="font-bespoke text-[28px] leading-[1.2] font-normal tracking-normal text-brand-white">
                {name}
              </p>
            </StaggerItem>
          ) : null}
          {headline.trim() ? (
            <StaggerItem>
              <TextReveal
                as="h1"
                text={headline}
                highlight={highlight}
                className="mt-2 font-tanker text-[48px] leading-[1.2] font-normal tracking-normal text-brand-white uppercase"
              />
            </StaggerItem>
          ) : null}
          {left.trim() ? (
            <StaggerItem>
              <p className={`${sideCopy} mt-4`}>{left}</p>
            </StaggerItem>
          ) : null}
          {right.trim() ? (
            <StaggerItem>
              <p className={`${sideCopy} mt-4`}>{right}</p>
            </StaggerItem>
          ) : null}
          {cta.trim() ? (
            <StaggerItem>
              <FillLink href="/selected-work" className={`${workLinkClass} mt-6`}>
                {cta}
              </FillLink>
            </StaggerItem>
          ) : null}
        </Stagger>
      </div>

      <div className="hidden md:block md:h-[890px]">
        <Stagger delay={0.08}>
          {name.trim() ? (
            <StaggerItem>
              <p className="text-center font-bespoke text-[48px] leading-[79.27px] font-normal tracking-normal text-brand-white">
                {name}
              </p>
            </StaggerItem>
          ) : null}
          {headline.trim() ? (
            <StaggerItem>
              <TextReveal
                as="h1"
                text={headline}
                highlight={highlight}
                className="mx-auto mt-2 max-w-[776px] text-center font-tanker text-[80px] leading-[1.2] font-normal tracking-normal text-brand-white uppercase"
              />
            </StaggerItem>
          ) : null}
        </Stagger>
        <div className="mt-24 flex items-start justify-center gap-12">
          {left.trim() ? (
            <Stagger className="w-[280px] pt-16" delay={0.2}>
              <StaggerItem>
                <p className={sideCopy}>{left}</p>
              </StaggerItem>
            </Stagger>
          ) : (
            <div className="w-[280px]" />
          )}
          <Portrait src={portraitSrc} />
          <Stagger className="flex w-[280px] flex-col items-start gap-6 pt-16" delay={0.28}>
            {right.trim() ? (
              <StaggerItem>
                <p className={sideCopy}>{right}</p>
              </StaggerItem>
            ) : null}
            {cta.trim() ? (
              <StaggerItem>
                <FillLink href="/selected-work" className={workLinkClass}>
                  {cta}
                </FillLink>
              </StaggerItem>
            ) : null}
          </Stagger>
        </div>
      </div>
    </>
  );
}
