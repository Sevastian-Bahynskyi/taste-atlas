# App types: blueprints for a whole app

Pick the row, read its blueprint (one page holds three), choose one of the two takes, then start from the [kit](../native/kit/README.md). For what opens first in general see [structure](structure.md); for single elements see [apps by element](apps.md).

| Kind | Object that opens the app | Shape | Signature lives in | Blueprint |
|---|---|---|---|---|
| Tracker, habit | Today's one thing to do | One screen, detail pushed | The act of marking it done | [daily](app-types/daily.md#tracker-and-habit) |
| Health | Today's reading in words | One screen or 3 tabs | How a number opens into reasons | [daily](app-types/daily.md#health) |
| Learning, quiz | The next exercise | Path, full-screen session | Answering | [daily](app-types/daily.md#learning-and-quiz) |
| Money | What is left, or what needs a look | 3 to 4 tabs | Money moving or settling | [money and buying](app-types/money-and-buying.md#money) |
| Shop, marketplace | Your orders, then things worth a look | 4 tabs | The product as an object | [money and buying](app-types/money-and-buying.md#shop-and-marketplace) |
| Food, booking | What you can have tonight, near here | Map with a sheet, or a list | Holding the table | [money and buying](app-types/money-and-buying.md#food-and-booking) |
| Travel | The next departure | One object with phases | The pass changing | [people and places](app-types/people-and-places.md#travel) |
| Social, couple | What the other person just did | Camera or feed plus threads | Making the thing you send | [people and places](app-types/people-and-places.md#social-and-couple) |
| Media, audio | What you were in the middle of | Tabs with a persistent player | The cover, large | [people and places](app-types/people-and-places.md#media-and-audio) |
| Tool, utility | The tool, ready | One screen, no tabs | The control | [tools and work](app-types/tools-and-work.md#tool-and-utility) |
| AI companion, assistant | The thing it is about, or an empty line | Threads, or no threads | The result in its own layout | [tools and work](app-types/tools-and-work.md#ai-companion-and-assistant) |
| Field, work | The next job on the list | List, job, form | One fast, sure capture | [tools and work](app-types/tools-and-work.md#field-and-work) |

## Find the app in five questions

Answer in one line each before opening the editor. A vague answer means the design will be vague too.

1. **What is the noun?** The one thing people come back for, as a physical object: a flight, a jar, a key, a wall of photos. If it is "dashboard", keep asking.
2. **What changed since last time?** That is the first screen. If nothing changes between visits, the app is a tool and should open on its control.
3. **What do they do in the first ten seconds, one hand, standing up?** That is the main button, in thumb reach.
4. **When is it useful closed?** That decides widget, Live Activity or notification. Often the honest answer is one of them, or none.
5. **What would someone show a friend?** That is the signature. Build it first, on real content, before any settings screen.

## Shapes, and when each is right

| Shape | Use when | Breaks when |
|---|---|---|
| **One object**, everything pushed or in sheets | One noun, one state: habit, trip, shared boat | A second noun needs equal weight |
| **Object with phases** | The same thing asks for different decisions over time | You show all phases at once |
| **Tabs (3 to 5)** | People switch between places several times a visit | A tab is really a filter, a setting or a promotion |
| **Map with a sheet** | Where decides what | The list is sorted by anything but distance |
| **Session** (full screen, no navigation) | Attention must stay for minutes: lesson, cooking, workout | Leaving loses work |
| **Stream with a composer** | Two or more parties take turns | One person writes and nobody answers |

Start with one object. Add a tab only after you can name the two places people jump between.

## Screens in the order they matter

Design in this order, because each one sets rules for the next: the object with real data · the main action finishing well · the same object empty on day one · the detail · the one form · the thing going wrong (offline, declined, late) · settings. Most apps are judged on the first three. Sign-in is not on the list: put it after the first useful result and show it only when something must be saved or shared.

## Outside the app

One rule: it earns a place if it saves opening the app.

- **Live Activity:** something is happening now, ends within hours, and changes at least once. A flight, a delivery, a timer, a recording. Never a daily goal.
- **Widget:** a state people glance at many times a day, or a door to one action. It must be right when stale: say "as of 09:12".
- **Notification:** someone or something needs an answer. Ask permission at the moment the benefit is on screen. Bring people to the thing, not the home screen.
- **Control or Action button:** a start that happens in a hurry: record, log, unlock.

How to build them in Expo: [Live Activities and widgets](../elements/live-activities-widgets.md) and [notifications](../elements/notifications.md).

## If it charges money

Measured across 115,000+ apps by RevenueCat (medians, correlation only, https://www.revenuecat.com/state-of-subscription-apps): most trial starts happen on the first day; of three-day trials that get cancelled, 55% are cancelled that same day; trials of 17 to 32 days convert at 42.5% against 25.5% for four days or less; asking up front converts five times better than freemium by day 35, with near-equal retention after a year.

What to take from it: the first session has to deliver the real result, whichever model you choose. Put the price beside the moment the paid part would help. State the amount, the period and the date. Copy and layouts: [paywalls](../elements/paywalls.md). Personal and family apps need none of this.

## How these pages were made

**Seen** lines come from each app's App Store page (text and store screenshots through the iTunes lookup API, 24 Dec 2026) or a linked page. Store screenshots are marketing: they show what a developer is proud of, not every state. Everything else, including shapes, orders and takes, is our inference and not a claim about how those apps work inside. Awards: https://developer.apple.com/design/awards/2025/ and https://www.apple.com/newsroom/2026/06/apple-reveals-winners-of-the-2026-apple-design-awards/.
