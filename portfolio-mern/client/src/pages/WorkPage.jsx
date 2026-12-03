// ============================================================
// WorkPage — the Copywriting page (/work). A grid of cards, one per
// writing sample, styled after a classic agency portfolio: big
// italic heading, rounded thumbnails, then What / Who / Why.
// Content is edited in /admin/content -> "Copywriting" tab.
// Clicking a card opens its full write-up (/work/<id>); if a card has
// only a link and no write-up, it opens the live project directly.
// ============================================================
import { Link } from "react-router-dom";
import { useContent } from "../context/ContentContext.jsx";
import { resolveMedia } from "../lib/media.js";
import PageShell from "../components/PageShell.jsx";

const SERIF = { fontFamily: "Georgia, 'Times New Roman', 'Hind Siliguri', serif", fontStyle: "italic" };

function ExternalIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-3.5 w-3.5">
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

// One row of the "What? / Who? / Why?" facts under a card.
function Fact({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <b className="block text-[0.9rem]" style={{ color: "var(--blue)" }}>{label}</b>
      <span className="text-[0.92rem]" style={{ color: "var(--muted)" }}>{value}</span>
    </div>
  );
}

function WorkCard({ item }) {
  const hasBody = !!item.body?.trim();
  // Card goes to the write-up if there is one, else straight to the link.
  const cardProps = hasBody
    ? { as: Link, to: `/work/${item.id}` }
    : item.link
      ? { as: "a", href: item.link, target: "_blank", rel: "noreferrer" }
      : { as: "div" };
  const { as: Tag, ...rest } = cardProps;

  return (
    <article className="flex flex-col gap-4">
      <Tag {...rest} className="group block">
        <div
          className="aspect-[4/3] overflow-hidden rounded-[22px] border-2 transition-transform duration-300 group-hover:-translate-y-1"
          style={{ borderColor: "var(--blue)", background: "var(--panel)" }}
        >
          {item.image ? (
            <img src={resolveMedia(item.image)} alt={item.title} loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
          ) : (
            <div className="grid h-full place-items-center text-4xl" style={{ ...SERIF, color: "var(--faint)" }}>{(item.title || "?")[0]}</div>
          )}
        </div>
        <h3 className="m-0 mt-4 text-[1.5rem] font-normal" style={{ ...SERIF, color: "var(--blue)" }}>{item.title}</h3>
      </Tag>

      <div className="grid gap-2.5">
        <Fact label="What?" value={item.what} />
        <Fact label="Who?" value={item.who} />
        <Fact label="Why?" value={item.why} />
      </div>

      <div className="mt-auto flex flex-wrap gap-x-5 gap-y-1 text-[0.86rem] font-semibold">
        {hasBody && <Link to={`/work/${item.id}`} style={{ color: "var(--blue)" }}>Read the full piece →</Link>}
        {item.link && (
          <a href={item.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5" style={{ color: "var(--muted)" }}>
            View live project <ExternalIcon />
          </a>
        )}
      </div>
    </article>
  );
}

export default function WorkPage() {
  const { work } = useContent();
  const items = work?.items || [];

  return (
    <PageShell>
      <div className="min-h-[70vh] pb-24 pt-[130px]">
        <div className="mx-auto w-[min(1180px,100%-44px)]">
          <header className="mb-14 text-center">
            <h1 className="m-0 text-[clamp(2.2rem,6vw,4rem)] font-normal leading-tight" style={{ ...SERIF, color: "var(--blue)" }}>
              {work?.heading || "Latest and most-loved"}
            </h1>
            {work?.blurb && <p className="mx-auto mt-4 max-w-[60ch]" style={{ color: "var(--muted)" }}>{work.blurb}</p>}
          </header>

          {items.length === 0 ? (
            <p className="py-16 text-center" style={{ color: "var(--faint)" }}>No work added yet — add some from /admin/content → Copywriting.</p>
          ) : (
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((it) => <WorkCard key={it.id} item={it} />)}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
