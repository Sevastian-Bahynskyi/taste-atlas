# People and places: travel, social, media

Back to [app types](../app-types.md). The content comes from outside: a journey, a person, a record. The app's job is to frame it and get out of the way.

## Travel

**Seen:** [Flighty](https://apps.apple.com/us/app/id1358823008) now tells you when to leave for the airport, needs no account, and turns history into a passport to share. [Transit](https://apps.apple.com/us/app/id498151501) gives each nearby line a full-width band in its own colour with the minutes on the right. [Polarsteps](https://apps.apple.com/us/app/id947925763) records the route and prints it as a book. [Slopes](https://apps.apple.com/us/app/id643351983) works out runs and lifts by itself.

- **Opens on:** the next departure, sized by how soon it is.
- **Shape:** one object with phases: planned, today, moving, arrived, remembered. Each phase shows a different decision and hides the rest.
- **Screens:** next leg · whole trip · one booking · something changed · add by forwarding or scanning · who is coming · the trip afterwards.
- **Signature:** the pass itself changing with the phase: [n-flight-board](../../native/demos/live-activities-widgets/n-flight-board.tsx), [n-departure-flaps](../../native/demos/numbers-data/n-departure-flaps.tsx).
- **Outside:** the strongest Live Activity case there is: gate, then time left, then belt. Notify for changes only.
- **First run:** one flight or train number, straight to the object. No trip name, no cover photo.
- **Offline is the normal state:** every ticket, address and booking code is on the phone before the day starts. Show the age of what you show.
- **Money:** per year, or per trip for people who travel twice. Travel converts late (28% after six weeks in the RevenueCat report): keep it useful unpaid.
- **Take A, the pass:** a stack of tickets and nothing else. **Take B, the line:** the whole trip as one drawn route you scrub, with today under your thumb.
- **Goes wrong:** an itinerary table, planning tools on the day of travel, times without a time zone, a map with no answer on it.
- **Use:** [n-stamped-pass](../../native/demos/paywalls/n-stamped-pass.tsx), [n-wallet-stack](../../native/demos/cards-galleries/n-wallet-stack.tsx), [transitions](../../elements/transitions.md), theme `regatta`.

## Social and couple

**Seen:** [Locket](https://apps.apple.com/us/app/id1600525061) puts friends' photos on your Home Screen; the widget is the feed. [Retro](https://apps.apple.com/us/app/id6443709020) lays photos out by week and is private by default. [Partiful](https://apps.apple.com/us/app/id1662982304) makes the invitation a themed poster. [BeReal](https://apps.apple.com/us/app/id1459645446) gives everyone the same two minutes. [Paired](https://apps.apple.com/us/app/id1469609343) asks couples for five minutes a day.

- **Opens on:** what the other person just did, or the thing you make for them. For two people there is no feed: there is one shared surface.
- **Shape:** the maker (camera, card, question) and the place it lands. Tabs only above a dozen people.
- **Screens:** the shared thing · make one · it arrives · answer · look back · invite · leave or mute.
- **Signature:** making the thing you send. It should feel like a gift: [n-dust-print](../../native/demos/transitions/n-dust-print.tsx), [n-folio-curl](../../native/demos/transitions/n-folio-curl.tsx), [n-contact-sheet](../../native/demos/camera-media/n-contact-sheet.tsx).
- **Outside:** a widget with their latest is worth more than any screen inside. Notify for a person, by name, never for "activity".
- **First run:** the app must be worth something alone. Let one person make the first thing, then send it as the invitation. The link opens on the web without an install.
- **Couples:** both must answer before either sees; anniversaries and distance are quiet facts, not badges; ending it must be possible without the other person's phone.
- **Money:** one plan covers both people or the whole group.
- **Take A, the fridge door:** one surface, everything stays where you put it, handwriting allowed. **Take B, the post:** one thing a day each way, and it takes until evening to arrive.
- **Goes wrong:** counts of anything, read receipts by default, contacts permission on the first screen, an empty feed that says "follow people".
- **Supabase:** Realtime for presence and new rows; row-level security keyed on a membership table, tested as the other person; signed URLs for photos.
- **Use:** [camera](../../elements/camera-media.md), [n-permission-prime](../../native/demos/onboarding/n-permission-prime.tsx), theme `buoy`.

## Media and audio

**Seen:** [Libby](https://apps.apple.com/us/app/id1076402606) is a wall of covers behind five plain icons. [Overcast](https://apps.apple.com/us/app/id888422857) sells the listening itself: smart speed, voice boost, queue. [Endel](https://apps.apple.com/us/app/id1346247457) opens as a sound for this moment. [Moises](https://apps.apple.com/us/app/id1515796612) (ADA 2025 finalist) treats a song as separate instruments. [Letterboxd](https://apps.apple.com/us/app/id1054271011) is a diary made of posters.

- **Opens on:** what you were in the middle of, at the second you left. Play is one tap away on every screen.
- **Shape:** two to four tabs with a persistent player above them; the full player is a sheet that comes up from it.
- **Screens:** continue · now playing · library · one album, show or book · queue · search · downloads.
- **Signature:** the cover, large, and one honest control around it: [n-sleeve-player](../../native/demos/tab-bar/n-sleeve-player.tsx), [n-close-shelf](../../native/demos/paywalls/n-close-shelf.tsx).
- **Outside:** the system Now Playing controls done completely: artwork, scrubbing, headphones, car, AirPlay. A sleep timer is a Live Activity.
- **First run:** something plays within ten seconds. Taste questions come from what they skip.
- **Money:** free with a real limit you can state in one line. Only about 4% of media downloads start a trial (RevenueCat median): show what is in it.
- **Take A, the shelf:** your things as physical spines and sleeves; nothing recommended. **Take B, the dial:** one sound now, turned like a radio.
- **Goes wrong:** artwork colours that make text unreadable (sample, then check contrast), rows of rows of cards, a waveform that is not the real waveform, losing the position across devices.
- **Use:** [tab bar](../../elements/tab-bar.md), [n-voice-tide](../../native/demos/haptics-sound/n-voice-tide.tsx), [n-stretchy-header](../../native/demos/headers-search/n-stretchy-header.tsx), theme `regatta` or `logbook`.
