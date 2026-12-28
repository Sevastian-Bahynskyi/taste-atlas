# Daily apps: tracker, health, learning

Back to [app types](../app-types.md). People open these every day for under a minute, so the main action must be faster than thinking about it.

## Tracker and habit

**Seen:** [(Not Boring) Habits](https://apps.apple.com/us/app/id1593891243) counts towards 60 repetitions and says a missed day is fine; its store shots show one huge checkmark. [Waterllama](https://apps.apple.com/us/app/id1454778585) fills a drawn character as you log. [Structured](https://apps.apple.com/us/app/id1499198946) shows the day as one line of time. [Gentler Streak](https://apps.apple.com/us/app/id1576857102) counts rest as part of training and works without an account.

- **Opens on:** today's one or two things, big enough to press without aiming.
- **Shape:** one object. History is pushed. No tabs until there is a second noun.
- **Screens:** today · marking done · one habit with its history · add one · a week that went badly · reminders · year.
- **Signature:** the act of completing. It happens daily, so it needs 8 to 12 small variations or a build-up over weeks, not one loud animation: [n-windup](../../native/demos/haptics-sound/n-windup.tsx).
- **Outside:** an interactive widget that marks it done without opening the app is the product for many people. One reminder at a time the person chose. No Live Activity.
- **First run:** pick one habit, mark it done now, then offer the widget: [n-habit-preview](../../native/demos/onboarding/n-habit-preview.tsx). No account.
- **Money:** free for a few habits, one-time unlock or a yearly plan for history and looks.
- **Take A, the instrument:** one thing, one physical control, almost no text. **Take B, the wall:** every day of the year on one drawn surface that slowly fills; you press today's cell.
- **Goes wrong:** a streak that punishes, five rings in five colours, a form with eight fields to add a habit, a dashboard of statistics after three days of data.
- **Use:** [haptics](../../elements/haptics-sound.md), [widgets](../../elements/live-activities-widgets.md), [n-drop-task](../../native/demos/lists-sections/n-drop-task.tsx), theme `buoy`.

## Health

**Seen:** [Bevel](https://apps.apple.com/us/app/id6456176249) opens on three scores with a short paragraph under them. [How We Feel](https://apps.apple.com/us/app/id1562706384) lets you find a word for a feeling among coloured bubbles. [The Outsiders](https://apps.apple.com/us/app/id6751584800) (ADA 2026 finalist) puts one readiness figure on watch and widget. [Clue](https://apps.apple.com/us/app/id657189652) leads with what is coming next.

- **Opens on:** one sentence about today, then the reading behind it. "Take it easy, you slept five hours" beats "Recovery 61".
- **Shape:** one screen, or three tabs (today, log, trends).
- **Screens:** today · why it says so · log something · one measure over time · sources and permissions · export for a doctor · nothing connected yet.
- **Signature:** a reading that opens into its causes in place, each one in plain words: [n-chart-scrub](../../native/demos/numbers-data/n-chart-scrub.tsx).
- **Outside:** a watch or Lock Screen reading. Notify on a change the person asked about, never on a schedule of worry.
- **First run:** ask for one data source at the moment its card would fill. Show the card filled with sample data, labelled as a sample, until then.
- **Money:** charge for depth and history. Never lock a warning or the person's own data.
- **Take A, the letter:** a short written page each morning with figures in the text. **Take B, the body clock:** one 24-hour dial on which sleep, meals and effort sit: [n-night-arc](../../native/demos/forms-inputs/n-night-arc.tsx).
- **Goes wrong:** a score nobody can explain, red for normal variation, medical claims, guilt, health data in notification text or in a screenshot of the app switcher.
- **Use:** [numbers](../../elements/numbers-data.md), [n-harbour-tide](../../native/demos/numbers-data/n-harbour-tide.tsx), theme `logbook`.

## Learning and quiz

**Seen:** [CapWords](https://apps.apple.com/us/app/id6738896465) (ADA 2025 winner) turns a photo of a thing into a word sticker and offers a Lock Screen camera shortcut. [Duolingo](https://apps.apple.com/us/app/id570060128) sells short sessions. [Brilliant](https://apps.apple.com/us/app/id913335252) describes working the problem on screen. [Guitar Wiz](https://apps.apple.com/us/app/id6740015002) (ADA 2026 winner) keeps tuner, chords and practice in one tool.

- **Opens on:** the next exercise, started with one tap. The course map is behind it.
- **Shape:** a path, and a full-screen session with only a close button and progress.
- **Screens:** next up · question · right · wrong · session finished · the path · words or skills you own.
- **Signature:** answering. The answer should be something you do: place, sort, say, draw. Multiple choice is the fallback: [n-swipe-deck](../../native/demos/cards-galleries/n-swipe-deck.tsx).
- **Wrong is a teaching moment:** show the right answer beside theirs, say why in one line, and bring the item back within five questions. No buzzer for the third time in a row.
- **Outside:** a widget with one word or one question. One reminder at the chosen time, silent after three ignored ones.
- **First run:** teach something true in the first minute, then ask level and goal. Keep only questions that change the path.
- **Money:** the free path must be enough to learn from. Charge for more practice, offline and feedback, and say what is free on the same screen.
- **Take A, the collection:** what you learn becomes objects you keep and rearrange. **Take B, the bench:** no path at all; one real task today that uses what you know.
- **Goes wrong:** lives that stop people learning, celebration after every tap, a mascot instead of feedback, progress that measures time spent.
- **Use:** [steps](../../elements/steps-how-it-works.md), [toggles](../../elements/toggles-segmented.md), [n-first-flight](../../native/demos/onboarding/n-first-flight.tsx), theme `buoy`.
