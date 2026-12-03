// ============================================================
// AdminContent — the "Edit content" page (/admin/content). Loads the
// whole site's content into `form` on open, lets you edit it tab by
// tab (Hero/About/Skills/Projects/Timeline/Links/Theme/Sections), and
// sends the whole thing back with one "Save changes" click. Nothing
// saves automatically — if you navigate away without clicking Save,
// your edits are lost (a normal, deliberate choice: it means a half-
// finished edit never accidentally goes live).
// ============================================================
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext.jsx";
import { fetchContentAdmin, saveContent } from "../lib/contentApi.js";
import { addDemo, removeDemo } from "../lib/demoContent.js";
import { slugify } from "../lib/slug.js";
import { uploadImage, resolveMedia } from "../lib/media.js";
import ImagePicker from "../components/admin/ImagePicker.jsx";
import { Field, Input, TextArea, Card, AddButton, TabBtn, CsvInput } from "../components/admin/fields.jsx";

const TABS = ["Hero", "About", "Skills", "Projects", "Timeline", "Links", "Theme", "Copywriting", "Sections"];
const uid = () => Math.random().toString(36).slice(2, 9);

export default function AdminContent() {
  const { token, logout } = useAdminAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [tab, setTab] = useState("Hero");
  const [status, setStatus] = useState(""); // "", "saving", "saved", error text
  const [loadError, setLoadError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchContentAdmin().then(setForm).catch((e) => setLoadError(e.message));
  }, []);

  const save = async () => {
    setStatus("saving");
    try {
      const updated = await saveContent(token, form);
      setForm(updated);
      setStatus("saved");
      setTimeout(() => setStatus(""), 2000);
    } catch (err) {
      if (err.message === "SESSION_EXPIRED") {
        logout();
        navigate("/admin/login");
        return;
      }
      setStatus(err.message);
    }
  };

  if (loadError) return <Centered><p style={{ color: "var(--phase)" }}>{loadError}</p></Centered>;
  if (!form) return <Centered><p style={{ color: "var(--muted)" }}>Loading…</p></Centered>;


  return (
    <div className="min-h-screen" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <header className="sticky top-0 z-10 border-b backdrop-blur" style={{ borderColor: "var(--line)", background: "var(--panel-solid)" }}>
        <div className="mx-auto flex w-[min(1100px,100%-32px)] items-center justify-between py-4">
          <div>
            <p className="m-0 font-mono text-[0.72rem] tracking-[.14em]" style={{ color: "var(--faint)" }}>ADMIN</p>
            <h1 className="m-0 text-xl font-bold">Edit site content</h1>
          </div>
          <div className="flex items-center gap-3">
            {/* Test helpers: fill the form with sample projects/cards/pages, or clear them. Click Save changes to publish. */}
            <button type="button" onClick={() => { setForm(addDemo(form)); setStatus("Demo content added — click Save changes, then open the site"); }} className="text-[0.82rem]" style={{ color: "var(--blue)" }}>
              Add demo content
            </button>
            <button type="button" onClick={() => { setForm(removeDemo(form)); setStatus("Demo content removed — click Save changes"); }} className="text-[0.82rem]" style={{ color: "var(--phase)" }}>
              Remove demo
            </button>
            <a href="/admin" className="text-[0.85rem]" style={{ color: "var(--muted)" }}>Messages</a>
            <a href="/" className="text-[0.85rem]" style={{ color: "var(--muted)" }}>View site</a>
            <button
              onClick={save}
              disabled={status === "saving"}
              className="rounded-full px-5 py-2 text-[0.86rem] font-semibold text-white disabled:opacity-60"
              style={{ background: "linear-gradient(135deg,#0f172a,#1e293b)" }}
            >
              {status === "saving" ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
        {status && status !== "saving" && (
          <div className="mx-auto w-[min(1100px,100%-32px)] pb-3 text-[0.82rem]" style={{ color: status === "saved" ? "var(--signal)" : "var(--phase)" }}>
            {status === "saved" ? "Saved — refresh the site to see it live." : status}
          </div>
        )}
      </header>

      <div className="mx-auto w-[min(1100px,100%-32px)] py-6">
        <div className="mb-6 flex flex-wrap gap-2">
          {TABS.map((t) => <TabBtn key={t} active={tab === t} onClick={() => setTab(t)}>{t}</TabBtn>)}
        </div>

        {tab === "Hero" && (
          <div className="grid gap-4">
            <Field label="Name">
              <Input value={form.hero.name} onChange={(e) => setForm({ ...form, hero: { ...form.hero, name: e.target.value } })} />
            </Field>
            <Field label="Rotating roles (comma-separated)">
              <CsvInput value={form.hero.roles} onChange={(roles) => setForm({ ...form, hero: { ...form.hero, roles } })} />
            </Field>
            <Field label="Intro paragraph">
              <TextArea value={form.hero.lede} onChange={(e) => setForm({ ...form, hero: { ...form.hero, lede: e.target.value } })} />
            </Field>
            <Field label="Encrypted name (shown when 'Encrypt' is clicked)">
              <Input value={form.hero.cipherName} onChange={(e) => setForm({ ...form, hero: { ...form.hero, cipherName: e.target.value } })} />
            </Field>
            <Field label="Encrypted intro">
              <TextArea value={form.hero.cipherLede} onChange={(e) => setForm({ ...form, hero: { ...form.hero, cipherLede: e.target.value } })} />
            </Field>
          </div>
        )}

        {tab === "About" && (
          <div className="grid gap-6">
            <Field label="Short blurb (top-right of the About section)">
              <TextArea value={form.about.blurb} onChange={(e) => setForm({ ...form, about: { ...form.about, blurb: e.target.value } })} />
            </Field>

            <Field label="Photo (upload a file, or paste an image URL below)">
              <div className="flex items-center gap-4">
                {form.about.avatarUrl && (
                  <img src={resolveMedia(form.about.avatarUrl)} alt="Preview" className="h-16 w-16 rounded-[10px] object-cover" style={{ border: "1px solid var(--line)" }} />
                )}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    // The photo is shrunk in your browser first (so it's tiny
                    // and loads fast), then uploaded to its own storage — the
                    // site content only keeps a short link to it. The new
                    // photo is saved on the server straight away.
                    setUploading(true);
                    try {
                      const url = await uploadImage(token, file);
                      setForm((f) => ({ ...f, about: { ...f.about, avatarUrl: url } }));
                      setStatus("Photo uploaded — click Save changes");
                    } catch (err) {
                      if (err.message === "SESSION_EXPIRED") { logout(); navigate("/admin/login"); return; }
                      setStatus(err.message);
                    } finally {
                      setUploading(false);
                    }
                  }}
                  className="text-[0.85rem]"
                />
                {uploading && <span className="text-[0.8rem]" style={{ color: "var(--muted)" }}>Uploading…</span>}
              </div>
            </Field>
            <Field label="...or an image URL (leave blank to show initials instead)">
              <Input
                placeholder="https://..."
                value={form.about.avatarUrl?.startsWith("/api/") ? "" : form.about.avatarUrl || ""}
                onChange={(e) => setForm({ ...form, about: { ...form.about, avatarUrl: e.target.value } })}
              />
              {form.about.avatarUrl && (
                <button type="button" onClick={() => setForm({ ...form, about: { ...form.about, avatarUrl: "" } })} className="mt-1 text-left text-[0.76rem]" style={{ color: "var(--phase)" }}>
                  Remove photo
                </button>
              )}
            </Field>

            <div>
              <p className="mb-2 text-[0.85rem] font-semibold">Identity card (label / value rows)</p>
              <div className="grid gap-3">
                {form.about.identity.map((row, i) => (
                  <Card key={i} onRemove={() => setForm({ ...form, about: { ...form.about, identity: form.about.identity.filter((_, x) => x !== i) } })}>
                    <div className="grid grid-cols-2 gap-3">
                      <Input placeholder="Label" value={row.label} onChange={(e) => {
                        const identity = [...form.about.identity]; identity[i] = { ...row, label: e.target.value };
                        setForm({ ...form, about: { ...form.about, identity } });
                      }} />
                      <Input placeholder="Value" value={row.value} onChange={(e) => {
                        const identity = [...form.about.identity]; identity[i] = { ...row, value: e.target.value };
                        setForm({ ...form, about: { ...form.about, identity } });
                      }} />
                    </div>
                  </Card>
                ))}
                <AddButton onClick={() => setForm({ ...form, about: { ...form.about, identity: [...form.about.identity, { label: "", value: "" }] } })}>Add row</AddButton>
              </div>
            </div>

            <div>
              <p className="mb-2 text-[0.85rem] font-semibold">Paragraphs</p>
              <div className="grid gap-3">
                {form.about.paragraphs.map((p, i) => (
                  <Card key={i} onRemove={() => setForm({ ...form, about: { ...form.about, paragraphs: form.about.paragraphs.filter((_, x) => x !== i) } })}>
                    <TextArea value={p} onChange={(e) => {
                      const paragraphs = [...form.about.paragraphs]; paragraphs[i] = e.target.value;
                      setForm({ ...form, about: { ...form.about, paragraphs } });
                    }} />
                  </Card>
                ))}
                <AddButton onClick={() => setForm({ ...form, about: { ...form.about, paragraphs: [...form.about.paragraphs, ""] } })}>Add paragraph</AddButton>
              </div>
            </div>

            <div>
              <p className="mb-2 text-[0.85rem] font-semibold">Stats (the three numbers with count-up)</p>
              <div className="grid gap-3">
                {form.about.stats.map((s, i) => (
                  <Card key={i} onRemove={() => setForm({ ...form, about: { ...form.about, stats: form.about.stats.filter((_, x) => x !== i) } })}>
                    <div className="grid grid-cols-3 gap-3">
                      <Input type="number" placeholder="Number" value={s.value} onChange={(e) => {
                        const stats = [...form.about.stats]; stats[i] = { ...s, value: Number(e.target.value) || 0 };
                        setForm({ ...form, about: { ...form.about, stats } });
                      }} />
                      <Input placeholder="Suffix (e.g. +)" value={s.suffix} onChange={(e) => {
                        const stats = [...form.about.stats]; stats[i] = { ...s, suffix: e.target.value };
                        setForm({ ...form, about: { ...form.about, stats } });
                      }} />
                      <Input placeholder="Label" value={s.label} onChange={(e) => {
                        const stats = [...form.about.stats]; stats[i] = { ...s, label: e.target.value };
                        setForm({ ...form, about: { ...form.about, stats } });
                      }} />
                    </div>
                  </Card>
                ))}
                <AddButton onClick={() => setForm({ ...form, about: { ...form.about, stats: [...form.about.stats, { value: 0, suffix: "", label: "" }] } })}>Add stat</AddButton>
              </div>
            </div>
          </div>
        )}

        {tab === "Skills" && (
          <div className="grid gap-6">
            {form.skills.groups.map((g, gi) => (
              <Card key={gi} onRemove={() => setForm({ ...form, skills: { ...form.skills, groups: form.skills.groups.filter((_, x) => x !== gi) } })}>
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Group title (e.g. Interface)" value={g.title} onChange={(e) => {
                    const groups = [...form.skills.groups]; groups[gi] = { ...g, title: e.target.value };
                    setForm({ ...form, skills: { ...form.skills, groups } });
                  }} />
                  <Input placeholder="Subtitle" value={g.subtitle} onChange={(e) => {
                    const groups = [...form.skills.groups]; groups[gi] = { ...g, subtitle: e.target.value };
                    setForm({ ...form, skills: { ...form.skills, groups } });
                  }} />
                </div>
                <div className="grid gap-2">
                  {g.items.map((it, ii) => (
                    <div key={ii} className="grid grid-cols-[1fr_110px_80px_auto] items-center gap-2">
                      <Input placeholder="Skill name" value={it.name} onChange={(e) => {
                        const groups = [...form.skills.groups]; const items = [...g.items]; items[ii] = { ...it, name: e.target.value };
                        groups[gi] = { ...g, items }; setForm({ ...form, skills: { ...form.skills, groups } });
                      }} />
                      <Input placeholder="expert/strong/working" value={it.level} onChange={(e) => {
                        const groups = [...form.skills.groups]; const items = [...g.items]; items[ii] = { ...it, level: e.target.value };
                        groups[gi] = { ...g, items }; setForm({ ...form, skills: { ...form.skills, groups } });
                      }} />
                      <Input type="number" placeholder="%" value={it.pct} onChange={(e) => {
                        const groups = [...form.skills.groups]; const items = [...g.items]; items[ii] = { ...it, pct: Number(e.target.value) || 0 };
                        groups[gi] = { ...g, items }; setForm({ ...form, skills: { ...form.skills, groups } });
                      }} />
                      <button type="button" className="text-[0.76rem]" style={{ color: "var(--phase)" }} onClick={() => {
                        const groups = [...form.skills.groups]; groups[gi] = { ...g, items: g.items.filter((_, x) => x !== ii) };
                        setForm({ ...form, skills: { ...form.skills, groups } });
                      }}>Remove</button>
                    </div>
                  ))}
                  <AddButton onClick={() => {
                    const groups = [...form.skills.groups]; groups[gi] = { ...g, items: [...g.items, { name: "", level: "working", pct: 50 }] };
                    setForm({ ...form, skills: { ...form.skills, groups } });
                  }}>Add skill to this group</AddButton>
                </div>
              </Card>
            ))}
            <AddButton onClick={() => setForm({ ...form, skills: { ...form.skills, groups: [...form.skills.groups, { title: "", subtitle: "", items: [] }] } })}>Add skill group</AddButton>

            <Field label="Scrolling tech marquee (comma-separated)">
              <CsvInput as={TextArea} value={form.skills.marquee} onChange={(marquee) => setForm({ ...form, skills: { ...form.skills, marquee } })} />
            </Field>
          </div>
        )}

        {tab === "Projects" && (
          <div className="grid gap-4">
            {form.projects.map((p, i) => (
              <Card key={p.id || i} onRemove={() => setForm({ ...form, projects: form.projects.filter((_, x) => x !== i) })}>
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Title" value={p.title} onChange={(e) => {
                    const projects = [...form.projects]; projects[i] = { ...p, title: e.target.value };
                    setForm({ ...form, projects });
                  }} />
                  <Input placeholder="Year" value={p.year} onChange={(e) => {
                    const projects = [...form.projects]; projects[i] = { ...p, year: e.target.value };
                    setForm({ ...form, projects });
                  }} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={p.category}
                    onChange={(e) => { const projects = [...form.projects]; projects[i] = { ...p, category: e.target.value }; setForm({ ...form, projects }); }}
                    className="rounded-[10px] border px-3.5 py-2.5 text-[0.92rem]"
                    style={{ borderColor: "var(--line)", background: "var(--panel)" }}
                  >
                    <option value="web">Web app</option>
                    <option value="tool">Tool</option>
                    <option value="lab">Experiment</option>
                  </select>
                  <Input placeholder="Live link (https://...) — leave #contact if none yet" value={p.link} onChange={(e) => {
                    const projects = [...form.projects]; projects[i] = { ...p, link: e.target.value };
                    setForm({ ...form, projects });
                  }} />
                </div>
                {/* Card picture: upload one, or leave empty and a live preview of the link is shown automatically */}
                <ImagePicker
                  value={p.image}
                  onMessage={setStatus}
                  onChange={(image) => { const projects = [...form.projects]; projects[i] = { ...p, image }; setForm({ ...form, projects }); }}
                />
                <TextArea placeholder="Description (shown under the picture)" value={p.description} onChange={(e) => {
                  const projects = [...form.projects]; projects[i] = { ...p, description: e.target.value };
                  setForm({ ...form, projects });
                }} />
                <CsvInput placeholder="Stack (comma-separated)" value={p.stack} onChange={(stack) => {
                  const projects = [...form.projects]; projects[i] = { ...p, stack };
                  setForm({ ...form, projects });
                }} />
              </Card>
            ))}
            <AddButton onClick={() => setForm({ ...form, projects: [...form.projects, { id: uid(), title: "", year: "", category: "web", description: "", stack: [], image: "", link: "#contact" }] })}>
              Add project
            </AddButton>
          </div>
        )}

        {tab === "Timeline" && (
          <div className="grid gap-4">
            {form.timeline.map((t, i) => (
              <Card key={i} onRemove={() => setForm({ ...form, timeline: form.timeline.filter((_, x) => x !== i) })}>
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Range (e.g. 2024 — now)" value={t.range} onChange={(e) => {
                    const timeline = [...form.timeline]; timeline[i] = { ...t, range: e.target.value };
                    setForm({ ...form, timeline });
                  }} />
                  <Input placeholder="Role / title" value={t.role} onChange={(e) => {
                    const timeline = [...form.timeline]; timeline[i] = { ...t, role: e.target.value };
                    setForm({ ...form, timeline });
                  }} />
                </div>
                <TextArea placeholder="Detail" value={t.detail} onChange={(e) => {
                  const timeline = [...form.timeline]; timeline[i] = { ...t, detail: e.target.value };
                  setForm({ ...form, timeline });
                }} />
              </Card>
            ))}
            <AddButton onClick={() => setForm({ ...form, timeline: [...form.timeline, { range: "", role: "", detail: "" }] })}>Add timeline entry</AddButton>
          </div>
        )}

        {tab === "Links" && (
          <div className="grid gap-4">
            <Field label="Contact email (used by the mail-to link)">
              <Input value={form.links.email} onChange={(e) => setForm({ ...form, links: { ...form.links, email: e.target.value } })} />
            </Field>
            {form.links.contact.map((l, i) => (
              <Card key={i} onRemove={() => setForm({ ...form, links: { ...form.links, contact: form.links.contact.filter((_, x) => x !== i) } })}>
                <div className="grid grid-cols-3 gap-3">
                  <Input placeholder="Displayed text" value={l.label} onChange={(e) => {
                    const contact = [...form.links.contact]; contact[i] = { ...l, label: e.target.value };
                    setForm({ ...form, links: { ...form.links, contact } });
                  }} />
                  <Input placeholder="Type (Email/Code/...)" value={l.type} onChange={(e) => {
                    const contact = [...form.links.contact]; contact[i] = { ...l, type: e.target.value };
                    setForm({ ...form, links: { ...form.links, contact } });
                  }} />
                  <Input placeholder="Value copied to clipboard" value={l.copy} onChange={(e) => {
                    const contact = [...form.links.contact]; contact[i] = { ...l, copy: e.target.value };
                    setForm({ ...form, links: { ...form.links, contact } });
                  }} />
                </div>
              </Card>
            ))}
            <AddButton onClick={() => setForm({ ...form, links: { ...form.links, contact: [...form.links.contact, { label: "", type: "", copy: "" }] } })}>Add contact link</AddButton>
          </div>
        )}

        {tab === "Theme" && (
          <div className="grid gap-6">
            <p className="text-[0.85rem]" style={{ color: "var(--muted)" }}>
              These three colors are used across the whole site — buttons, links, the pulsing
              "open to work" dot, skill bars, and highlights. Pick a color, or type a hex code
              directly (e.g. #4f8dff). Changes apply the moment you save, in both light and dark mode.
            </p>
            {[
              { key: "accent", label: "Accent — buttons, links, primary highlights" },
              { key: "signal", label: "Signal — success/positive touches (the status dot, skill bars)" },
              { key: "phase", label: "Highlight — the active nav underline and a few small accents" },
            ].map(({ key, label }) => (
              <Field key={key} label={label}>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={form.theme?.[key] || "#4f8dff"}
                    onChange={(e) => setForm({ ...form, theme: { ...form.theme, [key]: e.target.value } })}
                    className="h-10 w-14 cursor-pointer rounded-[8px] border p-1"
                    style={{ borderColor: "var(--line)" }}
                  />
                  <Input
                    value={form.theme?.[key] || ""}
                    onChange={(e) => setForm({ ...form, theme: { ...form.theme, [key]: e.target.value } })}
                    placeholder="#4f8dff"
                    className="max-w-[140px]"
                  />
                </div>
              </Field>
            ))}
          </div>
        )}

        {tab === "Copywriting" && (
          <div className="grid gap-5">
            <p className="text-[0.85rem]" style={{ color: "var(--muted)" }}>
              Your copywriting page (<b>/work</b>). Each item shows as a card: image, title, What/Who/Why.
              Clicking a card opens the full write-up you type below. The <b>link</b> is your live project
              ("View live project" button). Leave the write-up empty and the card jumps straight to the link.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nav bar label">
                <Input value={form.work?.navLabel || ""} onChange={(e) => setForm({ ...form, work: { ...form.work, navLabel: e.target.value } })} />
              </Field>
              <Field label="Page heading">
                <Input value={form.work?.heading || ""} onChange={(e) => setForm({ ...form, work: { ...form.work, heading: e.target.value } })} />
              </Field>
            </div>
            <Field label="Short intro under the heading (optional)">
              <TextArea value={form.work?.blurb || ""} onChange={(e) => setForm({ ...form, work: { ...form.work, blurb: e.target.value } })} style={{ minHeight: "60px" }} />
            </Field>

            {(form.work?.items || []).map((it, wi) => {
              const setItem = (patch) => {
                const items = [...form.work.items];
                items[wi] = { ...it, ...patch };
                setForm({ ...form, work: { ...form.work, items } });
              };
              return (
                <Card key={it.id} onRemove={() => setForm({ ...form, work: { ...form.work, items: form.work.items.filter((_, x) => x !== wi) } })}>
                  <Input placeholder="Title (client / project name)" value={it.title} onChange={(e) => setItem({ title: e.target.value })} />
                  <div className="flex items-center gap-4">
                    {it.image && <img src={resolveMedia(it.image)} alt="" className="h-14 w-20 rounded-[8px] object-cover object-top" style={{ border: "1px solid var(--line)" }} />}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploading}
                      className="text-[0.85rem]"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploading(true);
                        try {
                          const url = await uploadImage(token, file);
                          setItem({ image: url });
                          setStatus("Image uploaded — click Save changes");
                        } catch (err) {
                          if (err.message === "SESSION_EXPIRED") { logout(); navigate("/admin/login"); return; }
                          setStatus(err.message);
                        } finally {
                          setUploading(false);
                        }
                      }}
                    />
                    {uploading && <span className="text-[0.8rem]" style={{ color: "var(--muted)" }}>Uploading…</span>}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    <Input placeholder="What? (e.g. Web copy)" value={it.what || ""} onChange={(e) => setItem({ what: e.target.value })} />
                    <Input placeholder="Who? (e.g. A law firm)" value={it.who || ""} onChange={(e) => setItem({ who: e.target.value })} />
                    <Input placeholder="Why? (e.g. To attract clients)" value={it.why || ""} onChange={(e) => setItem({ why: e.target.value })} />
                  </div>
                  <Input placeholder="Live project link (https://...) — optional" value={it.link || ""} onChange={(e) => setItem({ link: e.target.value })} />
                  <TextArea
                    placeholder="Full write-up — your copy / case study. Shown on the card's own page, as long as you like."
                    value={it.body || ""}
                    onChange={(e) => setItem({ body: e.target.value })}
                    style={{ minHeight: "180px" }}
                  />
                </Card>
              );
            })}
            <AddButton
              onClick={() =>
                setForm({ ...form, work: { ...form.work, items: [...(form.work?.items || []), { id: uid(), title: "", image: "", what: "", who: "", why: "", link: "", body: "" }] } })
              }
            >
              Add copywriting card
            </AddButton>
          </div>
        )}

        {tab === "Sections" && (
          <div className="grid gap-5">
            <p className="text-[0.85rem]" style={{ color: "var(--muted)" }}>
              Pick a layout per section. <b>Text</b> is a paragraph + bullet list (like About).
              <b> Cards</b> is a grid with an optional outbound link on each card.
              <b> Links</b> makes every item a clickable row that jumps straight to its link.
              <b> Articles</b> lists titles — clicking one opens a dedicated page showing that
              item's full write-up, for long-form content like research notes or course
              descriptions. New sections appear on the homepage and in the nav automatically.
            </p>

            {form.extraSections.map((s, si) => {
              const setSection = (patch) => {
                const extraSections = [...form.extraSections];
                extraSections[si] = { ...s, ...patch };
                setForm({ ...form, extraSections });
              };
              const setItem = (ii, patch) => {
                const items = [...s.items];
                items[ii] = { ...items[ii], ...patch };
                setSection({ items });
              };
              const addItem = () => setSection({ items: [...s.items, { id: uid(), title: "", description: "", link: "", body: "" }] });
              const removeItem = (ii) => setSection({ items: s.items.filter((_, x) => x !== ii) });

              return (
                <Card key={s.id} onRemove={() => setForm({ ...form, extraSections: form.extraSections.filter((_, x) => x !== si) })}>
                  <div className="grid grid-cols-2 gap-3">
                    <Input placeholder="Section title (e.g. Research)" value={s.title} onChange={(e) => setSection({ title: e.target.value })} />
                    <select
                      value={s.layout || "text"}
                      onChange={(e) => setSection({ layout: e.target.value })}
                      className="rounded-[10px] border px-3.5 py-2.5 text-[0.92rem]"
                      style={{ borderColor: "var(--line)", background: "var(--panel)" }}
                    >
                      <option value="text">Text (paragraph + bullets)</option>
                      <option value="cards">Cards (grid)</option>
                      <option value="links">Links (clickable rows)</option>
                      <option value="articles">Articles (full-page read)</option>
                    </select>
                  </div>

                  {/* Show this section as a completely separate page (own URL + nav link) */}
                  <label className="flex flex-wrap items-center gap-3 text-[0.88rem]">
                    <span className="flex items-center gap-2">
                      <input type="checkbox" checked={!!s.separatePage} onChange={(e) => setSection({ separatePage: e.target.checked })} />
                      Show on its own page (not on the homepage)
                    </span>
                    {s.separatePage && (
                      <span className="flex items-center gap-1.5">
                        <span style={{ color: "var(--faint)" }}>yoursite.com/</span>
                        <Input
                          placeholder={slugify(s.title) || "research"}
                          value={s.slug || ""}
                          onChange={(e) => setSection({ slug: slugify(e.target.value) })}
                        />
                      </span>
                    )}
                  </label>

                  {s.layout !== "text" && (
                    <TextArea placeholder="Optional intro text shown above the items" value={s.body} onChange={(e) => setSection({ body: e.target.value })} />
                  )}

                  {s.layout === "text" && (
                    <>
                      <TextArea placeholder="Body text" value={s.body} onChange={(e) => setSection({ body: e.target.value })} />
                      <CsvInput
                        placeholder="Bullet points (comma-separated, optional)"
                        value={s.bullets}
                        onChange={(bullets) => setSection({ bullets })}
                      />
                    </>
                  )}

                  {s.layout !== "text" && (
                    <div className="grid gap-3">
                      <p className="text-[0.8rem] font-semibold" style={{ color: "var(--faint)" }}>Items</p>
                      {s.items.map((it, ii) => (
                        <div key={it.id} className="rounded-[10px] border p-3.5" style={{ borderColor: "var(--line)" }}>
                          <div className="mb-2 grid gap-2 sm:grid-cols-2">
                            <Input placeholder="Title" value={it.title} onChange={(e) => setItem(ii, { title: e.target.value })} />
                            {(s.layout === "cards" || s.layout === "links") && (
                              <Input
                                placeholder={s.layout === "links" ? "Link (required — where this row goes)" : "Link (optional — 'Visit' button)"}
                                value={it.link}
                                onChange={(e) => setItem(ii, { link: e.target.value })}
                              />
                            )}
                          </div>
                          <Input
                            placeholder={s.layout === "articles" ? "Short teaser shown in the list" : "Description (optional)"}
                            value={it.description}
                            onChange={(e) => setItem(ii, { description: e.target.value })}
                            className="mb-2"
                          />
                          {s.layout === "articles" && (
                            <TextArea
                              placeholder="Full content — shown on the item's own page, as long as you like"
                              value={it.body}
                              onChange={(e) => setItem(ii, { body: e.target.value })}
                              style={{ minHeight: "160px" }}
                            />
                          )}
                          <button type="button" onClick={() => removeItem(ii)} className="mt-2 text-[0.76rem]" style={{ color: "var(--phase)" }}>
                            Remove item
                          </button>
                        </div>
                      ))}
                      <AddButton onClick={addItem}>Add item</AddButton>
                    </div>
                  )}
                </Card>
              );
            })}

            <AddButton
              onClick={() =>
                setForm({
                  ...form,
                  extraSections: [...form.extraSections, { id: uid(), title: "", layout: "text", slug: "", separatePage: false, body: "", bullets: [], items: [] }],
                })
              }
            >
              Add section
            </AddButton>
          </div>
        )}
      </div>
    </div>
  );
}

function Centered({ children }) {
  return <div className="grid min-h-screen place-items-center" style={{ background: "var(--bg)" }}>{children}</div>;
}
