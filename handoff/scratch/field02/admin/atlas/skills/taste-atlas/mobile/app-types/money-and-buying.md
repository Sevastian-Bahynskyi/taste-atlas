# Money and buying: money, shop, food

Back to [app types](../app-types.md). These apps are trusted or deleted. The amount, the state and the way back must be plain on every screen.

## Money

**Seen:** [Copilot](https://apps.apple.com/us/app/id1447330651) shows what is left this month as one line on a chart, then transactions to review with "approve all". [Splitwise](https://apps.apple.com/us/app/id458023433) opens on who owes whom, per group. [Monzo](https://apps.apple.com/us/app/id1052238659) describes instant notices for every payment and savings pots. [YNAB](https://apps.apple.com/us/app/id1010865877) sells a plan rather than a report.

- **Opens on:** one figure with a meaning ("1,184 kr until Friday") and the few things that need a decision.
- **Shape:** three or four tabs: now, activity, plan, people. A shared-cost app needs none: a list of groups is enough.
- **Screens:** now · one payment · review the unclear ones · send or settle · budget line · declined or pending · accounts.
- **Signature:** money moving with weight: [n-rolling-balance](../../native/demos/numbers-data/n-rolling-balance.tsx), [n-confirm-letters](../../native/demos/sheets-modals/n-confirm-letters.tsx), [n-hold-to-send](../../native/demos/buttons-controls/n-hold-to-send.tsx).
- **Outside:** a notice per payment, with amount and place. Hide amounts on the Lock Screen by default. A widget with the one figure.
- **First run:** type one expense and see the figure change. Connect the bank after that.
- **Money:** a flat price, stated yearly and monthly. No upsell on a screen about debt.
- **Take A, the ledger:** ruled lines, dates, totals that are allowed to be boring and are beautiful for it. **Take B, the inbox:** only what is new; each item is settled with one move and the empty state is the reward.
- **Goes wrong:** success shown before the server agrees, red for ordinary spending, eight pie-chart colours, floats for money (store minor units as integers), retry that pays twice.
- **Supabase:** amounts as `bigint` minor units with a currency column; balances from a view, never from the client; an idempotency key per transfer ([details](../details.md#data-and-recovery)).
- **Use:** [numbers](../../elements/numbers-data.md), [n-pay-button](../../native/demos/buttons-controls/n-pay-button.tsx), theme `logbook`.

## Shop and marketplace

**Seen:** [Shop](https://apps.apple.com/us/app/id1223471316) puts an arriving order above everything else, then stores you follow, with a floating bar at the bottom. [Vinted](https://apps.apple.com/us/app/id632064380) describes selling as photo, description, price. Taobao (ADA 2025 winner on Vision Pro) was praised by Apple for 3D products you compare side by side.

- **Opens on:** your open order if there is one. Otherwise things chosen for a reason you can state ("back in your size").
- **Shape:** four tabs: home, search, saved, you. The bag is a sheet, not a tab. A small brand shop needs no tabs: one shelf, one product, one bag.
- **Screens:** product · bag and pay · order on its way · search · saved · return something · sell (marketplace).
- **Signature:** the product as an object you can turn, open or compare: [n-aura-poster](../../native/demos/cards-galleries/n-aura-poster.tsx). Saving should land somewhere visible: [n-favourite-cut](../../native/demos/transitions/n-favourite-cut.tsx).
- **Outside:** a Live Activity on delivery day only. Notify for "left the depot", "delivered", "your size is back". Never for a sale unless asked.
- **First run:** browse and buy without an account. Offer one after the order, to track it.
- **Selling side:** camera first, then price with a suggestion and its basis, then one line of text. Under a minute.
- **Take A, one shelf:** a single horizontal run of large products, no grid. **Take B, the wardrobe:** what you own and saved is the home, and new things are shown next to it.
- **Goes wrong:** fees revealed at the last step, size chosen in a dropdown, countdowns, grids where every photo has a different background, losing the bag on sign-in.
- **Use:** [cards and galleries](../../elements/cards-galleries.md), [n-peek-carousel](../../native/demos/cards-galleries/n-peek-carousel.tsx), theme `regatta`.

## Food and booking

**Seen:** [Too Good To Go](https://apps.apple.com/us/app/id1060683933) shows a map with a count of bags and a sheet over it. [Mela](https://apps.apple.com/us/app/id1548466041) (ADA 2025 finalist) has a cooking mode with timers that become Live Activities. [Beli](https://apps.apple.com/us/app/id1478375386) builds ranked lists of places from your own visits. [Resy](https://apps.apple.com/us/app/id866163372) and [OpenTable](https://apps.apple.com/us/app/id296581815) sell the seat, not the menu.

- **Opens on:** what is possible at this hour, near here, for this many people. Party size and time are remembered.
- **Shape:** map with a sheet when distance decides; a list when taste does. Cooking is a full-screen session.
- **Screens:** tonight · place · pick a time · booked · running late or cancel · your places · (recipes) cook.
- **Signature:** holding the table: the chosen time becomes a card you keep: [n-stamped-pass](../../native/demos/paywalls/n-stamped-pass.tsx).
- **Outside:** a Live Activity from two hours before: time, address, "running late". A calendar event with the address. Kitchen timers.
- **First run:** location when they tap "near me". Guest booking with a phone number.
- **Take A, the board:** tonight only, as times on a board: 18:30 has three places, 20:00 has one. **Take B, the regular:** opens on your five places and whether each has a table.
- **Goes wrong:** a filter wall, stock photos of food, "no availability" with no next time, screens that sleep while hands are covered in flour, allergy notes nobody can find.
- **Supabase:** hold a slot with a row and a unique constraint on table and time, expire it with a timestamp, and let the server say who won.
- **Use:** [sheets](../../elements/sheets-modals.md), [n-detent-sheet](../../native/demos/sheets-modals/n-detent-sheet.tsx), [n-stretchy-header](../../native/demos/headers-search/n-stretchy-header.tsx), theme `regatta`.
