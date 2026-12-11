# Equilibrio Coaching by Erin

Three-page Vite website: `/`, `/coaching/`, `/client-results/`.

## Local development

Run `npm ci`, then `npm run dev`. `npm run build` creates `dist/`.

## Preview safeguards

- Review work lives on `preview/equilibrio-coaching`; main is unchanged.
- Vercel project: `equilibrio-coaching-preview`, team `joseph-millbanks-projects`.
- Deploy through the API with `target: "staging"` (the Vercel API name for preview). Never omit the target: a first deployment can default to production.
- No custom domain is configured. Vercel is connected to `josephmillbank1992-lab/ErinPeaFitness`; pushes to `preview/equilibrio-coaching` automatically rebuild its preview.
- Joe authorised production deployments on 11 December 2026. The preview-only Ignored Build Step was removed and the dashboard verified as Automatic. Node.js 24.x is configured in Vercel. Main remains unchanged; enabling builds does not merge the preview branch or connect a custom domain.
- Every build generates complete static HTML and checks its SEO. Previews use `noindex,follow`; Vercel automatically adds a preview noindex response header. There is no permanent project-wide noindex header to accidentally carry into production. Robots.txt allows crawlers to read the noindex instruction.
- Intended canonical domain: `https://equilibriocoaching-byerin.co.uk`, reconfirmed by Joe on 11 December 2026; ownership remains unverified. Production builds stop with a clear error until `SITE_INDEXABLE=true` is explicitly configured for Production after domain verification and launch approval. If present, Vercel's production-domain environment value must match. A preview remains noindex even when that flag is inherited.
- `@vercel/analytics` is installed but inactive. Set `VITE_ANALYTICS_ENABLED=true` and enable Web Analytics in Vercel only at the approved launch. Update the privacy copy then.

## Enquiries

Uses the existing Website Mill FormSubmit AJAX workflow, addressed to `Equilibrio.byerin@gmail.com`. JSON requests include the enquirer's address as Reply-To. Required fields, a honeypot, consent, a 15-second timeout, explicit service-response validation and retained input on errors are implemented. Activation responses show a direct-email fallback without clearing the message or claiming success.

**Delivery is not verified.** On 11 December 2026 a labelled JSON test EQ-1112-A returned HTTP 200 with `success: "false"` and a message confirming the form needs activation and an activation email has been sent. Erin must click Activate Form in `Equilibrio.byerin@gmail.com` (check spam), then confirm receipt of a fresh end-to-end test. Joe's connected Gmail cannot verify Erin's inbox. The site retains the review notice and direct email/Instagram alternatives. A successful API response alone is not proof of inbox delivery.

The consultation destination was found via Erin's Instagram Linktree and verified as the 30-minute Equilibrio client call: https://calendly.com/erinpalomba22/client-call. December 2026 showed no available dates during review. The site includes a call-request alternative.

## Content and assets

- The original brief and supplied Erin Photos.zip are the factual basis. Selected photos were resized, converted to WebP and stripped of source metadata. Original archive and working contact sheet stay outside the repository.
- Photo cropping was reviewed on desktop and mobile. Comparison photos use contain rather than cover to preserve the full supplied comparison.
- Client feedback quotes are exact excerpts from supplied images, without invented names, timeframes or outcomes. Confirm client permission for website use before launch.
- The Move by Paige reference informed the concise, coach-led journey and enquiry emphasis. No reference-site assets, testimonials or pricing were copied.
- Instagram visual post `DgA8Jhch-e8` confirmed neon yellow and muted gold. The original offer post `DgsGSu8FQ5I` was unavailable; the current profile and pinned content confirmed the Level Up programme, training/nutrition guidance, support, accountability and sustainable habits.
- The December voucher promotion was omitted because it is short-lived and its full terms are unconfirmed.

## Before launch

