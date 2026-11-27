import { HomeBelief } from "@/components/home-belief";
import { HomeHero } from "@/components/home-hero";
import { HomeSelectedWorks } from "@/components/home-selected-works";
import { HomeTestimonials } from "@/components/home-testimonials";
import { HomeUseCases, type HomeCategory, type HomeUseCase } from "@/components/home-use-cases";
import { HomeVideo } from "@/components/home-video";
import type { HomeCorner, Service, WorkFilterItem } from "@/lib/admin-content";
import { homeMarqueeWork, matchesWorkFilter, publishedWork, workPath } from "@/lib/public-work";
import type { WorkItem } from "@/lib/work";
import { readSiteContent } from "@/lib/site-store";

export const dynamic = "force-dynamic";

function useCaseFromWork(work: WorkItem, corner?: HomeCorner): HomeUseCase {
  return {
    title: corner?.title.trim() || work.title,
    href: work ? workPath(work) : corner?.href.trim() || "#",
    imageSrc: corner?.image?.src || work.image || work.imageMobile || "",
    videoSrc: work.sections.find((section) => section.video)?.video,
    brand:
      corner?.brand.trim() ||
      work.client.trim() ||
      work.director.trim() ||
      "",
    tag:
      corner?.tag.trim() ||
      work.categories.find((category) => category.trim()) ||
      "",
  };
}

function cornerItems(
  corners: HomeCorner[],
  categoryWorks: WorkItem[],
  allWorks: WorkItem[],
): HomeUseCase[] {
  const picked = new Set(
    corners.map((corner) => corner.projectId.trim()).filter(Boolean),
  );
  const leftover = categoryWorks.filter((work) => !picked.has(work.id));

  return corners.slice(0, 4).map((corner) => {
    if (corner.projectId.trim()) {
      const work = allWorks.find((item) => item.id === corner.projectId);
      if (work) return useCaseFromWork(work, corner);
      return {
        title: corner.title.trim(),
        href: corner.href.trim() || "#",
        imageSrc: corner.image?.src || "",
        brand: corner.brand.trim(),
        tag: corner.tag.trim(),
      };
    }

    const work = leftover.shift();
    if (work) return useCaseFromWork(work, corner);

    return {
      title: corner.title.trim(),
      href: corner.href.trim() || "#",
      imageSrc: corner.image?.src || "",
      brand: corner.brand.trim(),
      tag: corner.tag.trim(),
    };
  });
}

function categoryItems(
  filters: WorkFilterItem[],
  services: Service[],
  works: WorkItem[],
): HomeCategory[] {
  return filters
    .filter((filter) => !filter.all && !filter.hidden && filter.label.trim())
    .map((filter) => {
      const key = filter.label.trim().toLowerCase();
      const service = services.find(
        (item) => item.title.trim().toLowerCase() === key,
      );
      const inCategory = works.filter((work) =>
        matchesWorkFilter(work, filter.label, false),
      );
      return {
        title: filter.label,
        body: service?.copy ?? "",
        imageSrc: service?.image?.src || "",
        tags: [],
        corners: cornerItems(service?.corners ?? [], inCategory, works),
      };
    });
}

export default async function Home() {
  const content = await readSiteContent();
  const { home, testimonials } = content;
  const works = publishedWork(content);
  const portraitSrc = home.heroImage?.src ?? "";
  const beliefImageSrc = home.beliefImage?.src ?? "";
  const quotes = testimonials
    .filter((item) => item.quote.trim())
    .map(({ quote, name, role }) => ({ quote, name, role }));

  return (
    <main className="pt-16 pb-0 md:pt-24 md:pb-0">
      <HomeHero
        name={home.heroName}
        headline={home.heroHeadline}
        highlight={home.heroHighlight}
        left={home.heroLeft}
        right={home.heroRight}
        cta={home.heroCta}
        portraitSrc={portraitSrc}
      />
      <HomeSelectedWorks items={homeMarqueeWork(content)} />
      <HomeBelief
        eyebrow={home.beliefEyebrow}
        lead={home.beliefLead}
        paragraphs={home.beliefBody.split(/\n\s*\n/).filter(Boolean)}
        imageSrc={beliefImageSrc}
      />
      <HomeUseCases
        categories={categoryItems(content.work.filters, home.services, works)}
      />
      {home.video?.hidden ? null : (
        <HomeVideo
          posterSrc={home.video?.poster?.src || ""}
          videoSrc={home.video?.src || ""}
          label={home.video?.label || "Play"}
        />
      )}
      <HomeTestimonials items={quotes} />
    </main>
  );
}
