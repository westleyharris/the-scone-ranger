import type { Metadata } from "next";
import { BehindTheMask } from "@/components/BehindTheMask";
import { Container } from "@/components/Container";
import { Interview } from "@/components/Interview";
import { StoryOpening } from "@/components/StoryOpening";
import { Testimonies } from "@/components/Testimonies";
import { story, testimonies } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our Story",
  description: story[0],
};

export default function StoryPage() {
  const [lead, ...rest] = story;

  return (
    <>
      <StoryOpening lead={lead} />
      <Container className="py-12 sm:py-16 md:py-20">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
          <div className="max-w-2xl space-y-6 text-lg leading-8">
            {rest.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <Interview />
        </div>
        <BehindTheMask />
      </Container>
      <Testimonies quotes={testimonies} />
    </>
  );
}
