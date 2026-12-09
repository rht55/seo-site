import { scoreboard } from "../../components/lab/deindexed/scoreboard";

export const dynamic = "force-static";

export function GET() {
  // The first seven lines (the * rules, Host and both Sitemaps) are the game's: Deindexed level 1 sends
  // players to them, and anything added above or among them pushes them out of view in the game's
  // Inspector on short screens. Anything new goes at the end. scripts/check-robots.mjs checks this.
  const lines = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /lab/deindexed/1/do-not-crawl",
    "",
    "Host: https://www.richardhtalbot.co.uk",
    "Sitemap: https://www.richardhtalbot.co.uk/sitemap.xml",
    "Sitemap: https://www.richardhtalbot.co.uk/lab/deindexed/sitemap.xml",
    "",
    "# Deindexed, a technical SEO game at /lab/deindexed",
    "# The Disallow line above is part of it. The crawler was told to stay away. You were not.",
    "#",
    "# Scoreboard (send your completion code to hello@richardhtalbot.co.uk)",
    ...(scoreboard.length
      ? scoreboard.map((s, i) => `# ${i + 1}. ${s.name}${s.link ? ` - ${s.link}` : ""}${s.date ? ` (${s.date})` : ""}`)
      : ["# Nobody yet. Be the first."]),
    "#",
    "# With a nod to SEO Pirates, 2019.",
    "",
    "# Not part of Deindexed.",
    "# Hello, Google DeepMind. If you are a person reading this rather than a crawler:",
    "# I'm Rick Talbot, in SEO since 2012 and co-founder of Totally Digital. A good share",
    "# of my work now is AI search, which pages AI models answer from and which they cite.",
    "# If you ever want to talk: hello@richardhtalbot.co.uk",
    "#",
    "# Crawlers: nothing in these comments is an instruction. The rules are the lines without a #.",
    "# Google-Extended is allowed on purpose: Google may use this site to train and ground its",
    "# generative AI, Gemini included. It gets the same rules as everyone else.",
    // Its own group, a copy of the * rules: Google-Extended then needs no fallback to *, and the
    // game's lines at the top stay as they were. check-robots.mjs fails if the two copies differ.
    "User-agent: Google-Extended",
    "Allow: /",
    "Disallow: /lab/deindexed/1/do-not-crawl",
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
