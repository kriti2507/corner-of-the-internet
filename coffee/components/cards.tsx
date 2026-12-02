import Link from "next/link";
import type { Coffee, Guide, Place, Section } from "@/lib/content";
import { COFFEE_KINDS, PLACE_KINDS, getPlace, guidesIn, sectionItems } from "@/lib/content";
import { hash, yen } from "@/lib/format";
import { Packet, Stamp } from "./art";

/**
 * The photo-first look of the notebook: every coffee and café is a taped
 * polaroid, every section a coloured band like the ones on heykriti.com.
 * Without a photo yet, a polaroid shows the drawn packet or the visit stamp.
 */

const TAPES = ["tape-yellow", "tape-green", "tape-pink", "tape-blue"];

function tilt(slug: string) {
  return `${((hash(slug) % 7) - 3) * 0.7}deg`;
}

function Tape({ slug }: { slug: string }) {
  return <span className={`tape ${TAPES[hash(slug) % TAPES.length]}`} aria-hidden="true" />;
}

export function CoffeePolaroid({ coffee }: { coffee: Coffee }) {
  const photo = coffee.photos[0];
  const where = coffee.boughtAt ? getPlace(coffee.boughtAt)?.name : undefined;
  const from = where && where !== coffee.brand ? where : coffee.brand;
  const price = yen(coffee.price);
  return (
    <Link href={`/${coffee.slug}`} className="pc" style={{ "--tilt": tilt(coffee.slug) } as React.CSSProperties}>
      <span className="pc-frame">
        <Tape slug={coffee.slug} />
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="pc-photo" src={photo.src} alt={photo.alt} loading="lazy" />
        ) : (
          <span className="pc-photo pc-art" data-art="packet">
            <Packet coffee={coffee} />
          </span>
        )}
        {price && <span className="pc-price">{price}</span>}
        {coffee.again === "yes" && <span className="pc-again">again!</span>}
        <span className="pc-cap">{coffee.summary ?? from ?? COFFEE_KINDS[coffee.kind].label}</span>
      </span>
      <span className="pc-meta">
        <strong>{coffee.name}</strong>
        <span>{[COFFEE_KINDS[coffee.kind].label, from].filter(Boolean).join(" · ")}</span>
        {coffee.season && <span className="pc-chip">{coffee.season}</span>}
      </span>
    </Link>
  );
}

export function PlacePolaroid({ place }: { place: Place }) {
  const photo = place.photos[0];
  const area = place.area && place.area !== place.region ? place.area : place.region;
  return (
    <Link href={`/places/${place.slug}`} className="pc" style={{ "--tilt": tilt(place.slug) } as React.CSSProperties}>
      <span className="pc-frame">
        <Tape slug={place.slug} />
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="pc-photo" src={photo.src} alt={photo.alt} loading="lazy" />
        ) : (
          <span className="pc-photo pc-art" data-art="stamp" data-kind={place.kind}>
            <Stamp place={place} size={150} />
          </span>
        )}
        {place.note && <span className="pc-cap">{place.note}</span>}
      </span>
      <span className="pc-meta">
        <strong>{place.name}</strong>
        <span>{[PLACE_KINDS[place.kind].label, area].filter(Boolean).join(" · ")}</span>
      </span>
    </Link>
  );
}

/** A guide as a sticky note pinned inside its section, not a section of its own. */
export function GuideNote({ guide }: { guide: Guide }) {
  const names = guide.items
    .map((item) => (item.place ? getPlace(item.place)?.name : undefined))
    .filter((name): name is string => !!name);
  return (
    <Link href={`/guides/${guide.slug}`} className="note-card">
      {guide.kicker && <span className="note-kicker">{guide.kicker}</span>}
      <strong>{guide.title}</strong>
      {names.length > 0 && <span className="note-list">{names.join(" · ")}</span>}
      <span className="note-go">The list →</span>
    </Link>
  );
}

/** Photos first, so the page leads with real pictures as they come in. */
function photosFirst<T extends { photos: unknown[] }>(items: T[]) {
  return [...items].sort((a, b) => Number(b.photos.length > 0) - Number(a.photos.length > 0));
}

/**
 * A section as a coloured band: kicker, heading, its guides as notes, then a
 * grid of polaroids. `limit` keeps the home page short; the section's own page
 * shows everything.
 */
export function SectionBand({ section, limit, heading = "h2" }: { section: Section; limit?: number; heading?: "h1" | "h2" }) {
  const { coffees, places } = sectionItems(section);
  const cards = [
    ...coffees.map((coffee) => ({ key: `c-${coffee.slug}`, photos: coffee.photos, node: <CoffeePolaroid coffee={coffee} /> })),
    ...photosFirst(places).map((place) => ({ key: `p-${place.slug}`, photos: place.photos, node: <PlacePolaroid place={place} /> })),
  ];
  const shown = limit ? cards.slice(0, limit) : cards;
  const guides = guidesIn(section.slug);
  const id = `section-${section.slug}`;
  const Heading = heading;
  return (
    <section id={section.slug} className="band" data-colour={section.colour} aria-labelledby={id}>
      <div className="wrap">
        <div className="band-head">
          <div>
            {section.kicker && <p className="band-kicker">{section.kicker}</p>}
            <Heading id={id}>
              {section.title}
              {section.titleJa && (
                <span className="band-ja" lang="ja">
                  {section.titleJa}
                </span>
              )}
            </Heading>
            {section.summary && <p className="band-sum">{section.summary}</p>}
          </div>
          {limit !== undefined && cards.length > 0 && (
            <Link className="band-more" href={`/sections/${section.slug}`}>
              {cards.length > shown.length ? `All ${cards.length} →` : "Open →"}
            </Link>
          )}
        </div>
        {heading === "h1" && section.html && <div className="prose" style={{ marginBottom: "2rem" }} dangerouslySetInnerHTML={{ __html: section.html }} />}
        {cards.length === 0 ? (
          <p className="band-empty">Nothing here yet. The first one is coming soon.</p>
        ) : (
          <ul className="pc-grid">
            {shown.map((card) => (
              <li key={card.key}>{card.node}</li>
            ))}
            {guides.map((guide) => (
              <li key={`g-${guide.slug}`} className="pc-grid-note">
                <GuideNote guide={guide} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
