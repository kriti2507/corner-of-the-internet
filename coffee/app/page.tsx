import Link from "next/link";
import { getCoffees, getPlaces, getSections } from "@/lib/content";
import { SectionBand } from "@/components/cards";

export default function Home() {
  const sections = getSections();
  const coffees = getCoffees();

  // The hero shows three cafés Kriti picked, each with its cover photo.
  // If a pick is missing, the newest real photos fill the gap.
  const HERO_PICKS = ["iki-roastery", "chotto-matcha-asakusa", "hanaju"];
  const places = getPlaces();
  const picked = HERO_PICKS.flatMap((slug) =>
    places
      .filter((place) => place.slug === slug)
      .flatMap((place) =>
        place.photos.slice(0, 1).map((photo) => ({ ...photo, href: `/places/${place.slug}`, label: place.name, date: place.visited ?? "" })),
      ),
  );
  const newest = [
    ...coffees.flatMap((coffee) =>
      coffee.photos.slice(0, 1).map((photo) => ({ ...photo, href: `/${coffee.slug}`, label: coffee.name, date: coffee.date ?? "" })),
    ),
    ...places.flatMap((place) =>
      place.photos.slice(0, 1).map((photo) => ({ ...photo, href: `/places/${place.slug}`, label: place.name, date: place.visited ?? "" })),
    ),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const photos = [...picked, ...newest.filter((photo) => !picked.some((p) => p.src === photo.src))].slice(0, 3);

  return (
    <>
      <section className="hero2" aria-labelledby="hero-heading">
        <div className="wrap hero2-grid">
          <div>
            <p className="hero2-kicker">my coffee notebook ↓</p>
            <h1 id="hero-heading">
              Every coffee I drink in Japan
              <span className="hero2-ja" lang="ja">
                珈琲帳
              </span>
            </h1>
            <p className="hero2-lede">
              Cafés I&apos;ve sat in and coffee I&apos;ve bought around Japan, with a photo and a short note for each.
            </p>
            <nav aria-label="Jump to a section">
              <ul className="jump">
                {sections.map((section) => (
                  <li key={section.slug}>
                    <a href={`#${section.slug}`} data-colour={section.colour}>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          {photos.length > 0 && (
            <div className="hero2-photos">
              {photos.map((photo, i) => (
                <Link key={photo.src} href={photo.href} className={`hero2-pol hero2-pol-${i}`}>
                  <span className="tape tape-yellow" aria-hidden="true" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.src} alt={photo.alt} data-fit={photo.fit} />
                  <span className="hero2-pol-cap">{photo.label}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {sections.map((section) => (
        <SectionBand key={section.slug} section={section} limit={section.slug === "tokyo-cafes" ? 8 : 6} />
      ))}
    </>
  );
}
