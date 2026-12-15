# Equilibrio Coaching by Erin

Three-page Vite website: `/`, `/coaching/`, `/client-results/`.

## Local development

Run `npm ci`, then `npm run dev`. `npm run build` creates `dist/`.

## Preview safeguards

- Review work lives on `preview/equilibrio-coaching`; main is unchanged.
- Vercel project: `equilibrio-coaching-preview`, team `joseph-millbanks-projects`.
- Deploy through the API with `target: "staging"` (the Vercel API name for preview). Never omit the target: a first deployment can default to production.
- The purchased branded domain and its apex redirect are configured in Vercel; point and verify GoDaddy DNS. Vercel is connected to `josephmillbank1992-lab/ErinPeaFitness`; pushes to `preview/equilibrio-coaching` automatically rebuild its preview.
- Joe authorised production deployments on 11 December 2026. The preview-only Ignored Build Step was removed and the dashboard verified as Automatic. Node.js 24.x is configured in Vercel. Main remains unchanged; enabling builds does not merge the preview branch or connect a custom domain.
- Every build generates complete static HTML and checks its SEO. Previews use `noindex,follow`; Vercel automatically adds a preview noindex response header. There is no permanent project-wide noindex header to accidentally carry into production. Robots.txt allows crawlers to read the noindex instruction.
- Intended canonical domain: `https://www.equilibriocoachingbyerin.co.uk`, confirmed from Erin’s domain purchase on 14 December 2026. Production builds stop with a clear error until `SITE_INDEXABLE=true` is explicitly configured for Production after domain verification and launch approval. If present, Vercel's production-domain environment value must match. A preview remains noindex even when that flag is inherited.
- `@vercel/analytics` is installed but inactive. Set `VITE_ANALYTICS_ENABLED=true` and enable Web Analytics in Vercel only at the approved launch. Update the privacy copy then.

## Enquiries

Uses Web3Forms browser-side JSON submissions with the public form key in `src/site.js`. **The delivery recipient must be confirmed in Web3Forms settings; an access key alone does not identify its recipient.** Both forms use the same key, visitor email as Reply-To, fixed routing fields, consent, a hidden bot checkbox, a 20-second timeout, strict boolean success validation and retained input on errors. A prefilled direct-email draft to Erin remains available after failure. Inbox delivery through the new service is not yet confirmed.

**Recipient receipt confirmed by supplied evidence on 13 December 2026.** Erin's screenshot shows FormSubmit delivered test EQ-1212-A, submitted on 12 December 2026 at 13:39 UTC, from deployment `equilibrio-coaching-preview-9gfxlms1h-joseph-millbanks-projects.vercel.app`. The pending-delivery review notices have been removed; direct email remains available and strict response/error handling remains in place. This is evidence of that test reaching Erin, not a guarantee for every future submission or source URL. A separate terminal retest EQ-1213-A against the rolling branch alias timed out after 25 seconds on 13 December; no receipt is claimed for that retest. Browser test EQ-1213-B from the current rolling alias also hit the existing 15-second timeout and retained the message; no browser console error was logged. Current shared-link reliability remains unresolved despite confirmed earlier receipt.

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
3. Recipient receipt of EQ-1212-A is evidenced by Erin’s screenshot; recheck both public form entry points on the final launch domain.
4. Confirm the consultation calendar's availability and client image/quote permissions.
5. Approve privacy details, business identity, domain ownership and the final site.
6. Follow `docs/launch-seo.md`, including the live-domain checks and Search Console verification. Enabling production builds alone does not approve a custom-domain release.

## SEO verification

`npm run build` renders all three pages into HTML and validates headings, unique metadata, canonical URLs, Open Graph/Twitter cards, JSON-LD, images, internal links/anchors, crawl files and 404 content. `npm run test:seo` exercises a local indexable production build and verifies the launch guards, without deploying it. Both run in GitHub Actions. `npm run audit:live` is reserved for the approved custom-domain release and checks actual HTTP responses, redirects, indexing headers, crawl files and missing-page status.


## Design revision — closer to Move by Paige

The updated preview uses a warm photo-backed introduction with an opening two-step enquiry form, consistent sans-serif headings, rounded cards, a six-frame photo gallery, six client comparisons on the homepage carousel and Results page, and a full-image dialog. Yellow actions and muted gold sections retain Erin's identity.

There are 15 distinct supplied photo/comparison assets displayed across the three pages, compared with five in the first preview. Four added client comparisons were cropped from supplied Instagram screenshots to remove surrounding app controls; faces already obscured in the source stay obscured. Comparison images use contain and can be enlarged. No names, timeframes, prices, scores or outcomes were added. Photographer marks on competition photos remain visible; studio proof images were excluded.

The new opening enquiry uses the same FormSubmit workflow as the Coaching page. Goal selection, step navigation, required-field handling, carousels, image dialogs and mobile navigation were checked in-browser. Inbox delivery remains unverified; the preview notice remains.

Both homepage carousels use fractional GPU transforms for continuous movement (photos 22 pixels/second; results 18 pixels/second). Pause converts the rail to native scrolling; Resume explicitly restarts it, including while the control remains hovered or focused. Arrows and horizontal dragging pause movement until Resume. Vertical wheel scrolling and hover do not silently stop it. Offscreen, hidden-page and open-dialog suspension is separate from the visitor's pause choice. Reduced-motion preference starts playback paused, with an explicit Resume available. Duplicated visual sets remain excluded from keyboard/screen-reader navigation.

