// Checks content/work.json before it goes live: npm run check:content
// Fails on a missing required field, a duplicate card name, more than one
// double-width card, or any card or receipt link that does not answer 2xx/3xx.
// It checks links and structure only. Whether a claim matches its source is
// still a human (or reviewer) job: see docs/EDITING.md.
import { readFileSync } from "node:fs";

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

// Claims that reviews have caught as untrue before (28 Nov 2026): the data engine has
// hand-built readers, not a plug-in for "any" source. Add a pattern here whenever a
// review finds a new over-claim, so it cannot come back.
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
}
const links = [
  ...projects.filter((p) => p.href).map((p) => [p.name, p.href]),
  ...(work.receipts ?? []).map((r) => [r.client, r.href]),
  ...(home.featured ?? []).filter((f) => /^https?:/.test(f.href ?? "")).map((f) => [`home: ${f.title}`, f.href]),
];
await Promise.all(
  links.map(async ([name, href]) => {
    try {
      const res = await fetch(href, { redirect: "follow", headers: { "user-agent": "richardhtalbot-site content check" } });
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
