import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { FlavorBrowser } from "@/components/FlavorBrowser";
import { PageIntro } from "@/components/PageIntro";
import { menuNote } from "@/lib/content";
import { flavorPhotos } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Flavors",
  description: menuNote,
};

export default function FlavorsPage() {
  return (
    <Container className="py-12 sm:py-16 md:py-20">
      <PageIntro eyebrow="The menu" title="Flavors">
        <p className="text-xl font-bold text-ink sm:text-2xl sm:leading-9">{menuNote}</p>
      </PageIntro>
      <div className="mt-10">
        <FlavorBrowser photos={flavorPhotos()} />
      </div>
    </Container>
  );
}
