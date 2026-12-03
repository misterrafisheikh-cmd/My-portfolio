// ============================================================
// WorkReader — the full write-up for one copywriting card
// (/work/<id>): image, What/Who/Why, the whole text, and a button to
// the live project if a link was set.
// ============================================================
import { useParams, Link } from "react-router-dom";
import { useContentApi } from "../context/ContentContext.jsx";
import { resolveMedia } from "../lib/media.js";
import PageShell from "../components/PageShell.jsx";

const SERIF = { fontFamily: "Georgia, 'Times New Roman', 'Hind Siliguri', serif", fontStyle: "italic" };

export default function WorkReader() {
  const { id } = useParams();
  const { content, loaded } = useContentApi();
  const item = (content.work?.items || []).find((i) => i.id === id);

  return (
    <PageShell>
      <div className="min-h-[70vh] pb-24 pt-[130px]">
        <div className="mx-auto w-[min(760px,100%-44px)]">
          <Link to="/work" className="mb-8 inline-flex text-[0.88rem]" style={{ color: "var(--muted)" }}>← Back to all work</Link>

          {!item ? (
            <p className="py-16 text-center" style={{ color: "var(--muted)" }}>{loaded ? "That piece couldn't be found." : "Loading…"}</p>
          ) : (
            <>
              <h1 className="m-0 mb-6 text-[clamp(2rem,5vw,3rem)] font-normal leading-tight" style={{ ...SERIF, color: "var(--blue)" }}>{item.title}</h1>

              {item.image && (
                <img src={resolveMedia(item.image)} alt={item.title} decoding="async" className="mb-8 w-full rounded-[22px] border-2 object-cover" style={{ borderColor: "var(--blue)" }} />
              )}

              <dl className="mb-8 grid gap-3 sm:grid-cols-3">
                {[["What?", item.what], ["Who?", item.who], ["Why?", item.why]].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[0.9rem] font-bold" style={{ color: "var(--blue)" }}>{k}</dt>
                    <dd className="m-0 text-[0.92rem]" style={{ color: "var(--muted)" }}>{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="whitespace-pre-wrap text-[1.04rem] leading-[1.85]" style={{ color: "var(--muted)" }}>
                {item.body || "No write-up yet."}
              </div>

              {item.link && (
                <a href={item.link} target="_blank" rel="noreferrer" className="mt-10 inline-block rounded-full px-6 py-3 font-semibold text-white" style={{ background: "linear-gradient(135deg,#2f6bff,#6aa0ff)" }}>
                  View live project ↗
                </a>
              )}
            </>
          )}
        </div>
      </div>
    </PageShell>
  );
}
