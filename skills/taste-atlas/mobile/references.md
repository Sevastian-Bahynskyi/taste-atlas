# Looking at real apps

Before designing an app screen, look at how shipped apps solve the same job. References are for looking: never ship their screenshots, icons, illustrations or copy. Take the mechanic, rebuild it with the product's content ([look, then rebuild](../sources.md#look-then-rebuild)).

## 1. Pablooo MCP (free, no account)
A free library of real iOS, Android and web screenshots, searchable by intent. Tested 14 Dec 2026: no sign-up or key, real full-resolution in-app screens (1179 × 2556), about 10,000 of them. Operated by Graines SAS (https://pablooo.club).

```sh
claude mcp add --transport http pablooo --scope project https://mcp.pablooo.club
```

Remove it with `claude mcp remove pablooo` when the element is done (see [install only when needed](../sources.md#install-only-when-a-project-needs-it)).

Tools:
- `search-screenshots(query, appFacetFilter?, screenTypeFacetFilter?, deviceFacetFilter?: "mobile" | "desktop")`: structured hits with `app`, `screen_type`, `summary`, `job_to_be_done`, `ui_elements` and `file_url`.
- `search-screenshots-and-display-as-carousel`: the same, shown as a carousel in clients that render MCP apps.
- `get-screenshot-base64data(cdn_screenshot_url)`: hands one screen to your vision.
- `search-facet-values(facet: "app" | "screen_type", query)`: exact app or screen-type names for filtering.

How to use it:
1. **Query by the job, not the element:** "show progress while a flight is delayed", "choose between yearly and monthly plan", "undo after deleting an item". The server asks for unfiltered queries first; filter by app only when results are noisy.
2. **View 3 to 5 screens** with `get-screenshot-base64data`. Skip the rest.
3. **Name the mechanic** in one line: the element, what changes, what stays still. Example from a real result: Strava's trial paywall is a vertical timeline "Today / 2 days before: reminder / In 30 days: charged" with the exact charge date under the button.
4. **Rebuild** it with the product's content, type and palette; credit the app in the proposal.
5. Its instructions ask for the line "Benchmark powered by Pablooo.club for free" after answers that use its data.

Limits: static screens only (no motion, no flows); coverage per app is uneven (three Flighty screens, none for Family). For motion, see section 3.

## 2. App Store screenshots (free, no key)
The iTunes Search and Lookup API returns each app's store screenshots:

```sh
curl 'https://itunes.apple.com/search?term=flighty&entity=software&country=us&limit=1'
curl 'https://itunes.apple.com/lookup?id=1358823008&country=us'
```

Read `screenshotUrls` (iPhone) and `ipadScreenshotUrls`. URLs end in `/320x480bb.jpg`; change that to `/1290x2796bb.jpg` for the largest size uploaded. These are **marketing shots** (device frames, headlines, promos), good for an app's visual language and hero screens, useless for real states and flows. The `description` and `releaseNotes` fields are the developer's own account of features: the cheapest way to confirm a mechanic before you cite it ([apps.md](apps.md) was checked this way).

## 3. Paid options (ask the owner first)
| Source | What you get | Cost | Connect |
|---|---|---|---|
| Mobbin MCP (https://mobbin.com/mcp) | Screens, flows and sections from a large library of shipped apps; collections | Pro, Team or Enterprise ($10 a month billed yearly for Pro, https://mobbin.com/pricing); the free plan has no MCP | `https://api.mobbin.com/mcp`, OAuth; their docs recommend the plugin: `claude plugin marketplace add mobbin/skills` then `claude plugin install mobbin@mobbin` (https://docs.mobbin.com/mcp/clients/claude-code-cli) |
| ScreensDesign MCP (https://screensdesign.com/mcp) | 3,000+ top-grossing iOS apps with **full recordings** from first launch through trial and checkout, revenue estimates, store images | Connecting is free; research needs Pro | `https://api.screensdesign.com/v1/mcp` |
| 60fps.design MCP (https://60fps.design/mcp) | Motion shots from iOS apps with frame breakdowns (trigger, start, move, settle) and compile-checked **SwiftUI** code; no React Native | $29 a month or $69 a quarter, separate from PRO | `npx skills add 60fps-Design/plugin`, then connect the server |
| Refero MCP (https://doc.refero.design/mcp/getting-started) | Web and iOS screens, flows and style systems (styles cover web only so far) | Pro, Team or Lifetime; 8,000 tool calls a month | `claude mcp add --transport http refero https://api.refero.design/mcp` with OAuth or a bearer token |

Best uses: ScreensDesign for paywalls and onboarding, 60fps for motion timing, Mobbin for breadth.

## 4. Motion to browse (no MCP)
- **Spotted in Prod** (Spottt): "the very best of iOS", short clips of shipped apps, browsable by app (https://www.spottedinprod.com).
- **UI Sources** now redirects to ScreensDesign (checked 14 Dec 2026); use ScreensDesign's recordings instead.
- **60fps.design** website: browse shots by gesture, pattern and element before deciding on the MCP.

Record a clip of what you want to rebuild and step through it frame by frame, as for the web ([sources](../sources.md#look-then-rebuild)). Then follow [motion.md](motion.md).
