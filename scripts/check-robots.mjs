// Checks robots.txt as the route serves it: npm run check:robots. Run it after any change to
// app/robots.txt/route.ts or to the Deindexed scoreboard.
// Added 9 Dec 2026, after two reviews of the "Hello, Google DeepMind" note found that a note above
// the rules pushed Deindexed's level 1 clues out of view in the game's Inspector, that a stray rule
// line anywhere joins a group (and "Disallow: /" there blocks the whole site), and that the note
// carried an untrue date. Fails if:
// - the first seven lines are not exactly the game's (the * rules, Host, both Sitemaps);
// - the lines that are not comments or blank are not exactly the expected rules, in order, or the
//   Google-Extended group's rules are not the same as the * group's;
// - the Deindexed block's last line or the "Not part of Deindexed." line is missing or out of order;
// - a comment line (scoreboard entries aside) breaks docs/STYLE.md's mechanical rules;
// - the file carries a claim from scripts/claims.mjs;
// - the file has a byte-order mark, control characters or non-ASCII outside comments, does not end
//   in a newline, or is over Google's 500 KiB limit.
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";
import { CLAIMS } from "./claims.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const SITE = "https://www.richardhtalbot.co.uk";
const DISALLOW = "Disallow: /lab/deindexed/1/do-not-crawl";
// The top of the file as Deindexed level 1 expects it, unchanged since the game launched.
const HEAD = ["User-agent: *", "Allow: /", DISALLOW, "", `Host: ${SITE}`, `Sitemap: ${SITE}/sitemap.xml`, `Sitemap: ${SITE}/lab/deindexed/sitemap.xml`];
// Every line that is not a comment or blank, in order. A new rule means updating this list on purpose.
const RULES = [...HEAD.filter(Boolean), "User-agent: Google-Extended", "Allow: /", DISALLOW];
const GAME_END = "# With a nod to SEO Pirates, 2019.";
const NOTES = "# Not part of Deindexed.";

async function render() {
  const tmp = mkdtempSync(path.join(tmpdir(), "check-robots-"));
  try {
    const opts = { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } };
    const transpile = (rel) => ts.transpileModule(readFileSync(path.join(root, rel), "utf8"), opts).outputText;
    mkdirSync(path.join(tmp, "components/lab/deindexed"), { recursive: true });
    mkdirSync(path.join(tmp, "app/robots.txt"), { recursive: true });
    writeFileSync(path.join(tmp, "components/lab/deindexed/scoreboard.mjs"), transpile("components/lab/deindexed/scoreboard.ts"));
    const from = '"../../components/lab/deindexed/scoreboard"';
    const route = transpile("app/robots.txt/route.ts");
    if (!route.includes(from)) throw new Error("route.ts no longer imports the scoreboard the way this check expects; update scripts/check-robots.mjs");
    writeFileSync(path.join(tmp, "app/robots.txt/route.mjs"), route.replace(from, '"../../components/lab/deindexed/scoreboard.mjs"'));
    const mod = await import(pathToFileURL(path.join(tmp, "app/robots.txt/route.mjs")).href);
    return await mod.GET().text();
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

const text = await render();
const problems = [];
const lines = text.split("\n");
const isComment = (l) => /^\s*#/.test(l);
const isScoreboardEntry = (l) => /^# \d+\. /.test(l);

if (lines.slice(0, HEAD.length).join("\n") !== HEAD.join("\n"))
  problems.push(`the first ${HEAD.length} lines must stay exactly as Deindexed level 1 expects:\n    ${HEAD.join("\n    ")}\n  Put anything new at the end of the file.`);

const rules = lines.filter((l) => l.trim() && !isComment(l));
if (rules.join("\n") !== RULES.join("\n"))
  problems.push(`the lines that are not comments should be exactly, in order:\n    ${RULES.join("\n    ")}\n  but are:\n    ${rules.join("\n    ")}\n  (a stray rule line joins the group above it; update RULES here only for a deliberate change)`);

// Each group's rules, keyed by its user-agents, so the two copies cannot drift apart.
const groups = [];
for (const l of rules) {
  const [k, ...v] = l.split(":");
  const key = k.trim().toLowerCase();
  if (key === "user-agent") {
    if (!groups.length || groups.at(-1).rules.length) groups.push({ agents: [], rules: [] });
    groups.at(-1).agents.push(v.join(":").trim());
  } else if ((key === "allow" || key === "disallow") && groups.length) groups.at(-1).rules.push(l.trim());
}
const star = groups.find((g) => g.agents.includes("*"));
const ext = groups.find((g) => g.agents.includes("Google-Extended"));
if (!ext) problems.push("there is no Google-Extended group");
else if (!star || ext.rules.join("\n") !== star.rules.join("\n"))
  problems.push(`Google-Extended's rules (${ext.rules.join(", ")}) differ from the * group's (${star?.rules.join(", ")})`);

const gameEnd = lines.indexOf(GAME_END);
const notes = lines.indexOf(NOTES);
if (gameEnd === -1) problems.push(`"${GAME_END}" is missing: it marks the end of the Deindexed block, so update this check if it was reworded`);
if (notes === -1) problems.push(`"${NOTES}" is missing: it heads the notes at the end, so update this check if it was reworded`);
if (gameEnd !== -1 && notes !== -1 && notes < gameEnd) problems.push("the notes should come after the Deindexed block");

for (const l of lines.filter((l) => isComment(l) && !isScoreboardEntry(l))) {
  if (/[—–]/.test(l)) problems.push(`em or en dash in a comment (docs/STYLE.md): ${l}`);
  if (/!/.test(l)) problems.push(`exclamation mark in a comment (docs/STYLE.md): ${l}`);
  if (/ - /.test(l)) problems.push(`hyphen used as a dash in a comment (docs/STYLE.md): ${l}`);
}
for (const { re, why } of CLAIMS) {
  const m = text.match(re);
  if (m) problems.push(`"${m[0]}": ${why}`);
}

if (text.startsWith("﻿")) problems.push("robots.txt starts with a byte-order mark");
if (/[\u0000-\u0008\u000b-\u001f\u007f�]/.test(text) || /[\ud800-\udfff]/.test(text.replace(/[\ud800-\udbff][\udc00-\udfff]/g, "")))
  problems.push("robots.txt has control characters or broken characters");
for (const l of lines.filter((l) => !isComment(l) && /[^\x20-\x7e]/.test(l))) problems.push(`non-ASCII outside a comment: ${l}`);
if (!text.endsWith("\n")) problems.push("robots.txt does not end with a newline");
if (Buffer.byteLength(text) > 500 * 1024) problems.push("robots.txt is over Google's 500 KiB limit");

if (problems.length) {
  console.error(`robots check failed:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`robots check passed: ${lines.length} lines, ${Buffer.byteLength(text)} bytes`);
