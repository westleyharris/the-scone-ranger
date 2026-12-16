import Image from "next/image";
import { Container } from "@/components/Container";
import { PageIntro } from "@/components/PageIntro";

/**
 * Opens Our Story: the Scone Ranger himself, standing behind the ledge at the foot of the band.
 * The portrait is the full-size pencil drawing (public/images/SR Logo.jpg) lifted off its white
 * sheet. It is cut straight across the shirt, so its foot must stay flush with the ledge; the
 * line down the right-hand sleeve was added where the sheet's edge had chopped it.
 */
export function StoryOpening({ lead }: { lead: string }) {
  return (
    <section className="story-opening">
      <Container className="grid gap-10 pt-12 sm:pt-16 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:gap-10 lg:gap-16">
        <div className="md:self-center md:pb-16">
          <PageIntro eyebrow="About" title="Our Story">
            <p className="text-ink sm:text-xl sm:leading-9">{lead}</p>
          </PageIntro>
        </div>
        <div className="story-ranger">
          <Image
            src="/images/scone-ranger-pencil.png"
            alt="Pencil portrait of the Scone Ranger: a smiling man in a black mask and checked shirt, his hat hanging on his back"
            width={1200}
            height={1166}
            sizes="(min-width: 1024px) 440px, (min-width: 768px) 40vw, 320px"
            loading="eager"
            fetchPriority="high"
            className="story-ranger-img"
          />
        </div>
      </Container>
    </section>
  );
}
