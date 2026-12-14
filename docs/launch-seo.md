# SEO and release record — 11 December 2026

## What this prevents

The earlier Bold Beauty chats, “SEO Fixes Deployed” and “Fix Google indexing”, recorded preview crawl blocks remaining on the public site. This website no longer relies on manually deleting three separate search blocks at launch. The build generates and validates the search settings for its deployment environment.

## Implemented and locally verified

- Complete HTML content for Home, Coaching and Client Results before JavaScript runs. Interactive behaviour enhances that same markup.
- One H1 per page, unique descriptive titles and meta descriptions, crawlable navigation and checked internal links/anchors.
- Canonical URLs, Open Graph and Twitter metadata, plus a checked 1200 × 630 JPEG social card using Erin's actual photograph.
- Organization, Person, WebSite, WebPage/CollectionPage, breadcrumb and coaching Service JSON-LD. No invented address, reviews, ratings, pricing or local-business claims.
- Real WebP photos, explicit image dimensions to reserve space, lazy loading below the opening content and high-priority opening images. Fonts are self-hosted with swap rendering.
- A three-page sitemap with the intended HTTPS domain. Preview robots.txt permits reading noindex; production additionally advertises the sitemap.
- Removed the permanent project-wide X-Robots-Tag restriction. Vercel supplies its own noindex header for previews; built preview HTML also remains noindex.
- Missing-page HTML, consistent trailing-slash routing and no homepage catch-all rewrite. Actual missing-page HTTP status must also pass the deployed check.
- No enquiry form GET submission of personal details. Email activation and actual delivery remain pending; the direct-email fallback stays visible.
- Analytics cannot run in a preview, even if its enable flag is inherited. It remains off; update the privacy copy and verify collection if enabled for launch.
- Build-time SEO assertions, local production-mode regression tests and a GitHub Actions check. Local production-mode tests only create temporary output; they do not publish anything.
- Production dependency audit reported zero known vulnerabilities on this date.

## Production release sequence

The user selected `https://www.equilibriocoachingbyerin.co.uk` as the intended address. Erin confirmed purchase. The branded www host is the canonical Vercel domain; GoDaddy DNS must be pointed and verified.

## Deployed preview verification

Commit `e2acc73ea0cdb92a8fac52dc7eff70f52a9ad90c` automatically produced ready Vercel preview `dpl_FsY9XApnPhYkBLPZpykrnWdVGgWV`. [GitHub SEO checks completed successfully](https://github.com/josephmillbank1992-lab/ErinPeaFitness/actions/runs/48750999827).

- HTTP checks: all three pages returned 200 with one H1 and complete content in the response, intended-domain canonicals and preview noindex metadata/header. Home contained about 20 KB of HTML; Coaching and Results about 12 KB each.
- `/robots.txt` returned 200 with `Allow: /`; `/sitemap.xml` returned 200 with the three intended-domain URLs. A made-up route returned a genuine 404 with the custom missing-page content.
- Browser checks at 390 × 844 and 1440 × 1000: page layouts remained within the viewport, mobile navigation worked, the plan enquiry link selected the correct interest, and the comparison viewer opened and closed with the full supplied image visible. No browser errors were recorded during these checks. No additional enquiry email test was sent while activation was pending.
- Social card inspected at its actual 1200 × 630 dimensions. Real photo and text remain inside the frame.

These are preview and local production-fixture results. They do not substitute for the actual custom-domain HTTP/Search Console checks below, and no Lighthouse or field Core Web Vitals score is claimed.

## Release steps

1. Verify Erin controls the domain/registrar. Inspect existing DNS and email records before editing; preserve mail/MX/TXT records. Confirm whether an old website needs URL redirects.
2. Obtain final site/domain release approval and Erin's confirmation of image/quote permissions and privacy details. Complete the enquiry email activation and delivery test.
3. Add the root domain and `www` in Vercel. Use the `www` HTTPS address as canonical and permanently redirect the apex. Confirm DNS, TLS and that Deployment Protection does not block the public custom domain. Keep previews protected.
4. Set `PUBLIC_SITE_URL=https://www.equilibriocoachingbyerin.co.uk` and `SITE_INDEXABLE=true` **only for Vercel Production**. Set that flag only once steps 1–3 are complete. Production builds fail clearly without the flag or with a different Vercel production domain; they never silently ship preview noindex HTML. Production builds were enabled at the project level by Joe's earlier request; this build check controls release readiness.
5. Run the required checks, release the reviewed commit through the production branch and retain the previous working deployment for rollback. Main has not been merged by this SEO task.
6. Run `npm run audit:live` against the actual custom domain. It must report public 200 responses with complete HTML, matching canonical URLs, no noindex response header/meta, a working sitemap/robots/social image, proper HTTP/www redirects and a genuine 404 for a made-up route. Also check the Coaching and Results pages directly on mobile and desktop.
7. Verify domain ownership in Google Search Console, submit `/sitemap.xml`, run **Test live URL** for all three pages and request indexing. Record those outcomes. Do not treat the request or a local test as proof of indexing.
8. Check Search Console's later crawl/index reports and field performance after real traffic is available. Search eligibility, actual indexing and rankings are separate outcomes.

## Commands

- `npm run build` — generates and verifies the current environment's static site.
- `npm run test:seo` — checks launch guards and builds/checks an indexable production fixture locally.
- `npm run check:seo` — inspects an existing `dist/` for the current environment.
- `npm run audit:live` — checks the approved public custom-domain release; not expected to pass before that domain is live.

## Sources

- [Google: JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Google: noindex and why robots.txt must permit reading it](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
- [Google: canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Vercel: automatic preview noindex headers](https://vercel.com/docs/headers/response-headers)

This record is not a claim that the custom domain is live or indexed. Domain ownership, live release checks, Search Console and confirmed enquiry inbox delivery remain outstanding.
