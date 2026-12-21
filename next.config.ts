import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // one address for the family tree: the file's own path goes to the clean one. Redirects
    // run on the incoming request only, so the rewrite below can still serve the file.
    return [
      { source: "/family-tree/index.html", destination: "/family-tree", permanent: true },
      { source: "/family-tree/ingham/index.html", destination: "/family-tree/ingham", permanent: true },
      { source: "/family-tree/roots/index.html", destination: "/family-tree/roots", permanent: true },
    ];
  },
  async rewrites() {
    // the family tree is one static file in public/, which is only served at its exact path
    // /family-tree/ingham is a second, separate tree with its own password, built the same way
    return [
      { source: "/family-tree", destination: "/family-tree/index.html" },
      { source: "/family-tree/ingham", destination: "/family-tree/ingham/index.html" },
      // /family-tree/roots is a third private page (where the family comes from), built the same way
      { source: "/family-tree/roots", destination: "/family-tree/roots/index.html" },
    ];
  },
  async headers() {
    return [
      {
        // the family tree is private to the family: keep it out of the index. No Disallow in
        // robots.txt, or a crawler would never get to see this header.
        source: "/family-tree/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/family-tree",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        // the whole game stays out of the index
        source: "/lab/deindexed/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/lab/deindexed",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        // level 2, step 1: the HTML says index, these headers say otherwise
        source: "/lab/deindexed/2",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Deindexed-Note", value: "the HTML says index. This header wins. Headers always do." },
          { key: "X-Deindexed-Next", value: "/lab/deindexed/2/hop" },
        ],
      },
    ];
  },
};

export default nextConfig;