## Erin's December 11 revision

- Replaced the star character with the supplied gold monogram, cropped from Erin's new offer artwork. The header wordmark uses a rounded, self-hosted Fredoka font; the footer retains the supplied logo artwork. A standalone high-resolution logo would allow a sharper export later.
- Bright yellow navigation, bolder headings and warm chocolate details follow Erin's updated direction. Coaching and event images fill their cards; client comparison images still preserve the full supplied comparison.
- Level Up is explicitly Premium 1:1 Coaching, with weekly check-ins, weekly 1:1 calls available, app-based training/nutrition, monthly education, habit coaching and community support, sourced from the new Level Up graphic.
- Plan-only copy now describes set 10-week plans with macro targets only. Strength to Strength (3/4 days), Hybrid on the go (4–5 days) and Hybrid Level Up (5-day split) are sourced from the new plan graphic. Pricing/checkout remains enquiry-only until supplied.
- The gallery now connects photos to coaching: training support, check-ins, the app, strength technique and hybrid goals. Twelve comparison cards incorporate all nine newly supplied client comparison images; three replace lower-quality older screenshots.
- Two short supplied client clips are optimised as MP4 with their original audio tracks retained. Controls, posters and preload=none prevent automatic audio/downloads. The training clip appears on Home; the comparison clip appears on Results. The long competition video and dated local-class promotion remain out of the page pending a specific edit/use.
- Original new archive: 59 image files and seven video files. Working archive extraction and media review files remain outside the repository.
- Preview and simulated production SEO tests pass; enquiry delivery remains unverified while the FormSubmit activation mismatch is investigated.


## December 12 carousel and spacing correction

The earlier control could display Play while a section-wide hover flag still prevented animation. Keyboard focus and vertical wheel input could also leave it paused. Those conflicting rules were removed. The new control labels are Pause/Resume with an explicit pressed state.

Client carousel card widths now follow each supplied comparison's aspect ratio at a common image height. Results-page images use natural proportions in columns. Removed padded image mats, borders and repetitive progress headlines; retained full-image buttons. Client comparisons are not cropped to fill a mismatched frame.

Verified on deployed preview commit 19772ed: movement advances, Pause holds exact position, Resume advances while the control is still hovered, Next pauses and advances, mobile drag changes the scroll position and Resume restarts, reduced-motion switches to paused, image widths follow card widths without overflow, and the full-image viewer opens/closes. Desktop 1440×1000 and mobile 390×844 were checked. Browser error log was empty. Build and simulated production SEO checks passed.


## December 13 screenshot feedback

Home Client Progress and How It Starts now use the same chocolate background, yellow headings and cream body copy. The opening headline returns to the earlier lighter 500 weight and is yellow, while the bright header and supplied monogram remain. Erin's inbox screenshot confirms receipt of EQ-1212-A; outdated delivery-pending review notices were removed. Runtime form failures still preserve the enquiry and offer direct email.

## Community walks — December 13

Added the four supplied community photographs to a dedicated Home section, with a short community-walks feature on Coaching and a footer link. Images retain their full frames, open in the shared photo viewer, and have responsive WebP exports and dimensions. Community photos use their own captions in the viewer; client-comparison captions remain specific to client progress.

Copy states that Erin organises community walks and invites visitors to ask about upcoming walks/how to join through direct email. No location, frequency, dates, price, eligibility or inclusion in a coaching package is asserted. The walk enquiry link opens the visitor's email app with the subject Community walks; it does not depend on the currently intermittent FormSubmit flow.


## December 13 email reconnection

Removed the old inline submission handler and rebuilt both forms around `src/enquiry.js`, using one recipient from `src/site.js`. FormSubmit's standard browser AJAX endpoint remains the transport, with an explicit source URL, a reference per attempt, fixed routing fields, strict success checks, double-click protection and no automatic retries. Slow-service messaging appears after eight seconds; the client allows up to 45 seconds for confirmation.

Diagnostics found a direct FormSubmit request returned HTTP 500 after 36 seconds (EQ-1213-C). A separately tested Vercel server transport was rejected by FormSubmit with HTTP 403 in 109 ms (EQ-0C057AD4; test name EQ-1213-D). That rejected server transport was removed rather than left as the live route. This is still a provider reliability problem; the rebuild is not evidence of inbox delivery.

If automatic delivery is not confirmed, the form retains all fields and shows **Email this enquiry directly**. This opens a prefilled draft in the visitor's email app for them to review and send; it does not claim to send mail automatically. The six enquiry regression tests cover the fixed recipient, source/reply details, activation errors, rejected/malformed/timeout responses, preserved content, email-draft fallback and duplicate clicks. `npm run test:enquiry` runs locally and in GitHub Actions.


## Web3Forms replacement

Joe supplied the new public form key. FormSubmit has been removed from active form actions, JavaScript and privacy copy. Recipient configuration and inbox receipt require confirmation before calling email delivery functional. Historical FormSubmit test receipts above do not establish Web3Forms delivery.

Live preview test EQ-W3-A was accepted by Web3Forms and its email was found in Joe's connected Gmail inbox (subject reference EQ-16A5B081). This confirms the current form routes to josephmillbank1992@gmail.com, not yet Erin. Joe must change/verify the form recipient in Web3Forms before an Erin delivery retest. The site cannot override the recipient bound to a Web3Forms key.
