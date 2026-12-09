// Claims reviews have caught as untrue, or as going stale. check-content.mjs runs these over
// content/*.json and check-robots.mjs over robots.txt, so one pattern guards both.
// Add a pattern whenever a review finds a new one, with the reason it is wrong.
export const CLAIMS = [
  {
    // Caught 9 Dec 2026 in about.json ("emailing Ray Kurzweil at Google in 2011").
    re: /Kurzweil\b[^.]{0,40}?\bGoogle\b[^.]{0,20}?\b(?:19\d\d|200\d|201[01])\b/i,
    why: "Ray Kurzweil started at Google on 17 Dec 2012 (announced 14 Dec 2012; Engadget, same day), so nothing of his was 'at Google' before then. Rick's email to him was in 2013.",
  },
  {
    // Caught 9 Dec 2026: "Fourteen years in search" in the robots note, "Fourteen years and counting" in about.json.
    re: /\b(?:\d+\+?|eleven|twelve|\w+teen|twenty[\w-]*) years (?:(?:in|of) (?:search|SEO)\b|and counting\b)|\b(?:(?:over|more than|nearly|almost) )?a decade (?:in|of) (?:search|SEO)\b/i,
    why: 'a count of years goes stale every January; say "since 2012" instead',
  },
];
