import Image from "next/image";
import { Eyebrow, Stitch } from "@/components/Marks";
import { about } from "@/lib/content";

/**
 * The couple behind the mask, standing in front of the masked portrait itself.
 * A name plate runs under the photo with each name set beneath its owner.
 */
export function BehindTheMask() {
  return (
    <section className="mt-20 sm:mt-24" aria-labelledby="owners-title">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div>
          <Eyebrow>Behind the mask</Eyebrow>
          <h2 id="owners-title" className="mt-3 font-display text-4xl tracking-tight text-balance text-ink sm:text-5xl">
            Mr. &amp; Mrs. Scone&nbsp;Ranger
          </h2>
          <Stitch className="mt-4 w-24 text-rope" />
        </div>
        <div className="max-w-2xl space-y-6 text-lg leading-8">
          {about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>

      <figure className="unmasked mt-10 lg:mt-12">
        <div className="unmasked-photo">
          <Image
            src="/images/mr-mrs-scone-ranger.jpg"
            alt="Evelyn (left) and David Ainley smiling in matching Scone Ranger aprons, in front of a large pencil portrait of the masked Scone Ranger"
            fill
            sizes="(min-width: 1152px) 1088px, (min-width: 768px) calc(100vw - 4rem), calc(100vw - 2.5rem)"
            className="object-cover"
          />
        </div>
        <figcaption className="unmasked-plate">
          <span className="unmasked-name" data-side="left">
            <span className="unmasked-role">Mrs. Scone Ranger</span>
            <span className="unmasked-who">Evelyn Ainley</span>
          </span>
          <span className="unmasked-name" data-side="right">
            <span className="unmasked-role">Mr. Scone Ranger</span>
            <span className="unmasked-who">David Ainley</span>
          </span>
        </figcaption>
      </figure>
    </section>
  );
}
