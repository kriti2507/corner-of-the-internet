import Link from "next/link";
import type { Coffee, Guide, Place, Section } from "@/lib/content";
import { COFFEE_KINDS, PLACE_KINDS, coffeesAt, getPlace, guidesIn, sectionItems } from "@/lib/content";
import { day, hash, yen } from "@/lib/format";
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
          <img className="pc-photo" src={photo.src} alt={photo.alt} data-fit={photo.fit} loading="lazy" />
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
          <img className="pc-photo" src={photo.src} alt={photo.alt} data-fit={photo.fit} loading="lazy" />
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
        <Visited place={place} />
        <Ordered place={place} />
      </span>
    </Link>
  );
}

/** The day I went, on every café card and stamp. Nothing when it isn't on record. */
export function Visited({ place, className = "visited" }: { place: Place; className?: string }) {
  if (!place.visited) return null;
  return (
    <span className={className}>
      Visited <time dateTime={place.visited}>{day(place.visited)}</time>
    </span>
  );
}

/** "I had" chips: what I ordered at a place, so café drinks show with their café. */
function Ordered({ place }: { place: Place }) {
  const had = coffeesAt(place.slug).filter((coffee) => coffee.kind === "cafe-drink");
  if (had.length === 0) return null;
  return <span className="pc-chip">I had: {had.map((coffee) => coffee.name).join(", ")}</span>;
}

/** A place with no photo yet: a small index card with its stamp and my note. */
export function PlaceTicket({ place }: { place: Place }) {
  const area = place.area && place.area !== place.region ? place.area : place.region;
  return (
    <Link href={`/places/${place.slug}`} className="ticket">
      <span className="ticket-stamp" aria-hidden="true">
        <Stamp place={place} size={72} />
      </span>
      <span className="ticket-body">
        <strong>{place.name}</strong>
        <span className="ticket-where">{[PLACE_KINDS[place.kind].label, area].filter(Boolean).join(" · ")}</span>
        <Visited place={place} />
        {place.note && <span className="ticket-note">{place.note}</span>}
        <Ordered place={place} />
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

/**
 * A section as a coloured band: kicker, heading, its guides as notes, then a
 * grid of polaroids. `limit` keeps the home page short; the section's own page
 * shows everything.
 */
export function SectionBand({ section, limit, heading = "h2" }: { section: Section; limit?: number; heading?: "h1" | "h2" }) {
  const { coffees, places } = sectionItems(section);
  // Photos are the star: coffees (photo or drawn packet) and places with photos
  // get a polaroid; places still waiting for a photo get a small index card.
  const polaroids = [
    ...coffees.map((coffee) => ({ key: `c-${coffee.slug}`, node: <CoffeePolaroid coffee={coffee} /> })),
    ...places.filter((place) => place.photos.length > 0).map((place) => ({ key: `p-${place.slug}`, node: <PlacePolaroid place={place} /> })),
  ];
  const tickets = places.filter((place) => place.photos.length === 0);
  const total = polaroids.length + tickets.length;
  const shownPolaroids = limit ? polaroids.slice(0, limit) : polaroids;
  const shownTickets = limit ? tickets.slice(0, Math.max(0, limit - shownPolaroids.length)) : tickets;
  const hidden = total - shownPolaroids.length - shownTickets.length;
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
          {limit !== undefined && total > 0 && (
            <Link className="band-more" href={`/sections/${section.slug}`}>
              {hidden > 0 ? `All ${total} →` : "Open →"}
            </Link>
          )}
        </div>
        {heading === "h1" && section.html && <div className="prose" style={{ marginBottom: "2rem" }} dangerouslySetInnerHTML={{ __html: section.html }} />}
        {total === 0 && <p className="band-empty">Nothing here yet. The first one is coming soon.</p>}
        {shownPolaroids.length > 0 && (
          <ul className="pc-grid">
            {shownPolaroids.map((card) => (
              <li key={card.key}>{card.node}</li>
            ))}
          </ul>
        )}
        {(shownTickets.length > 0 || guides.length > 0) && (
          <ul className="tickets" style={{ marginTop: shownPolaroids.length ? "3rem" : 0 }}>
            {guides.map((guide) => (
              <li key={`g-${guide.slug}`} className="tickets-note">
                <GuideNote guide={guide} />
              </li>
            ))}
            {shownTickets.map((place) => (
              <li key={place.slug}>
                <PlaceTicket place={place} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
