// Checks the content files before they go live: npm run check:content
// Fails on a missing required field, a duplicate card name, more than one
// double-width card, a Home link that does not land on a Work card, a link typed
// into the copy that is malformed or sits in a field that would show it as raw
// brackets, or any link that does not answer 2xx/3xx.
// It checks links and structure only. Whether a claim matches its source is
// still a human (or reviewer) job: see docs/EDITING.md.
import { readFileSync } from "node:fs";
import { CLAIMS } from "./claims.mjs";

const work = JSON.parse(readFileSync(new URL("../content/work.json", import.meta.url), "utf8"));
const problems = [];
const projects = work.projects ?? [];

const seen = new Set();
for (const [i, p] of projects.entries()) {
  for (const f of ["name", "kicker", "body"]) {
    if (!p[f] || !String(p[f]).trim()) problems.push(`card ${i + 1}: missing ${f}`);
  }
  if (!Array.isArray(p.stack) || p.stack.length === 0) problems.push(`card ${i + 1} (${p.name}): empty stack`);
  if (seen.has(p.name)) problems.push(`duplicate card name: ${p.name}`);
  seen.add(p.name);
  if (p.href && !p.cta) problems.push(`card ${p.name}: has a link but no link text (cta)`);
}
const wide = projects.filter((p) => p.wide).map((p) => p.name);
if (wide.length > 1) problems.push(`more than one double-width card: ${wide.join(", ")}`);

const home = JSON.parse(readFileSync(new URL("../content/home.json", import.meta.url), "utf8"));

// Home's tiles link to a section or a card on /work by its anchor; a card's anchor is made
// from the card name (same rule as cardId in content/index.ts). Renaming a card or
// retyping a link in the CMS would otherwise send the link to the top of the page.
const cardId = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
// The page builds its anchors with its own copy of that rule. If the two ever differ, stop.
const RULE = 'name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")';
if (!readFileSync(new URL("../content/index.ts", import.meta.url), "utf8").includes(RULE) || !cardId.toString().includes(RULE))
  problems.push("cardId in content/index.ts no longer matches the copy in scripts/check-content.mjs");
// Ids the Work page already uses for its sections.
const RESERVED = ["main", "built", "side-projects", "receipts", "seo", "toolbox", "google-tag-manager"];
const ids = projects.map((p) => cardId(p.name ?? ""));
for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) problems.push(`two cards share the anchor #${id}`);
for (const id of ids.filter((id) => RESERVED.includes(id) || !id)) problems.push(`a card name gives the anchor "#${id}", which the page already uses or is empty`);
const PAGES = ["/", "/work", "/about", "/contact", "/lab", "/lab/search-history", "/lab/deindexed"];
for (const t of home.tiles ?? []) {
  const f = { title: t.big, href: t.href };
  const href = f.href ?? "";
  if (!href) problems.push(`home: "${f.title}" has no link`);
  else if (/^https?:\/\//.test(href)) continue; // fetched with the other links below
  else if (!PAGES.includes(href.split("#")[0])) problems.push(`home: "${f.title}" links to ${href}, which is not a page on this site`);
  else if (href.split("#")[0] === "/work") {
    const hash = href.split("#")[1];
    if (!hash) problems.push(`home: "${f.title}" links to the top of /work, not to a card`);
    else if (!ids.includes(hash) && !RESERVED.includes(hash)) problems.push(`home: "${f.title}" links to ${href} but no card has that anchor (cards: ${ids.join(", ")})`);
  }
}

// Claims that reviews have caught as untrue before (28 Nov 2026): the data engine has
// hand-built readers, not a plug-in for "any" source. Add a pattern here whenever a
// review finds a new over-claim, so it cannot come back.
// Claims that are untrue or go stale, shared with check-robots.mjs, are in scripts/claims.mjs.
const OVERCLAIMS = [/\bany (data ?sources?|datasets?|APIs?)\b(?! the data lives behind)/i];
// Advert-speak the style guide rules out (docs/STYLE.md). Add new offenders here.
const STYLE = [/hand it over/i, /\bslideware\b/i, /\{?\bone\}? person\b/i, /[—–]/, /!/, /\bend to end\b/i, /\bthat mix is the point\b/i, /\bneeds an owner\b/i];
for (const f of ["site", "home", "about", "work", "contact", "lab"]) {
  const text = readFileSync(new URL(`../content/${f}.json`, import.meta.url), "utf8");
  for (const re of STYLE) {
    const m = text.match(re);
    if (m) problems.push(`${f}.json: style "${m[0]}" (see docs/STYLE.md)`);
  }
  for (const re of OVERCLAIMS) {
    const m = text.match(re);
    if (m) problems.push(`${f}.json: over-claim "${m[0]}" (see OVERCLAIMS in scripts/check-content.mjs)`);
  }
  for (const { re, why } of CLAIMS) {
    const m = text.match(re);
    if (m) problems.push(`${f}.json: "${m[0]}": ${why} (scripts/claims.mjs)`);
  }
}
const links = [
  ...projects.filter((p) => p.href).map((p) => [p.name, p.href]),
  ...(work.receipts ?? []).map((r) => [r.client, r.href]),
  ...(home.tiles ?? []).filter((t) => /^https?:/.test(t.href ?? "")).map((t) => [`home: ${t.big}`, t.href]),
];
// Links written into the copy itself as [text](https://...). Only three fields turn
// that into a link (About paragraphs, About facts, a receipt's extra line); anywhere
// else it would show as raw brackets. The link must be a full https address with no
// spaces or brackets in it, because the page cuts the address at the first ")".
const RENDERS = [/^about\.paragraphs\.\d+$/, /^about\.facts\.\d+\.value$/, /^work\.receipts\.\d+\.note$/, /^work\.hero\.intro$/];
const walk = (v, path) =>
  typeof v === "string" ? [[path, v]] : v && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => walk(x, `${path}.${k}`)) : [];
