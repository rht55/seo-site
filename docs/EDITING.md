# Editing the words on richardhtalbot.co.uk

All the copy lives in `content/*.json`. The code reads it; the design does not change when the words do.

## The easy way: Pages CMS
1. Go to https://app.pagescms.org and sign in with GitHub (rht55).
2. Pick the repository rht55/seo-site. First time only, allow the Pages CMS GitHub app on that repo.
3. The sidebar lists Home page, About page, Work page, Lab index, Contact page and Site settings. Each is a form.
4. Edit, then Save. Every save is a commit to main, and Vercel publishes it in about 40 seconds.

Conventions inside the text:
- Wrap the word that should be italic and green in curly braces: `the gap {between} strategy`.
- A link is written `[the words](https://the-url)`. It only works in About paragraphs, About side panel facts, the extra line on a case study result and the intro at the top of the Work page. The Work page intro can also jump down the page with `[the words](#seo)` (`#built`, `#receipts`, `#seo`, `#toolbox`).
- The Home tiles each link into the Work page: a section (`/work#built`, `/work#receipts`, `/work#seo`, `/work#toolbox`) or a card, which is `/work#` then the card name in lower case with hyphens (`/work#gaitio`). Rename a card and a tile that links to it needs retyping.
- Project cards with Side project ticked show under the second heading on the Work page.
- Project cards: leave Link empty for no link; leave Status empty for no badge; Double-width card is only for one card at a time.

## Before a bigger copy change goes live
Run `npm run check:content`. It fails on a dead link (card links, case study links and links typed into the copy), a link typed into a field that would show it as raw brackets, a Home link that does not land on a Work card, a duplicate or incomplete project card, more than one double-width card, or a phrase a review has already caught as an over-claim (the list is `OVERCLAIMS` in `scripts/check-content.mjs`; add to it whenever a review finds a new one). It cannot tell whether a claim is true: every number and "I built" on the site should trace to a case study, a live page or the project's own repo.

## If a change does not show up
Give it a minute and hard-refresh. If it is still the old text, the build failed: open https://vercel.com, pick seo-site, and the Deployments list shows the red one and why. Clearing a field in Pages CMS removes it from the file, and the pages are written to cope with that, so a failed build means something else and is worth a message.

## The other easy way: GitHub itself
Open https://github.com/rht55/seo-site/tree/main/content, click a file, click the pencil, edit, Commit changes. Same result, no forms.

## What is not in the content files
Code-heavy pieces stay as code: the search history timeline (components/lab/eras.ts holds its dated facts), the Deindexed game (app/lab/deindexed), the fonts, the design.
