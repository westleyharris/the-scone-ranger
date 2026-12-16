import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { EventPhotos } from "@/components/EventPhotos";
import { MarketDays, MarketStrip } from "@/components/MarketWeek";
import { PageIntro } from "@/components/PageIntro";
import { StockistList } from "@/components/PlaceList";
import { RightNow } from "@/components/RightNow";
import { findPrompt, marketsIntro, site, venuesIntro } from "@/lib/content";

export const metadata: Metadata = {
  title: "Find Us",
  description: findPrompt,
};

export default function FindUsPage() {
  return (
    <Container className="py-12 sm:py-16 md:py-20">
      <PageIntro eyebrow="Spokane" title="Find Us">
        <p>{findPrompt}</p>
      </PageIntro>

      <RightNow />

      <section
        id="contact"
        className="mt-20 grid scroll-mt-40 gap-8 sm:mt-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16"
        aria-labelledby="contact-title"
      >
        <h2 id="contact-title" className="font-display text-3xl text-ink md:text-4xl">
          Contact The Scone Ranger
        </h2>
        <dl className="divide-y divide-line border-y border-line">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-5">
            <div>
              <dt className="text-xs font-semibold tracking-[0.18em] text-bark uppercase">Call or text</dt>
              <dd className="mt-2 font-display text-2xl leading-none text-ink">
                <a href={site.phoneHref}>{site.phoneDisplay}</a>
              </dd>
            </div>
            <div className="flex gap-3">
              <a href={site.phoneHref} className="btn btn-solid btn-sm">
                Call
              </a>
              <a href={site.smsHref} className="btn btn-line btn-sm">
                Text
              </a>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-5">
            <div className="min-w-0">
              <dt className="text-xs font-semibold tracking-[0.18em] text-bark uppercase">Email</dt>
              <dd className="mt-2 font-display text-lg leading-tight break-words text-ink sm:text-2xl">
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </dd>
            </div>
            <a href={`mailto:${site.email}`} className="btn btn-line btn-sm">
              Email
            </a>
          </div>
        </dl>
      </section>

      <section
        className="mt-20 grid gap-8 sm:mt-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16"
        aria-labelledby="venues-title"
      >
        <div>
          <h2 id="venues-title" className="font-display text-3xl text-ink md:text-4xl">
            Venues
          </h2>
          <p className="mt-4 max-w-md text-lg leading-8">{venuesIntro}</p>
        </div>
        <StockistList />
      </section>

      <section className="mt-20 sm:mt-24" aria-labelledby="markets-title">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-end lg:gap-16">
          <div>
            <h2 id="markets-title" className="font-display text-3xl text-ink md:text-4xl">
              Farmers’ Markets
            </h2>
            <p className="mt-4 max-w-md text-lg leading-8">{marketsIntro}</p>
          </div>
          <MarketStrip />
        </div>
        <MarketDays />
      </section>

      <EventPhotos />
    </Container>
  );
}
