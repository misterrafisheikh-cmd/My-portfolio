// ============================================================
// demoContent.js — sample data for TESTING that everything works
// (project cards, copywriting cards, a Research page, etc).
// The admin header's "Add demo content" button merges this into the
// form; "Remove demo content" deletes everything whose id starts with
// "demo-". Nothing goes live until you click "Save changes".
// Edit the text below if you want different samples.
// ============================================================
const LONG_TEXT = `This is a demo write-up. It shows how long text appears on its own page.

Paragraph two: line breaks you type in the admin box are kept exactly as you write them, so you can lay out a long piece of copy, a case study, or a research note with as many paragraphs as you like.

Paragraph three: if this page opened and you can read all of this, the card -> full page flow works.`;

export const demoProjects = [
  { id: "demo-project-1", title: "Demo Project One", year: "2026", category: "web", description: "Sample project. Its link button should open example.com in a new tab.", stack: ["React", "Node"], link: "https://example.com" },
  { id: "demo-project-2", title: "Demo Project Two", year: "2025", category: "tool", description: "Sample project with no link, so the card shows the normal 'Ask about the code' style button.", stack: ["Python"], link: "#contact" },
];

export const demoWork = [
  { id: "demo-work-1", title: "Demo Law Firm (link + full write-up)", image: "", what: "Web copy", who: "A law firm", why: "To explain their services", link: "https://example.com", body: LONG_TEXT },
  { id: "demo-work-2", title: "Demo Tech Co (write-up only)", image: "", what: "Web copy and content", who: "A tech consultancy", why: "To attract new business", link: "", body: LONG_TEXT },
  { id: "demo-work-3", title: "Demo Charity (link only)", image: "", what: "Monthly content support", who: "A non-profit", why: "To inspire and encourage donations", link: "https://example.com", body: "" },
  { id: "demo-work-4", title: "ডেমো বাংলা লেখা (Bangla test)", image: "", what: "ওয়েব কপি", who: "একটি স্টার্টআপ", why: "নতুন গ্রাহক আনতে", link: "", body: "এটি একটি বাংলা লেখার নমুনা। এখানে বাংলা ও English একসাথে লেখা যাবে — mixed text ঠিকঠাক দেখাচ্ছে কিনা পরীক্ষা করুন।\n\nদ্বিতীয় অনুচ্ছেদ: যুক্তাক্ষর যেমন ক্ষ, জ্ঞ, শ্র, স্ক্র ঠিকমতো জোড়া লাগছে কিনা দেখুন।" },
];

export const demoSections = [
  {
    id: "demo-research", title: "Research", layout: "articles", slug: "research", separatePage: true,
    body: "Demo research page — scroll shows only this content.", bullets: [],
    items: [
      { id: "demo-r1", title: "Demo paper one", description: "Short teaser shown in the list", link: "", body: LONG_TEXT },
      { id: "demo-r2", title: "Demo paper two", description: "Another teaser", link: "", body: LONG_TEXT },
    ],
  },
  {
    id: "demo-courses", title: "Courses", layout: "cards", slug: "", separatePage: false, body: "Demo cards layout.", bullets: [],
    items: [
      { id: "demo-c1", title: "Demo Course A", description: "Card with a link", link: "https://example.com", body: "" },
      { id: "demo-c2", title: "Demo Course B", description: "Card without a link", link: "", body: "" },
    ],
  },
  {
    id: "demo-links", title: "Demo Links", layout: "links", slug: "", separatePage: false, body: "", bullets: [],
    items: [{ id: "demo-l1", title: "Example website", description: "Clickable row", link: "https://example.com", body: "" }],
  },
];

const isDemo = (x) => String(x?.id || "").startsWith("demo-");

// Adds the samples (once — skips ones already present).
export function addDemo(form) {
  const merge = (list = [], demo) => [...list, ...demo.filter((d) => !list.some((x) => x.id === d.id))];
  return {
    ...form,
    projects: merge(form.projects, demoProjects),
    extraSections: merge(form.extraSections, demoSections),
    work: { ...form.work, items: merge(form.work?.items, demoWork) },
  };
}

export function removeDemo(form) {
  return {
    ...form,
    projects: (form.projects || []).filter((x) => !isDemo(x)),
    extraSections: (form.extraSections || []).filter((x) => !isDemo(x)),
    work: { ...form.work, items: (form.work?.items || []).filter((x) => !isDemo(x)) },
  };
}