1. Confirm exact package names, inclusions, current pricing and whether hybrid is a separate package or a coaching goal.
2. Supply plan-only product details, price, delivery method, purchase terms and checkout URL. No purchase button or placeholder payment is present.
3. Verify inbox delivery and FormSubmit activation with Erin.
4. Confirm the consultation calendar's availability and client image/quote permissions.
5. Approve privacy details, business identity, domain ownership and the final site.
6. Follow `docs/launch-seo.md`, including the live-domain checks and Search Console verification. Enabling production builds alone does not approve a custom-domain release.

## SEO verification

`npm run build` renders all three pages into HTML and validates headings, unique metadata, canonical URLs, Open Graph/Twitter cards, JSON-LD, images, internal links/anchors, crawl files and 404 content. `npm run test:seo` exercises a local indexable production build and verifies the launch guards, without deploying it. Both run in GitHub Actions. `npm run audit:live` is reserved for the approved custom-domain release and checks actual HTTP responses, redirects, indexing headers, crawl files and missing-page status.


## Design revision — closer to Move by Paige

The updated preview uses a warm photo-backed introduction with an opening two-step enquiry form, consistent sans-serif headings, rounded cards, a six-frame photo gallery, six client comparisons on the homepage carousel and Results page, and a full-image dialog. Yellow actions and muted gold sections retain Erin's identity.

There are 15 distinct supplied photo/comparison assets displayed across the three pages, compared with five in the first preview. Four added client comparisons were cropped from supplied Instagram screenshots to remove surrounding app controls; faces already obscured in the source stay obscured. Comparison images use contain and can be enlarged. No names, timeframes, prices, scores or outcomes were added. Photographer marks on competition photos remain visible; studio proof images were excluded.

The new opening enquiry uses the same FormSubmit workflow as the Coaching page. Goal selection, step navigation, required-field handling, carousels, image dialogs and mobile navigation were checked in-browser. Inbox delivery remains unverified; the preview notice remains.

Both homepage carousels glide continuously (photos 32 pixels/second; results 26 pixels/second) with a duplicated visual set for seamless wrapping. Duplicates are excluded from keyboard and screen-reader navigation, while their full-image buttons remain clickable. Playback pauses on hover, keyboard/touch interaction, open dialogs, hidden tabs and when offscreen. Play/Pause controls are available; reduced-motion preference disables automatic playback. Browser checks confirmed automatic advancement, hover pause and reduced-motion controls.

## Erin's December 11 revision

- Replaced the star character with the supplied gold monogram, cropped from Erin's new offer artwork. The header wordmark uses a rounded, self-hosted Fredoka font; the footer retains the supplied logo artwork. A standalone high-resolution logo would allow a sharper export later.
- Bright yellow navigation, bolder headings and warm chocolate details follow Erin's updated direction. Coaching and event images fill their cards; client comparison images still preserve the full supplied comparison.
- Level Up is explicitly Premium 1:1 Coaching, with weekly check-ins, weekly 1:1 calls available, app-based training/nutrition, monthly education, habit coaching and community support, sourced from the new Level Up graphic.
- Plan-only copy now describes set 10-week plans with macro targets only. Strength to Strength (3/4 days), Hybrid on the go (4–5 days) and Hybrid Level Up (5-day split) are sourced from the new plan graphic. Pricing/checkout remains enquiry-only until supplied.
- The gallery now connects photos to coaching: training support, check-ins, the app, strength technique and hybrid goals. Twelve comparison cards incorporate all nine newly supplied client comparison images; three replace lower-quality older screenshots.
- Two short supplied client clips are optimised as MP4 with their original audio tracks retained. Controls, posters and preload=none prevent automatic audio/downloads. The training clip appears on Home; the comparison clip appears on Results. The long competition video and dated local-class promotion remain out of the page pending a specific edit/use.
- Original new archive: 59 image files and seven video files. Working archive extraction and media review files remain outside the repository.
- Preview and simulated production SEO tests pass; enquiry delivery remains unverified while the FormSubmit activation mismatch is investigated.
