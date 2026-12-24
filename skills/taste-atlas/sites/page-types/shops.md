# Shops

Shop home, product page, sign-up and checkout. Shared rules and how examples were checked: [page types](../page-types.md).

## Shop home

**Question:** do they have my kind of thing? **Action:** open one product.

| # | Section | Job | Proof |
|---|---|---|---|
| 1 | What is sold, and the taste | One picture, one line | A product in use, name and price on it |
| 2 | Ways in | By need, by kind, by person | Real categories with counts, in the customer's words |
| 3 | A few things to buy now | Start | Price, material, colours in stock |
| 4 | Why here | Made where, by whom, how long it lasts | A place, a person, a repair rule |
| 5 | Practical | Delivery, returns, contact | Days, cost, who pays |

**Versions**
- **The edition.** The home page is this season's story and changes with it. [Aesop](https://www.aesop.com/) leads with gifts by moment, shows prices on the sets, and offers a short set of questions for the undecided.
- **The magazine.** Objects and rooms alternate with essays. [Hem](https://www.hem.com/en-us) puts a delivery warning for the holidays above new pieces, then categories, then designers' stories and a door for professionals.
- **The shelf.** Under 30 products: show all of them at once, big, with price. No home page needed before the shop.

**Goes wrong:** a slider of five banners · a newsletter box over the first product · "Shop now" on everything · discount as the only personality · filters for 12 products.
**Phone:** two columns, price visible, tap opens the product, not a quick view. Search is one tap away with the keyboard open.
**Build:** [galleries](../../elements/cards-galleries.md), [search](../../elements/headers-search.md). Kit: `.tiles`, `.carousel`, view transition from tile to product with `data-carry`.

## Product page

**Question:** is this the right one, and when is it here? **Action:** add to basket.

| # | Section | Job | Proof |
|---|---|---|---|
| 1 | The buying screen | Picture, name, price, choice, button, arrival date, all together | Stock per size; the date for this address or country |
| 2 | Look closer | Scale, material, the back, in a hand | A person's height, a coin, a ruler in the picture |
| 3 | What it does | Two or three reasons | What each means in use, with a figure |
| 4 | Facts | Size, weight, care, what is in the box | A table people can copy |
| 5 | Others' experience | Reviews with the bad ones | Size and height of the reviewer, answers to complaints |
| 6 | If not this one | Neighbours | The difference in words: "warmer, 200 g heavier" |

**Versions**
- **The counter.** Buying screen first, everything else folded under it. For repeat and practical goods. [Patagonia's fleece](https://www.patagonia.com/product/mens-better-sweater-fleece-jacket/25528.html) lists every colour with its own price and stock and carries over a thousand reviews.
- **The film.** One object, a long page, the price stays in a bar. [teenage engineering's OP-1](https://teenage.engineering/products/op-1) goes through body, display, sound and accessories, each as its own scene.
- **The workshop.** The making is the argument: steps, hands, time, repair, then the counter.

**Goes wrong:** sold out as a dead end. The [Wool Runner](https://www.allbirds.com/products/mens-wool-runners) page reads sold out and then goes on selling; at that point offer a date, a mail when it is back, or the nearest thing in stock · choosing a colour resets the size · price jumps at checkout · pictures without scale · fake urgency.
**Phone:** swipe pictures with the next one peeking, button in a bar at the bottom that shows the chosen size, details in an accordion.
**Build:** `Product` with `offers` structured data. Kit: `.carousel`, `.btn-group` for sizes, `aria-disabled` with `data-why` when no size is chosen, `toast` with Undo after adding.

## Sign-up and checkout

**Question:** how much more do you want from me? **Action:** finish.

What makes people leave, from [Baymard's study](https://baymard.com/lists/cart-abandonment-rate) (reasons given after removing those who were only browsing): extra costs 40 %, slow delivery 20 %, not trusting the site with a card 19 %, being made to open an account 18 %, a long or complicated process 17 %, errors 17 %, no total up front 12 %. So:

| # | Step | Job | Rule |
|---|---|---|---|
| 1 | Basket | The full price now | Shipping and tax with the total, before any field |
| 2 | Who | Email only | Guest by default; offer the account on the thank-you page, one field |
| 3 | Where | Address | One name field, autocomplete, country first, no format demands |
| 4 | How it arrives | Choice | Dates, not "standard" |
| 5 | Pay | Wallets first, card under them | Button says the amount; double taps send once; failure keeps everything |
| 6 | Done | Relief | Number, date, what comes by mail, how to change it |

**Versions**
- **One page.** All steps visible, a summary beside it. Fewest surprises, best under about ten fields. [Stripe's gallery](https://checkout.stripe.dev/) shows hosted, embedded and own-layout forms.
- **One question at a time.** For decisions, not addresses: insurance, matching, sizing. Progress in words ("2 of 5, about a minute").
- **Try first, account later.** The work starts without an account and signing up saves it. The [GOV.UK pattern](https://design-system.service.gov.uk/patterns/create-accounts/) says the same: no account if the service works without one, let people go as far as they can first, one clear wording, no CAPTCHA.

**Goes wrong:** errors only after the last button · a password rule revealed after typing · the site header and its 30 links during payment · a coupon field that sends people away to search · losing the form on Back.
**Phone:** the right keyboard per field, 16 px text, the summary folded to one line with the total, the button above the keyboard.
**Build:** [forms](../../elements/forms-inputs.md), [buttons](../../elements/buttons-controls.md), [back-gesture bugs](../../checks.md#back-gesture-bugs-mobile-arshan-adili). Kit: `form.js` (errors after leaving a field, summary, draft kept in the tab, one send), `button.js` `busy()`, `data-roll` for the total. Never store card fields; the kit's draft skips them.
