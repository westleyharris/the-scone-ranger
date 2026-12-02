import Image from "next/image";
import { Mask } from "@/components/Marks";
import { eventsIntro } from "@/lib/content";

/**
 * Special events: the faire booth as a wide photo, with a costume snapshot laid
 * on it like a print. On large screens the print rises into the space beside the
 * intro; on small ones it hangs off the photo's lower corner, next to the caption.
 */
export function EventPhotos() {
  return (
    <section className="mt-20 sm:mt-24" aria-labelledby="events-title">
      <h2 id="events-title" className="font-display text-3xl text-ink md:text-4xl">
        Special Events
      </h2>
      <p className="mt-4 max-w-md text-lg leading-8">{eventsIntro}</p>

      <figure className="faire">
        <div className="faire-booth">
          <Image
            src="/images/renaissance_1.jpg"
            alt="The Scone Ranger’s red SconeRanger.com canopy at the Spokane Renaissance Faire, trimmed with autumn leaves, with scones on the table and the Scone Ranger in costume behind it"
            fill
            sizes="(min-width: 1152px) 1088px, (min-width: 768px) calc(100vw - 4rem), calc(100vw - 2.5rem)"
            className="object-cover"
          />
        </div>

        {/*
          Cropped from Dave's Facebook memory screenshot (renaissance_2.jpg) to leave
          out the phone overlay and the scan button.
        */}
        <div className="faire-snap">
          <Image
            src="/images/renaissance_2-crop.jpg"
            alt="Mr. Scone Ranger at the Spokane Renaissance Faire in a Renaissance hat and gold-trimmed robe, with a castle wall and the faire crowd behind him"
            width={809}
            height={1079}
            sizes="(min-width: 1024px) 272px, (min-width: 640px) 208px, 160px"
            className="faire-snap-img"
          />
          <p className="faire-snap-caption">In faire attire</p>
        </div>

        <figcaption className="faire-caption">
          <span className="faire-caption-title">
            <Mask className="h-6 w-6 shrink-0 text-ranger" />
            Spokane Renaissance Faire
          </span>
          <span className="mt-2 block">Scones on the table, autumn leaves on the canopy.</span>
        </figcaption>
      </figure>
    </section>
  );
}
