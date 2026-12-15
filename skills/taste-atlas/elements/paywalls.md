# Paywalls and plans (mobile)

**Job:** show what the paid version gives, what it costs and when, and let people leave or restore without a hunt. An honest paywall converts the people who want it and keeps the trust of the rest.

**Owner's verdicts first:** [library block](../library/INDEX.md#paywalls) (★ loved, ✓ good, ✗ rejected). App demos: [native block](../native/INDEX.md#paywalls) (`n-trial-timeline`).

## Ways to do it
| Way | What happens | Seen in |
|---|---|---|
| Trial timeline | A vertical line: "Today" (unlocked), "2 days before" (reminder), "In 30 days" (charged); the exact charge date under the button | Strava (https://apps.apple.com/us/app/strava-run-bike-walk/id426826309), Pablooo screen |
| The art is the feature | The top half shows the paid feature working (an offline map downloading), not a mascot | AllTrails (https://apps.apple.com/us/app/alltrails-hike-bike-run/id405075943), Pablooo screen |
| Price in plain words | "€15,99 for 1 year, then €23,99/yr" and "Cancel anytime" beside the button | AllTrails, Pablooo screen |
| Two plans, one default | Yearly and monthly side by side, the per-month equivalent shown, one preselected | Perplexity, Proton Mail (Pablooo screens) |
| Second action, not a trap | "See all plans" as an outlined button under the main one; a visible close at the top | Strava, Pablooo screen |
| Paywall at the moment of need | Shown when the person reaches the limit, naming what they just tried to do | AllTrails "limited time" offer on a download; [onboarding](onboarding.md) for first-run paywalls |
| No paywall at first launch | Let people reach the first value moment, then offer the upgrade | draftbit's "honest paywall" block (https://github.com/draftbit/mobile-taste-skill) |

**2 + 1 here:** the third colour only on the subscribe button; plans and features stay in the two main colours.

## Rules you can check
- What you get for the price, clearly, before asking (App Review 3.1.2(c), https://developer.apple.com/app-store/review/guidelines/).
- A **Restore purchases** control (3.1.1: "make sure you have a restore mechanism for any restorable in-app purchases").
- Trials state their length, what stops working and what is charged after (3.1.1 for non-subscription trials; Strava shows the date).
- A close button that is visible and at least 44 pt, from the first frame. No delayed X.
- Terms and privacy links; localised prices read from the store, never hard-coded.
- Feature rows are real features of this product in its words, three to five, no ticks in tinted circles.

## Build (Expo / React Native)
- **Presentation:** a full-screen modal or `presentation: 'formSheet'` with a large detent; the close in the header, not floating at `bottom: 30`.
- **Purchases:** use the project's store library (StoreKit through `expo-iap`, `react-native-iap` or RevenueCat's `react-native-purchases`); read prices and trial eligibility from it. Check what is already installed before adding one.
- **Plan selector:** native segmented control (`@expo/ui`) or two selectable rows with `accessibilityState={{ selected }}`; `selectionAsync` haptic on change.
- **Numbers:** `fontVariant: ['tabular-nums']`; per-month equivalents computed from store prices.
- **Look for more:** ScreensDesign records full paywall flows of top-grossing apps (paid); Pablooo has static paywalls free ([references](../mobile/references.md)).

## Pitfalls (paywall slop)
Gradient hero with a crown or sparkles; "Unlock Premium 🚀"; five-star review carousel with invented names; a fake countdown; the yearly plan "save 83 %" against an inflated monthly price; a close button that fades in after three seconds; the price in small grey text under the fold; no restore; a paywall before the app has shown anything.

## Cancel and delete

Make both reachable from Account. Show the current plan and renewal date there. Keep cancelling billing and removing personal data separate.

| Way | What happens and where it is live | Build on web and app |
|---|---|---|
| End of term | [Netflix](https://refero.design/apps/264) offers pause and change plan once. After cancellation it gives the access end date and Undo. | Show the effective date beside Finish cancellation. Use the billing result for the receipt. Offer undo while it remains possible. Put any survey after completion. |
| Single consequence | [Willow](https://refero.design/apps/299) explains permanent loss in one sentence before Delete account. | Use a web dialog or native confirmation with the exact destructive verb and Cancel. Sign out after success. |
| Explicit scope | [Sora](https://refero.design/apps/226) distinguishes the Sora profile from the combined account. It offers export and confirms that deletion is queued. | State what stays under each radio option. Repeat the scope on confirmation. Distinguish queued from complete in the response. |

**Counter-examples** [Podimo](https://refero.design/apps/288) asks twice and gives Keep priority around a discount offer. [Foodllama](https://refero.design/apps/278) threatens to withdraw a permanent discount on exit. Give the requested action one clear path. A declined offer ends the offer.

**Check** Close and reopen after cancellation. Check the end date, undo and an expired plan. Simulate a failed deletion. Keep a safe retry and never report success early.

## Where it is live on iOS

| Way | What you see | Web | App |
|---|---|---|---|
| Receipt | [raum.](https://refero.design/apps/301) prints item codes and a one-time price on a tilted slip above the purchase button. | Use a definition list and mono numbers. | Use tabular price rows and repeat the store price on the button. |
| Proof print | [VWFNDR + MBL](https://refero.design/apps/320) puts a real monochrome shot and exposure data above the offer. | Use a figure with a caption. | Reuse the gallery layout above purchase, restore and exit. |
| Plan figurines | [mymind](https://refero.design/apps/3) shows a larger sculpted figure at each tier. | Put labelled radios under each illustration. | Pair every figure with price and selected state. |
| Price slider | [Loóna](https://refero.design/apps/11) lets the person slide between prices but gives the annual total little space. | Show the full charge beside the range. | Snap to products and put the annual charge first. |
| Trial calendar | [Opal](https://refero.design/apps/76) marks the diagnosis, today, day six and trial end. | Render an ordered list of dates. | Derive dates from the actual offer. |
| Three durations | [The Outsiders](https://refero.design/apps/259) puts monthly, annual and lifetime choices in one row. | Keep the units beside the prices. | Stack choices at larger text sizes. |

**What ordinary looks like** [ChatGPT](https://refero.design/apps/29) lists eight benefits and a monthly upgrade with renewal copy. Keep the price and renewal legible even with more elaborate art.

<!-- refs:start (generated from data/refs.json) -->
## References

- (candidate) [Strava: the trial as a timeline](../references/qualities/q-control-state.md#strava-the-trial-as-a-timeline): https://apps.apple.com/us/app/strava-run-bike-walk/id426826309
- (candidate) [AllTrails: the paywall shows the feature working](../references/qualities/q-real-scene.md#alltrails-the-paywall-shows-the-feature-working): https://apps.apple.com/us/app/alltrails-hike-bike-run/id405075943
- (candidate) [raum. · the price on a receipt](../references/qualities/q-type-object.md#raum--the-price-on-a-receipt): https://apps.apple.com/us/app/raum/id6770083227
<!-- refs:end -->