for (const f of ["site", "home", "about", "work", "contact", "lab"]) {
  const data = JSON.parse(readFileSync(new URL(`../content/${f}.json`, import.meta.url), "utf8"));
  for (const [path, text] of walk(data, f)) {
    // Stray spaces and a hyphen used as a dash creep in when copy is pasted from a doc
    // (1 Dec 2026). The STYLE list above already catches real dashes.
    if (text !== text.trim()) problems.push(`${path}: starts or ends with a space`);
    if (/ {2}/.test(text)) problems.push(`${path}: has a double space`);
    if (/ - /.test(text)) problems.push(`${path}: a hyphen with spaces round it is a dash (see docs/STYLE.md)`);
    // Take out every well-formed link; any "](" left over is a link that will not render.
    const strict = [...text.matchAll(/\[([^\[\]]+)\]\((https?:\/\/[^)\s(]+)\)/g)];
    // A link down the same page, [words](#section), works only in the Work page intro and
    // must point at a section or card that exists.
    const jumps = [...text.matchAll(/\[([^\[\]]+)\]\(#([^)\s(]*)\)/g)];
    for (const j of jumps) {
      if (path !== "work.hero.intro") problems.push(`${path}: has a [words](#section) link, but this field shows it as raw text`);
      else if (!ids.includes(j[2]) && !RESERVED.includes(j[2])) problems.push(`${path}: links to #${j[2]}, but the Work page has no section or card with that anchor`);
    }
    const rest = text.replace(/\[([^\[\]]+)\]\((https?:\/\/[^)\s(]+)\)/g, "").replace(/\[([^\[\]]+)\]\(#([^)\s(]*)\)/g, "");
    if (/\]\(/.test(rest) || /\]\s\((https?:|www\.|\/|mailto:)/.test(rest))
      problems.push(`${path}: a link is not written as [words](https://address), with no spaces or brackets in the address or the words`);
    if (strict.length && !RENDERS.some((re) => re.test(path))) problems.push(`${path}: has a [words](address) link, but this field shows it as raw text`);
    for (const m of strict) links.push([`${path}: "${m[1]}"`, m[2]]);
  }
}
// Find a Tender answers 403 to scripts on its notice pages but publishes the same
// notice on its open data feed, so the notice is checked there.
const toFetch = (href) => {
  const m = String(href).match(/^https:\/\/www\.find-tender\.service\.gov\.uk\/Notice\/([\w-]+)(?:[?#].*)?$/);
  return m ? `https://www.find-tender.service.gov.uk/api/1.0/ocdsReleasePackages/${m[1]}` : href;
};
await Promise.all(
  links.map(async ([name, href]) => {
    if (!/^https?:\/\//.test(href ?? "")) return void problems.push(`${name}: link is missing or not a full https address (${href})`);
    try {
      const res = await fetch(toFetch(href), { redirect: "follow", headers: { "user-agent": "richardhtalbot-site content check" } });
      if (!res.ok) problems.push(`${name}: ${href} answered ${res.status}`);
    } catch (e) {
      problems.push(`${name}: ${href} failed (${e.cause?.code ?? e.message})`);
    }
  }),
);

if (problems.length) {
  console.error(`content check failed:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`content check passed: ${projects.length} cards, ${links.length} links answered`);
