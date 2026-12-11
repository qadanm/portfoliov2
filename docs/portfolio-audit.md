# Public portfolio audit

**The local candidate passes the P1, P2, and P3 checks.** The [P3 verification](#p3-verification) records sitemap and App Store delivery, the Home font comparison, and the full P1 and P2 regression runs. The findings below describe the candidate as first audited.

Reviewed December 10, 2026, Pacific time. The candidate is the complete local production build, including PermitPath and the portfolio-wide revision. The pre-release baseline was qadan.co at `329de58`. The public project pages, registries, and app listings serve as evidence for their portfolio entries. [Baseline GitHub Pages deployment](https://github.com/qadanm/portfoliov2/actions/runs/43571171191)

## Coverage

| Area | Evidence collected | Result |
| --- | --- | --- |
| First visit | Independent rendered-site walkthrough at phone and desktop widths, with first actions, task completion, wrong turns, and screenshots | Hiring, App Store, project-source, and deep-link journeys worked. The order of the proof and actions added detours. |
| Project evidence | Nine case studies, their visible cards and thumbnails, social images, original media, published listings, releases, and public company pages | Several specific claims and captions need correction. Unverified claims are listed separately. |
| Accessibility and interaction | 128 axe scans across 16 routes at 320, 390, 768, and 1440 CSS px in light and dark modes. Chrome keyboard, failure-state, motion, and reflow tests, with native Safari spot checks | No automated violations. Manual checks found defects that axe missed. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) |
| Delivery | Raw HTTP and built HTML for 15 indexable candidate paths, 13 legacy variants, 404 behavior, 42 internal destinations, 134 referenced local assets, and 18 external link destinations | Internal destinations, local assets, and sitemap targets resolved. Legacy status, robots rules, and one social image declaration need attention. |
| Performance | 27 cold mobile Lighthouse runs, three for each of five candidate routes and four equivalent live routes. Raw reports and traces retained | The candidate improved MagTek and Work. Home and CarSpotter carried more bytes and had higher median LCP in this sample. Field performance is unverified. |

The evidence bundle contains the original screenshots, structured observations, HTTP crawl, and lab traces. Paths such as `delivery/http-crawl.json` in this report are relative to that bundle. Its scripts run against the candidate preview, with form responses intercepted and synthetic inputs only.

## P1 verification

Retested December 10, 2026, Pacific time, on the complete local production candidate. `npm run build` passed. `npm run test:p1` passed 26 tests using installed Chrome 159 on macOS 26.6.2. The axe sweep covered 16 routes, including the custom 404, at 320, 390, 768, and 1440 CSS px in both themes. All 128 scans returned zero automated violations and no document-level horizontal overflow. The visitor smoke test reached platform work, Contact, both App Store links, the Elmulator repository, and a direct CarSpotter chapter. The full results are in `p1-verification/playwright.json` in the evidence bundle.

At Chrome’s 200% page zoom, the 1280px desktop viewport reflowed to 640 CSS px without horizontal overflow on Home, Work, Contact, the Elmulator proof, both CarSpotter chapters, and Smart Router installation. Keyboard checks covered skip-to-content, Contact validation focus, the Elmulator source link, and both preview descriptions. See `p1-verification/chrome-zoom-200.json`.

Desktop Safari 26.6.2 displayed captions on both previews during muted and unmuted playback. Starting the iPad preview paused the iPhone preview. At 200%, the previews stacked. Tab reached each video and its description in order, and Enter opened both descriptions. The macOS accessibility tree exposed the Contact email link, form heading, all four field labels, and submit button. A complete native Contact tab sequence was unverified. At 390 CSS px, Playwright WebKit 27.2 selected both default English tracks and rendered the correct-answer cue at each cut’s reveal. See `p1-verification/safari-native.md`, `p1-verification/webkit-captions.json`, and the two WebKit screenshots.

| Finding | Verified result |
| --- | --- |
| P1-01 · Contact | Disabling JavaScript, blocking the built contact module, or building with an explicitly empty key left an email link and no mounted form or outgoing submission. Valid Enter and button submissions sent mocked POSTs. Invalid fields received focus. Provider rejection, HTTP error, and network error left the draft and announced a retry option. Repeated activation while pending produced one POST. Success received focus and survived repeated initialization. |
| P1-02 · Elmulator motion | The dated CI figure stayed still in both motion settings. At 320px it remained readable with JavaScript disabled. The standalone SVG renders without animation. |
| P1-03 · CarSpotter walkthrough | The question, Ram 1500 TRX reveal, and separate Progress screen matched the decoded assets, captions, and alternative text. Chrome loaded the 480w images at 390px and the 720w images at 1440px with a 2× pixel ratio. The Home clue still revealed its Toyota Camry by keyboard. |
| P1-04 · Elmulator evidence | The dated figure cites the full 73-test Swift run and describes three scenarios from that job. Home, Work, and the Advisor Platforms next link all decoded the revised thumbnail. The share image and standalone SVG resolved. [CI run](https://github.com/qadanm/elmulator/actions/runs/47515922393) |
| P1-05 · Smart Router | Both layouts show the declared dependency, separate allowance export, and 822 passing tests across 75 files for 0.6.1. The install example and direct chapter link still work. [Published manifest](https://registry.npmjs.org/@qadanm%2Fopencode-smart-router/0.6.1) · [Release CI](https://github.com/qadanm/opencode-smart-router/actions/runs/42343333964) |
| P1-06 · CarSpotter captions | Both players have English captions on by default, including in narrow layouts where Safari can hide the caption control. The distinct tracks serve as `text/vtt`. FFprobe parsed 14 iPhone cues and 12 iPad cues. Chrome checked timing after seeking, keyboard access to both descriptions, and pause-on-second-play. The MP4s still wait for playback or an explicit load. |

**Reproduce locally.** Run `npm ci` and `npm run test:p1` with Google Chrome installed. The suite starts two loopback previews in temporary directories and intercepts contact submissions.

Live email delivery, spoken VoiceOver output, and iPhone hardware remain validation items V-02 and V-03.

## P2 verification

Retested December 10, 2026, Pacific time. The production build passed. On Node 20 with Chrome 159, all 26 P1 regressions and all 39 P2 tests passed. Across 16 routes, the 128 axe scans at 320, 390, 768, and 1440 CSS px in both themes found zero automated violations and no document-level horizontal overflow. OBD Reader replaces ChatOBD2 as an independent, in-development project. Both retired case URLs open Work.

| Finding | Verification |
| --- | --- |
| P2-01 · Platform discovery | Home links directly to the Work platform section. The platform heading and both cases appear on arrival at 390×844 and 1440×900. The independent work path still starts with See my work. |
| P2-02 · Early case actions | The three App Store links, the two npm links, and Elmulator’s GitHub link are visible in the opening viewport at both tested sizes. Tab reaches the primary action before Contents. Existing secondary links and closing actions remain available. |
| P2-03 · MagTek contribution | The opening view identifies Moe’s 100-plus shared Razor partials and one use of the hero partial. The body attributes the transaction volume and uptime figures to MagTek. |
| P2-04 · Contact timeout | Stalling the response headers or body left a visible email option. At 10 seconds the mock was aborted, the form retained the draft, and Send became available. Focus stayed on the email link. A late response could not complete a second submission or announce success. |
| P2-05 · Legacy links | All 39 raw preview requests returned forwarding HTML with HTTP 200. The matrix covered 13 pages with and without trailing slashes and as explicit `index.html` files. Browser forwarding worked without JavaScript. The 15 canonical sitemap entries exclude the forwarding pages. Unknown cases returned HTTP 404. The production host may normalize a slashless URL before it serves the HTML. |
| P2-06 · Home media | The answer is requested when the native disclosure opens by pointer or keyboard. It worked without JavaScript in Chrome and WebKit and in Chrome’s forced-colors mode. VINly used the 33,046-byte 768w variant at a 412px viewport and 1.75× device pixel ratio. |
| P2-07 · CarSpotter posters | The two small posters totaled 13,074 bytes. The full JPEGs loaded near the campaign frames without changing their dimensions. The MP4s remained deferred. Native playback, default captions, and the descriptions worked with JavaScript disabled. |
| P2-08 · Smart Router share image | The new 1200×630 JPEG URL matches Open Graph, Twitter, and article metadata. The project name and actual decision panel stay visible in the 600×300 share crop. The earlier image URL still resolves. |
| P2-09 · Case contents | Desktop and mobile share the same proof links and order. The browser landed below the header and kept the chapter in view after reload. The mobile return link focused Contents. Browser Back restored the previous chapter, and the native controls worked with JavaScript disabled. |
| P2-10 · Elmulator dependencies | The case limits the zero-dependency fact to Python and explains that Nordic’s CoreBluetooth-Mock is linked by the optional Swift bridge. The linked manifest names the bridge and its dependency. |
| P2-11 · OBD Reader | Home, Work, About, Approach, Uses, and related case links describe the new project. Three original simulator captures from `fc1b126` match their recorded hashes and retain their synthetic data labels. The case marks the project in development. The former pricing and exclusivity claims are absent from the inspected pages and social metadata. |
| P2-12 · Mobile navigation fallback | Work and Contact remained reachable with scripts disabled, with the header module blocked or delayed, and without dialog support. The enhanced menu opened by touch and keyboard, closed on Escape and resize, and returned focus. Activating the delayed menu left the main content and heading at the same document position. |

Chrome’s actual 200% page zoom passed on ten routes, including the platform landing and case fragments. Desktop Safari 26.6.2 verified the platform jump, MagTek and OBD Reader proof navigation at 200%, and the CarSpotter iPhone poster, playback, and default captions. Playwright checked both CarSpotter cuts. The OBD Reader case uses simulator evidence. Live email delivery and physical iPhone, adapter, and vehicle behavior were outside this local verification. See `p2-verification/chrome-200-zoom.json` and `p2-verification/safari-native.md`.

### Matched cold mobile loads

Three cold, no-scroll Lighthouse 13.8 runs per build and route used Chrome 159 at 412×823 CSS px, 1.75× device pixel ratio, and the same simulated network and CPU settings as the initial audit. Both local production builds included the P1 fixes.

| Route | Median transfer before → after | Median LCP before → after | Median CLS before → after |
| --- | ---: | ---: | ---: |
| Home | 963.5 → 692.5 KiB | 1.81 → 1.88 s | 0.0269 → 0.0269 |
| CarSpotter | 994.7 → 726.2 KiB | 1.73 → 1.06 s | 0.0002 → 0.0002 |

The 80.4 KiB Home answer stayed out of all three final initial waterfalls. The clue request stayed the same, and VINly transferred 32.5 KiB instead of 190.4 KiB. CarSpotter transferred 13.3 KiB for the small posters in place of 226.8 KiB for the full-size stills, and neither MP4 downloaded during the cold runs. An initial comparison identified a header handoff shift on both routes. The final header keeps the same layout as navigation becomes ready, and the repeated comparison returned to the pre-edit CLS on both routes. See `p2-verification/performance.ndjson`, `p2-verification/lighthouse/`, and `p2-verification/pre-header-fix/`.

Run `npm run test:p1` and `npm run test:p2` with Google Chrome installed. The test fixtures build in separate temporary project directories to isolate Astro’s generated files. The browser reports, responsive screenshots, OBD Reader capture provenance, and measured request logs are in `p2-verification/` in the audit evidence bundle.

## P3 verification

Retested December 10, 2026, Pacific time, using the completed P2 production build as the baseline. The production build passed. On Node 20 with Chrome 159, all 26 P1, 39 P2, and 7 P3 tests passed. The 128 axe scans covered 16 routes at four widths in both themes and found zero automated violations or document-level horizontal overflow. The delayed mobile header, script-disabled forwarding, contact recovery, Home reveal, and CarSpotter poster and playback checks all passed again.

| Finding | Verified result |
| --- | --- |
| P3-01 · Sitemap dates | The index and child sitemap were byte-identical across two fresh builds and omit `lastmod`. The P2 crawl still found the exact 15 canonical URLs and confirmed all 39 forwarding requests, the robots sitemap pointer, and real 404s for unknown case slugs. |
| P3-02 · Home introduction | The lead’s fallback now matches Inter’s width and vertical metrics. With Inter held until fallback text had painted, the old Chrome build reproduced a 0.0269 hero shift at 412 CSS px. On the final build, no lead word changed lines and the heading, lead, actions, and clue boxes kept their positions at 320, 390, 412, 768, and 1440px in Chrome 159 and Playwright WebKit 27.2. Chrome recorded no hero shift after Inter loaded. All five offline widths remained readable with the font stylesheet blocked. |
| P3-03 · CarSpotter App Store link | The Home and About links and the two case badges use the same listing URL from the project record. Accessible labels, tracking identifiers, and tab behavior passed. A separate Apple GET returned HTTP 200 with zero redirects and the correct canonical URL, title, and product ID. The retired Apple URL returned HTTP 301 to that listing. [Current App Store listing](https://apps.apple.com/us/app/carspotter-daily-car-quiz/id6777868215) |

Three matched cold mobile Lighthouse 13.8 runs per build used Chrome 159 at 412×823 CSS px and 1.75× device pixel ratio. Home’s median CLS fell from **0.0269 to 0**. All three final runs reported zero CLS. Median LCP was 1.83 s before and 1.81 s after. Median transfer was 692.5 KiB before and 692.6 KiB after. Each run fetched the same clue and three font files. The answer image stayed out of all six cold waterfalls. See `p3-verification/performance.ndjson` and the Lighthouse reports and traces.

Native Safari 26.6.2 verified the Home introduction and actions at 200% page zoom. Return opened and closed the clue while focus stayed on the control. The platform shortcut landed below the header, and the opening CarSpotter badge stayed in view. Safari exposed all four exact App Store destinations. See `p3-verification/safari-native.md`.

Run `npm run test:p3` with Google Chrome installed for the sitemap, blocked-font, and exact App Store link checks. The raw test reports, the font response hashes and geometry measurements, and Apple’s response are in `p3-verification/` in the audit evidence bundle.

## Confirmed findings

### P1 findings from the initial audit

#### P1-01 · A failed contact script exposes form fields in the address bar

- **Task and evidence.** Send a message at `/contact/`. With JavaScript enabled and the contact module unavailable, the form stayed active. The controlled local test caught native GET navigation with contact field names in the query string. The audit recorded presence only, used synthetic fields, and intercepted outgoing requests. The markup defaults to GET because it has neither a method nor an action. Personal details and message text could enter browser history or request logs when the enhanced component fails. See `accessibility/interactions.jsonl` and [ContactForm.astro](../src/components/ContactForm.astro).
- **Change and acceptance.** Keep the email link available and make the form unable to submit until initialization succeeds. Add a safe non-GET fallback posture as defense in depth. In an intercepted local test with the module unavailable, activating either Enter or the visible action leaves the URL free of submitted fields. Repeat with the working module and confirm exactly one intercepted POST and a readable success or failure state.
- **Effort.** S. Shared contact form and one browser regression fixture.

#### P1-02 · Elmulator’s terminal plays indefinitely alongside the case text

- **Task and evidence.** Read `/work/elmulator/` with reduced motion enabled. The terminal changed between screenshots taken 4.3 seconds apart. Its SVG contains six nine-second loops plus a one-second cursor loop. The figure has no pause control and its styles contain no reduced-motion query. The independent browser check reproduces the motion that axe missed. See `accessibility/elmulator-reduced-motion-start.png`, `accessibility/elmulator-reduced-motion-4s.png`, and [the SVG](../public/images/elmulator/demo.svg). [WCAG 2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- **Change and acceptance.** Use a static log by default. If the timing adds meaning, make playback opt-in and give it a native stop or pause control. With default or reduced-motion preferences, the figure stays still until play is deliberately requested. Verify by comparing two captures and operating the controls with the keyboard.
- **Effort.** S for a static excerpt. Coordinate with P1-04 so the same replacement fixes both concerns.

#### P1-03 · CarSpotter’s flagship walkthrough names the wrong car and screen

- **Task and evidence.** Follow the example in `/work/car-spotter/#loop`. The paragraph says the three figures show one Toyota Camry question, its reveal, and the completed five-car result. The question and reveal show a Ram 1500 TRX. The third figure is the Progress screen. The reveal’s alt text also says Toyota Camry. The evidence conflict is visible in the central walkthrough. See `content/app-source-board.webp` and [the case template](../src/pages/work/%5Bslug%5D.astro). The separate homepage photo study does show a Camry.
- **Change and acceptance.** Identify the actual car and label the Progress screenshot as a separate screen, or show the matching result from that recorded run. Compare the caption and alt text against the decoded images on phone and desktop. The walkthrough and the homepage study describe their own cars and screens accurately.
- **Effort.** S for copy and alt text, M if a matching result needs a new capture.

#### P1-04 · Elmulator’s illustrative terminal is described as a recorded CI run

- **Task and evidence.** Verify that Elmulator works in CI at `/work/elmulator/`. The cover and demo author literal terminal lines, including a three-test result. The figure introduces them as a recorded run. The linked public CI evidence does support scripted BLE and logs a 12-test example plus 73 tests in the full suite, but it does not establish the authored graphic as a recording. See the [SVG source](../public/images/elmulator/demo.svg) and the [actual CI run](https://github.com/qadanm/elmulator/actions/runs/47515922393).
- **Change and acceptance.** Show a dated excerpt from the matching public run with its URL, or call the diagram an illustration and keep a separate link to CI evidence. Every literal count and line presented as output can be traced to the linked run.
- **Effort.** S. Coordinate with P1-02.

#### P1-05 · Smart Router’s published package contradicts the dependency claim

- **Task and evidence.** Check what will install from `/work/smart-router/#installation-and-updates`. The text calls the npm package free of runtime dependencies. Release 0.6.1 declares `@opencode/plugin` 2.2.5 as a dependency. The plugin entry is bundled and the allowance module has its own export. Those are different claims. The same case presents 759 tests across 63 files without a version, while the 0.6.1 release job reports 822 across 75. [Package registry](https://registry.npmjs.org/@qadanm%2Fopencode-smart-router/latest) · [Release CI](https://github.com/qadanm/opencode-smart-router/actions/runs/42343333964)
- **Change and acceptance.** Describe the bundled plugin entry and the standalone allowance export separately. Remove the zero-dependency claim for the published plugin. Date any retained count against the exact release job. A reader can reconcile the installation text with the published manifest and its cited run.
- **Effort.** S. Shares version evidence with P2-08.

#### P1-06 · The two CarSpotter previews have meaningful sound without captions

- **Task and evidence.** Watch the App Store previews in `/work/car-spotter/#campaign` without relying on hearing. The iPhone and iPad MP4s each have a 28.864-second stereo AAC stream. The case explains that the game’s answer and transition cues are part of the cut. Neither video has a caption track. Chrome automation reports the missing track, and inspecting the media distinguishes it from the silent Smart Router demo. See `accessibility/media-streams.txt` and [the preview markup](../src/pages/work/%5Bslug%5D.astro). [WCAG 2.2 prerecorded captions](https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html)
- **Change and acceptance.** Add synchronized WebVTT tracks for meaningful cues to both aspect ratios and check that the adjacent text covers any substantive visual information a visitor would otherwise miss. On both players the caption option is offered, cue timing matches the cuts, and captions describe the game state where sound carries it.
- **Effort.** M. View both cuts with and without the audio and time the captions against the source.

### P2 findings from the initial audit

#### P2-01 · A hiring visitor has to switch from the app list to platform work

- **Task and evidence.** Find a frontend or design-systems example from `/`. The hero explains that Moe runs eleven sites at MagTek and its inline MagTek link is a working shortcut. The stronger “See my work” action opens a list of independent apps while the only image in the first viewport is CarSpotter. At 390×844, the home platform section starts at 3,921 CSS px and the Work section starts at 1,203 px. The fresh reviewer first used Work, then the Platform work jump. The jump worked on the settled retest. See `walkthrough/` and `delivery/placement.json`.
- **Change and acceptance.** Give platform work an explicit, visible path alongside the general Work action, or make the Work landing communicate both app and platform paths with equal clarity. In a fresh hiring walkthrough at 390 and 1440 px, a reviewer can choose a platform case without scrolling through the app cards, and app discovery still has a clear path.
- **Effort.** S for link and labeling, M for a revised landing hierarchy. Prefer the small change first.

#### P2-02 · Project download and install actions sit after the full cover

- **Task and evidence.** Reach an App Store listing or source link from a direct case-study visit. At 390×844 the first App Store action starts at y=982 for PermitPath, y=1,012 for CarSpotter, and y=851 for VINly. vinplain’s source/install/website row starts at y=896. On desktop, PermitPath’s first badge starts at y=1,115 on a 900 px viewport. App status appears earlier, so visitors can see that the app shipped before finding the link. Home’s direct badges are a working alternate path. See `delivery/placement.json`.
- **Change and acceptance.** Put one project-specific primary destination next to the status or intro, keeping detailed actions where they support the story. Verify that direct PermitPath, CarSpotter, VINly, and vinplain visits show their primary destination on the opening 390×844 and 1440×900 screens and preserve a sensible keyboard order.
- **Effort.** S–M. Shared case header and per-project action priority.

#### P2-03 · MagTek’s strongest personal proof sits below the platform headline

- **Task and evidence.** Identify what Moe built at `/work/magtek-platform/`. The report properly separates MagTek’s $11B processed and Magensa cloud uptime from the 100+ shared Razor partials and the homepage rollout. The latter details are reached after the cover. At 390×844 the facts begin at y=953. The fresh reviewer had to read past the opening to encounter the component count and the carousel migration. See `walkthrough/`, `delivery/placement.json`, and [the case narrative](../src/content/build/magtek-platform.mdx).
- **Change and acceptance.** Surface one scoped implementation example in the opening copy, such as a component adopted across existing sites. A hiring reviewer scanning the direct entry can name the owner’s concrete contribution and distinguish it from the company figures. P2-09 supplies direct jumps to the visual proof.
- **Effort.** S. Case opening and facts.

#### P2-04 · A stalled contact request leaves Send disabled with no recovery

- **Task and evidence.** Send a message under a stalled connection at `/contact/`. A never-resolving mock left Send disabled with “Sending…” after twelve seconds. No failure, recovery, or progress message appeared in the live status region. An explicit error and offline rejection do recover and preserve the form values. See `accessibility/interactions.jsonl`.
- **Change and acceptance.** Add a bounded request deadline and a polite recovery message, preserve the fields, and make the email fallback available while pending. A deliberately stalled mock recovers by the documented deadline. A retry sends one request and a late response cannot create a duplicate success state.
- **Effort.** S–M with P1-01, because both change the same state machine.

#### P2-05 · Legacy links rely on HTML refresh and are blocked from ordinary crawlers

- **Task and evidence.** Follow an old project citation or migrate indexed links. Candidate and live `/build/`, `/build/car-spotter/`, and `/design/` return HTTP 200 with canonical plus immediate refresh. Live slashless requests get a 301 to the old slash URL before that response. Both robots files disallow these routes, and the candidate refresh target points to the live domain even during local preview. The browser fallback exists and the legacy paths are absent from the sitemap. See `delivery/http-crawl.json`, [robots.txt](../public/robots.txt), and [Astro config](../astro.config.mjs).
- **Change and acceptance.** Allow crawlers to fetch these legacy landing responses and retain their working fallback on GitHub Pages. Correct the comment that promises HTTP 301. If an existing response layer can issue status redirects without a hosting migration, make a single 301/308 to the slash-form canonical. Verify old bookmarks reach the intended content, the new sitemap stays canonical, and the status recorded by the crawl matches the chosen hosting mechanism. [Google’s redirect guidance](https://developers.google.com/search/docs/crawling-indexing/301-redirects)
- **Effort.** S for the robots and static behavior. M only if existing edge controls can add real redirects.

#### P2-06 · Home preloads the answer to a reveal before anyone opens it

- **Task and evidence.** Open Home on a cold mobile visit. The photo clue is correctly prioritized and is the measured LCP element. Chrome also fetched its hidden full-car answer on every candidate run, transferring about 80 KiB before any interaction. The same run pulled a ~190 KiB source for the lower VINly card. The candidate median was 1.88 s LCP and 959.4 KiB total versus 1.59 s and 897.7 KiB on live. See `performance/samples.ndjson` and [WorkReveal.astro](../src/components/home-hero/WorkReveal.astro).
- **Change and acceptance.** Keep the clue’s high priority. Load a size-appropriate answer after relevant intent, with a usable fallback for JavaScript-disabled visits. Give the lower VINly card a responsive source set for its actual slot. In three matched cold loads with the reveal untouched, the answer stays out of the initial waterfall and the VINly asset selected at 412 px is smaller. Clicking, keyboard activation, and the no-script path still show the full car.
- **Effort.** M. Responsive art output, native disclosure behavior, and trace verification.

#### P2-07 · CarSpotter’s distant video poster still transfers on the opening load

- **Task and evidence.** Open `/work/car-spotter/` from an external link. The initial no-scroll lab load fetched the two App Store preview posters, about 128 and 99 KiB, even though their chapter is far down the case. Candidate total was 992.2 KiB and 1.81 s median LCP. Live was 902.8 KiB and 1.22 s. The two posters also loaded on live, so they are an inherited cost rather than the proven cause of the delta. See relative request entries in `performance/samples.ndjson`.
- **Change and acceptance.** Load poster media as its chapter approaches or with a stable lightweight preview in front of the native video. Keep shared-playback and keyboard behavior. On a fresh unscrolled visit both full-size posters stay out of the initial waterfall. After reaching the chapter, posters and manual playback appear without layout shifts or early video-body fetches.
- **Effort.** M. Shared video component and fallback for script-disabled reading.

#### P2-08 · Smart Router’s share card has stale release badges and mismatched dimensions

- **Task and evidence.** Share `/work/smart-router/`. The card still says npm v0.4.0 and 759 tests. The actual JPEG is 1200×675, while the HTML declares 1200×630. Candidate and live have the same mismatch. See `content/og-board.webp`, `delivery/http-crawl.json`, and [the actual card](../public/og/smart-router.jpg).
- **Change and acceptance.** Use a dated snapshot with an honest label or an evergreen card without release and test badges. Export and declare the same canvas size. Check the built HTML and decoded image, then see that the headline and proof stay visible in a share crop.
- **Effort.** S. Use the release data from P1-05.

#### P2-09 · Case contents omit the evidence sections people came to see

- **Task and evidence.** Jump to project proof while scanning a case. The shared menu is built from MDX headings. Screenshots and demos authored in the case template are omitted on MagTek, InvestCloud, ChatOBD2, VINly, and Elmulator. For example, the MagTek product and Magensa screenshots are absent from the list, and the reader who found them had to scroll each time. The same discrepancy affects the case’s public website, pipeline, or CI visuals in other projects. The mobile contents control also scrolls away after a jump. Existing listed links land correctly below the header in the tested views. See `content/position-audit.json`, `walkthrough/walkthrough.md`, and [the chapter generation](../src/pages/work/%5Bslug%5D.astro).
- **Change and acceptance.** Give the meaningful gallery sections stable IDs and add them to the same desktop and mobile chapter list. Provide a small in-flow way back to Contents from long evidence sections, without a fixed overlay. At 390 and 1440 px, each named evidence section is reachable by keyboard from Contents, stays visible below the header, and its direct fragment still works on reload.
- **Effort.** M. Shared navigation, section metadata, and hash regression checks.

#### P2-10 · Elmulator’s dependency count hides the Swift mock bridge dependency

- **Task and evidence.** Assess what elmulator introduces to an app’s test target. The facts and body present zero third-party runtime dependencies without scope. The tagged Swift manifest declares Nordic’s CoreBluetooth-Mock as a dependency of the `ElmulatorCoreBluetoothMock` target, while the base Python package and other Swift cores omit it. See [the case](../src/content/build/elmulator.mdx) and [the v0.3.3 Swift manifest](https://github.com/qadanm/elmulator/blob/v0.3.3/Package.swift).
- **Change and acceptance.** Scope the claim to the independently dependency-free parts and name the bridge dependency. The reading matches the installation choice tested against the relevant manifests, including when the mock bridge is selected.
- **Effort.** S. One fact field, a line of body copy, and a manifest citation.

#### P2-11 · ChatOBD2 screenshots make unqualified pricing and exclusivity claims

- **Task and evidence.** Judge whether ChatOBD2 can be bought or evaluated at `/work/chatobd2/`. Home and Work identified field testing or QA, but the case caption described the pricing matrix in the present tense. Its screenshot advertised $9.99 and $19.99 per month. A separate image called it the only OBD app with its capability. The audit found no verified public storefront for these offers. See `content/concept-source-board.webp` and the retained case and artwork in `p2-verification/retired-chatobd2/`.
- **Change and acceptance.** Date or label the pricing and competitive graphics as field-test or concept material, if the owner confirms that provenance. Cut the exclusivity language or support it with a current bounded comparison. A reader seeing any crop or caption comes away with the same release status as the opening case header and does not infer a live price.
- **Effort.** S for labels and crop. M only if approved current material replaces the screenshots.

#### P2-12 · The mobile menu stays visible when its client module fails

- **Task and evidence.** Find Work or Contact on a phone when the first-party scripts are interrupted but JavaScript remains enabled. On the 390 px candidate, the modern menu button was visible, the dialog stayed closed, and the static navigation was unavailable. The footer still linked to Work. The same controls work normally and the separate JavaScript-disabled navigation works. See `accessibility/interaction-followup.jsonl`.
- **Change and acceptance.** Keep an in-flow navigation fallback until the menu controller is ready, then switch to the enhanced dialog. Simulate an unavailable client module at 320 and 390 px. Work and Contact remain reachable from the header, no visible control is inert, and the initialized dialog still restores focus.
- **Effort.** S–M. Header initialization, coordinated with the form readiness regression in P1-01.

### P3 findings from the initial audit

#### P3-01 · Sitemap dates describe a build rather than a page update

- **Task and evidence.** Tell crawlers which published pages changed. All 15 candidate sitemap entries report the same exact build timestamp because Astro config uses `lastmod: new Date()`. All 14 live entries likewise use their old build timestamp. Page membership is otherwise correct. See `delivery/http-crawl.json` and [Astro config](../astro.config.mjs).
- **Change and acceptance.** Omit `lastmod` until there is a reliable content date, or derive it from a tracked significant change date. Two builds from unchanged source produce the same sitemap dates and still include all indexable URLs. [Google’s sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- **Effort.** S to omit. M if adding a maintained date source.

#### P3-02 · Late font loading moves the homepage introduction

- **Task and evidence.** Begin reading Home on a cold mobile visit. Two of the three candidate traces registered 0.0269 CLS on the intro paragraph. Lighthouse attributes both to the Inter font loading after initial layout. The live samples measured zero CLS. The candidate still stayed inside the published good threshold in this lab sample. See `performance/runs/candidate-home-2.lhr.json.gz` and run 3.
- **Change and acceptance.** Tune the fallback metrics or reserve the lead’s final line height while keeping the site type. In three repeat mobile traces, the Web Vitals shift attribution no longer lists the introduction or the change demonstrably reduces its movement. Compare against a cold load without fonts and check that the title remains readable.
- **Effort.** S–M. Confirm one fallback adjustment before changing font delivery more broadly.

#### P3-03 · The live CarSpotter badge still uses the retired store slug

- **Task and evidence.** Follow the CarSpotter badge from Home, About, or its case. The href uses `carspotter-daily-car-game`, redirects, and resolves to the correct product ID on the US page titled *CarSpotter: Daily Car Quiz*. The action works. See `delivery/external-links.json` and the [current App Store listing](https://apps.apple.com/us/app/carspotter-daily-car-quiz/id6777868215).
- **Change and acceptance.** Use the current listing link in visible surfaces and read it from the project record. Home, About, and case badge still reach product ID 6777868215 without a stale naming dependency. Leave inbound portfolio aliases intact.
- **Effort.** S. The stable product ID remains authoritative.

## Needs validation

| ID and priority | Where and why | Next step and acceptance | Effort or dependency |
| --- | --- | --- | --- |
| V-01 · P2 | MagTek and Advisor Platforms, especially role and scale statements. The vendor sources corroborate product context and the Chase relationship. They cannot establish Moe’s role, the 11 sites, the 100+ partials, or implementation across 50+ institutions. | Ask the owner to confirm the counting period and scope against a sanitized site and component inventory or a dated rollout record. Attribute company figures exactly and retain personal counts only at the confirmed scope. | Owner or authorized project records. M if reconstructing the inventory. |
| V-02 · P2 | Form delivery at `/contact/`. Config presence was verified and the browser states were tested against mocks. A success state under interception cannot establish delivery to the mailbox. | After P1-01 and P2-04, have the owner authorize one synthetic delivery test for the release environment. Confirm one received message, a correct reply address, and safe failure if configuration is missing. | Owner approval for the one outbound test. S. |
| V-03 · P2 | Screen-reader speech and physical mobile interaction on Home, Work, Contact, and a case. Native Safari exposed names and states, and Chromium proved keyboard behavior. Speech and physical iPhone gestures remain unverified. | Run a short VoiceOver pass on Safari and a physical iPhone pass for menu, chapter jumps, reveal, form error/status, and return focus. Record what is announced once, in order, and whether the controls are operable by swipe and tap. | Available device and VoiceOver session. S–M. |
| V-04 · P2 | Home, MagTek, and PermitPath lab blocking time. Single runs reported roughly 4.68 s, 2.71 s, and 1.03 s TBT, respectively, while their medians were 34 ms, 96 ms, and 0 ms. The two larger traces had a long unattributed task. Field metrics were unavailable. | Repeat on an idle host, before and after the fixes, and trace the menu, reveal, and Work navigation interactions. Investigate only a delay that repeats or is attributable. If real field data is available through an existing source, report the p75 and sample window alongside the lab results. | Quiet test environment. S. |
| V-05 · P3 | Contact’s LinkedIn destination and the two npm page links. LinkedIn returned an interstitial, and npm challenged the crawler with HTTP 403. The expected profiles/packages are linked and the registry confirms both packages. | In a normal signed-in or human session, confirm the profile and the package page can be reached. Keep the working GitHub and documentation alternatives visible. Treat an anti-bot challenge as a separate result from a missing destination. | Human browser session. S. |
| V-06 · P3 | PermitPath artwork and VINly on-device photos. The PermitPath case shows the yellow-arrow workflow from prior store artwork while the current storefront shows a different example. VINly’s author and store material describe local photo handling. | Date the historical artwork if the owner can tie it to a release, and verify the shipped scan behavior before making a stronger privacy claim. The case can retain the older design example with its provenance visible. | Original artwork and, for VINly, the shipped app or a trusted release trace. S–M. |
| V-07 · P3 | Smart Router’s 22.5-second video is silent. Its case already describes routing and failover, but equivalence to the panel’s meaningful on-screen detail has not been checked frame by frame. | Compare the visual-only demo against nearby prose for the chosen route, rejected model, and fallback. If a meaningful step exists only on screen, add a short adjacent text account in the same order. [WCAG 2.2 prerecorded video-only](https://www.w3.org/WAI/WCAG22/Understanding/audio-only-and-video-only-prerecorded.html) | One editorial comparison against the source video. S. |

## Feature opportunities

| ID and priority | Visitor need and evidence | Proposed addition and acceptance | Effort or dependency |
| --- | --- | --- | --- |
| F-01 · P2 | A hiring reviewer needs to see implementation work on Advisor Platforms. The current cover is honestly labeled but leads with a public Chase signup promotion, which cannot demonstrate the CSS or portal work. See `content/concept-source-board.webp`. | Add one owner-cleared, redacted portal view or a clearly labeled schematic tied to a specific responsive, state-mapping, or tenant-branding decision. A reader can identify the constraint, Moe’s part, and the change from the example. Keep public-brand images secondary. | M. Employer publishing clearance or an owner-approved reconstruction. |
| F-02 · P3 | Readers arriving directly at a platform case found relevant work through Next but “All projects” took them back to the app-first section. The walkthrough then had to reselect Platform work. | Offer a plain category return adjacent to All projects, such as “More platform work.” From MagTek and Advisor Platforms, it lands beneath the header in the platform section with a clear focus or heading cue. Keep the full Work route available. | S. Existing category slugs and native anchors. |
| F-03 · P3 | PermitPath’s question review workflow differentiates the work of building the product, but the visible proof is mainly learner-facing. The source contains a review tool and release-bundle validation. | Add one approved, redacted review artifact next to the technical section. An example showing question, source, edit, and review disposition should demonstrate what the gate changed. Prefer one static image and a clear caption. | M. Owner selects safe example and confirms what may be published. |
| F-04 · P3 | A developer opening vinplain found the package through a challenged storefront while the documentation loaded. The installation command is currently visible as part of the cover image, and the case has a CLI example later. | Put the install command in selectable text near the primary actions and label the website “Documentation.” A visitor can copy it without interpreting the image or passing a storefront challenge. Verify it against the tagged README. [Release README](https://github.com/qadanm/vinplain/blob/v0.2.3/README.md) | S. Coordinate placement with P2-02. |
| F-05 · P3 | Hiring visitors can read About and use Contact. The public navigation and those pages have no résumé link. A downloadable version could help recruiter handoff if Moe wants one published. | If approved, add a short, dated, accessible HTML résumé or approved public PDF from About. Test the link, text extraction, and update ownership. A visitor can retrieve it without opening the contact form. | M. Owner-provided public version with contact details and permissions reviewed. |
| F-06 · P2 | CI compiles both sites but currently lacks post-build checks for the regressions found in this audit. See [CI workflow](../.github/workflows/ci.yml). | Add a narrow public-build smoke check for canonical case links, OG dimensions, 404 and the chosen legacy behavior, and the mock contact failure branch. A broken fragment, wrong image metadata, or failed contact safeguard causes the corresponding check to fail. | M. Use the smallest dependable browser fixture plus static assertions. |

## First-visit walkthrough

| Journey | First action and what happened |
| --- | --- |
| Hiring proof and contact | Desktop chose **See my work**, then **Platform work**, then MagTek. Phone used the inline **MagTek** link. The component chapter explained personal contribution. The browser could reach Contact and the visible email route from both cases. |
| Find the California study app | The phone opened PermitPath from Work, recognized the Class C scope, then scrolled to the App Store badge. The desktop opened the correct badge directly from Home. The App Store product ID matched. |
| Find a vehicle record library | The reviewer selected Work → Open source → vinplain. GitHub and project documentation opened. npm received the correct package URL and displayed a browser challenge. |
| Enter a case directly | MagTek and PermitPath chapter jumps landed below the sticky header at phone and desktop widths. The next-case link worked, and All projects returned to Work. The missing proof chapters and the mobile return to Contents are P2-09. |

These are one expert’s actions and observations, recorded in `walkthrough/walkthrough.md` with 33 captures. They give a repeatable set of tasks for comparing revisions. Visitor analytics and participant research were unavailable for this audit.

## Evidence for the nine cases in the initial audit

| Case | Primary evidence and surface check |
| --- | --- |
| CarSpotter | The shipped listing and public game support the daily round, reveal, practice, and spoiler-free sharing. Home, Work, and social describe the same product. Historical 1.4 art remains useful. The incorrect case figure sequence, audio captions, and old store slug are covered by P1-03, P1-06, and P3-03. [App Store](https://apps.apple.com/us/app/carspotter-daily-car-quiz/id6777868215) · [Game site](https://carspottergame.com/) |
| PermitPath | The listing confirms California Class C, 90 free questions, offline history, and one-time Full Access. Home, Work, the case, and social preview identify it consistently. The current store examples differ from the historical yellow-arrow images used in the case. [App Store](https://apps.apple.com/us/app/permitpath-permit-test-prep/id6832799332) · [Support](https://qadanm.github.io/permitpath-legal/support.html) |
| VINly | The app listing and live site corroborate free public-record research, scanning, and nearby listings. The app visuals agree with the store examples, and the case distinguishes local photo processing from the network lookup using the VIN. The audit did not observe the shipped phone’s network behavior. [App Store](https://apps.apple.com/us/app/vinly-buyer-reports/id6774041303) · [Product site](https://vinly.dev/) |
| ChatOBD2 | Home, Work, and case status indicated field testing. The developer portal and marketing captures explained the interface and pipeline. The audited root and www DNS answers for `chatobd2.app` had no record. P2-11 covers the pricing and comparative statements. The retired case and captures are in `p2-verification/retired-chatobd2/`. |
| MagTek | The live company and Magensa pages support the company figures and confirm which surfaces the poster shows. The case separates those figures from Moe’s personal work. Component and site counts and the carousel migration are author-reported and scoped in V-01. [MagTek homepage](https://www.magtek.com/) · [Magensa](https://www.magtek.com/services) |
| Advisor Platforms | InvestCloud describes the portal platform, and Chase confirms the historical business relationship. Case and social imagery identify the websites as public brand references. They provide context for the institutions rather than evidence of the private portal screens. V-01 and F-01 cover the remaining proof. [InvestCloud client solutions](https://investcloud.com/what-we-do/advisor-client-engagement/client-solutions/) · [Chase announcement](https://www.jpmorganchase.com/newsroom/press-releases/2016/jpmchase-partners-with-InvestCloud) |
| Elmulator | Release, software registries, marketplace, and public CI support the package, action, test coverage, and distribution. The reconstructed terminal and dependency wording need the corrections above. [Release](https://github.com/qadanm/elmulator/releases/tag/v0.3.3) · [Marketplace](https://github.com/marketplace/actions/elmulator) · [PyPI](https://pypi.org/project/elmulator/) |
| vinplain | Release and registry corroborate the CLI and zero runtime dependencies. The tagged documentation supports 34 deterministic tests and four opt-in external tests. Homepage illustration, case cover, and social art describe the same public-data package. [Release](https://github.com/qadanm/vinplain/releases/tag/v0.2.3) · [Registry](https://registry.npmjs.org/vinplain/latest) · [Documentation](https://qadanm.github.io/vinplain/) |
| OpenCode Smart Router | The public release, CI, package manifest, and decision-panel captures corroborate the product. P1-05 covers the dependency and count wording, and P2-08 covers the stale social card. [Release](https://github.com/qadanm/opencode-smart-router/releases/tag/v0.6.1) · [Manifest](https://github.com/qadanm/opencode-smart-router/blob/v0.6.1/package.json) · [Release job](https://github.com/qadanm/opencode-smart-router/actions/runs/42343333964) |

The evidence bundle also includes side-by-side boards for all covers and social previews, plus storefront comparisons. `content/primary-evidence.md` gives the individual source notes. The editorial pass found the strongest voice in concrete decisions, such as the PermitPath illustration height change and the MagTek migration sequence. Those details belong nearer the top of a case.

## Measurement notes

### Cold mobile performance

Lighthouse 13.8.0 used headless Chrome, a fresh browser profile per run, simulated mobile throttling at 150 ms RTT and about 1.6 Mb/s, 4× CPU slowdown, and a 412×823 CSS px viewport at DPR 1.75. Each row is the median of three cold, no-scroll loads. Bytes include assets the browser requested during the audit window. The candidate used a local preview and the live site used GitHub Pages. Use the differences to investigate resource changes and repeatable delays under matched hosting.

| Route and build | LCP | CLS | TBT | Transferred | Requests |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home, candidate | 1.88 s | 0.0269 | 34 ms | 959.4 KiB | 47 |
| Home, live | 1.59 s | 0 | 0 ms | 897.7 KiB | 46 |
| Work, candidate | 0.95 s | 0 | 7 ms | 294.8 KiB | 26 |
| Work, live | 1.10 s | 0 | 0 ms | 314.3 KiB | 27 |
| CarSpotter, candidate | 1.81 s | 0 | 39 ms | 992.2 KiB | 51 |
| CarSpotter, live | 1.22 s | 0 | 37 ms | 902.8 KiB | 50 |
| MagTek, candidate | 1.73 s | 0 | 96 ms | 274.9 KiB | 20 |
| MagTek, live | 3.05 s | 0.0007 | 0 ms | 519.7 KiB | 21 |
| PermitPath, candidate | 1.51 s | 0 | 0 ms | 357.7 KiB | 23 |

- **Home.** The headlight clue was the LCP element in the candidate runs, already marked high priority. The answer image was fetched before interaction. The late Inter load explains the small intro shift in two runs. The three candidate LCPs were 1.82, 3.61, and 1.88 s.
- **Work.** The candidate transferred about 20 KiB less and painted its initial content about 150 ms earlier in this sample. Preserve the compact Work thumbnails and grouped navigation.
- **CarSpotter.** The candidate had roughly 89 KiB more transfer and a 0.59 s higher median LCP. The candidate selected the cover as LCP, while on the live page first and largest contentful paints coincided in this sample. That limits direct attribution of the difference. Both shipped preview posters were fetched early on both builds.
- **MagTek.** The current poster request was about 74.5 kB versus roughly 318.4 kB for the older homepage image. The new image accounts for most of the approximately 245 KiB transfer reduction. Its benefit is worth keeping while adjusting the case opening.
- **PermitPath.** The mobile case cover and the two store panels were requested, with no sustained shifting in the tested viewport. The live site lacks the route, so the comparison cell is intentionally absent.

The three cold runs on each page are lab evidence. TBT describes load blocking and does not measure interaction latency experienced by real visitors. The mobile PageSpeed endpoint returned HTTP 429 before supplying any CrUX values. A quota failure leaves field coverage unknown. Raw evidence is in `performance/samples.ndjson` and `performance/runs/`, which contains 27 reports and 27 associated traces. [Core Web Vitals and field thresholds](https://web.dev/articles/vitals)

### Release checks and limits

- **Passed.** Public production build, 15 canonical candidate sitemap entries, no broken internal destinations or anchor IDs in the crawl, and a genuine HTTP 404 for an invented URL on both environments. The direct `/404.html` file itself was HTTP 200, as expected for the file behind the custom error page. PermitPath’s absence on live is the expected difference from the unpublished candidate.
- **Passed with mocked delivery.** Required field validation focused the first invalid input. A simulated server error or offline failure preserved the text and allowed retry. Enter/button repetition resulted in one request while pending. Success replaced the form with a focused status. The stalled and missing-script paths are separate findings. Actual email delivery remains V-02.
- **Passed with keyboard.** Skip link, visible focus, the car disclosure by Enter and Space, sticky-header clearance on chapter jumps, and mobile menu close and focus restoration were exercised. Native Safari spot checks confirmed the Home and Contact accessibility tree and the changing disclosure state. At actual 200% Safari zoom, MagTek switched to inline Contents and the direct Razor chapter stayed clear of the sticky header. Safari WebDriver remote automation was disabled. Native screen-reader speech is V-03.
- **Reflow and touch.** All 16 routes showed their main heading and no document-wide overflow at 640 and 320 CSS px. These widths model the available space at 200% and 400% from a 1280 px viewport. Sampled phone controls were 40–52 CSS px tall, including a 44×44 menu trigger. Native phone hardware remains V-03. See `accessibility/fallback-reflow.json`.
- **JavaScript disabled.** The mobile navigation, Home reveal, and Work path operated. Direct Contact hid the form and exposed two mail links. Chrome followed static refresh for the two sampled legacy paths to the expected live URLs, recorded by interception. This differs from the JavaScript-enabled failed module state in P1-01.
- **Manual checks.** Axe found no automated violations at the tested route/theme combinations. Captions, indefinite motion, and form privacy still require the manual findings above.

## Release order

The initial audit found **6 P1 blockers, 12 P2 fixes, 3 P3 fixes, 7 validation items, and 6 feature opportunities**. The ordinary entry points completed in the tested environment, so this audit records no P0.

1. Use the P1, P2, and P3 verification above for the local candidate. When publishing separately, smoke-test hiring, downloads, project source links, contact, forwarding, and sitemap delivery against the deployed build.
2. The validation items and feature opportunities remain in the audit for separate review.
