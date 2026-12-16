import Image from "next/image";

/**
 * The Huckleberry scone beside the hero buttons, wearing the "Surprisingly Moist Scones"
 * label that used to sit on the poster portrait. The label is cut from Dave's artwork
 * (scone-ranger-separated.jpeg) and tilted with the poster, so it keeps its old angle.
 */
export function HeroScone() {
  return (
    <div className="hero-scone">
      <Image
        src="/images/flavors/huckleberry-cutout.png"
        alt="Huckleberry scone"
        width={1505}
        height={1264}
        sizes="(min-width: 1024px) 300px, 260px"
        loading="eager"
        className="scone-arrive hero-scone-img"
      />
      <Image
        src="/images/surprisingly-moist-label.png"
        alt="Surprisingly moist scones"
        width={948}
        height={562}
        sizes="200px"
        loading="eager"
        className="hero-scone-label"
      />
    </div>
  );
}
