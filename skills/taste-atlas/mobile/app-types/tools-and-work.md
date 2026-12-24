# Tools and work: utility, AI, field

Back to [app types](../app-types.md). People arrive with something in their other hand. Speed and certainty come before everything; character comes from the control itself.

## Tool and utility

**Seen:** [Tide Guide](https://apps.apple.com/us/app/id1406371071) (ADA 2026 winner, Visuals) fills the screen with the tide now, over one curve you follow through the day. [(Not Boring) Calculator](https://apps.apple.com/us/app/id1533591596) is a keypad you enjoy pressing. [Halide](https://apps.apple.com/us/app/id885697368) offers a yearly plan or a one-time purchase side by side. [Moonlitt](https://apps.apple.com/us/app/id6444718902) (ADA 2026 winner, Interaction) is one moon with glass controls around it. [Tot](https://apps.apple.com/us/app/id1498235191) is limited to seven notes.

- **Opens on:** the tool, ready for input, in under a second. The last setting is remembered.
- **Shape:** one screen. Settings and history in sheets. If you want tabs, it is two apps.
- **Screens:** the tool · its result · history · one sheet of settings · the same tool in landscape or on a large phone · no permission yet.
- **Signature:** the control. A dial with real detents, a line you pull, a key with travel: [n-tidal-glass](../../native/demos/forms-inputs/n-tidal-glass.tsx), [n-sunline](../../native/demos/forms-inputs/n-sunline.tsx), [n-windup](../../native/demos/haptics-sound/n-windup.tsx).
- **Outside:** launch widgets, a Control Center control, the Action button, a Shortcut. For a tool these are the front door.
- **First run:** none. If a gesture needs explaining, explain it on the control the first time it is touched.
- **Money:** a one-time price is still welcome here. Never interrupt a result.
- **Take A, the instrument:** looks and feels like hardware that never existed. **Take B, the sheet of paper:** no controls visible; you write or point and it answers.
- **Goes wrong:** a welcome tour, a feature grid as the home, skeuomorphic texture with no added feel, sound on by default.
- **Use:** [haptics and sound](../../elements/haptics-sound.md), [controls](../../elements/buttons-controls.md), [mobile styles](../../styles/mobile.md#instrument--gadget-ui). Usually its own theme; start from the closest and strip it.

## AI companion and assistant

**Seen:** [Granola](https://apps.apple.com/us/app/id6739429409) opens on a note with a title and a cursor, starts from the Lock Screen, and shows a running timer on the watch. [Arc Search](https://apps.apple.com/us/app/id6472513080) sells a clean page as the answer. Capybara (ADA 2025 finalist) is a meeting translator with a charming face. General chat apps open on an empty line.

- **Opens on:** the thing the help is about: the note, the photo, the plan. An empty chat is right only for a general assistant.
- **Shape:** object plus an "ask" that belongs to it. Threads only if people return to them.
- **Screens:** the object · ask · working · the result in its own layout · change it or undo it · what it knows about you · it failed or does not know.
- **Signature:** the result arriving as a real thing (a table, a plan, a marked-up page), not as a long bubble: [n-studio-notes](../../native/demos/ai-chat/n-studio-notes.tsx), [n-margin-light](../../native/demos/ai-chat/n-margin-light.tsx), [n-stream-reply](../../native/demos/type-motion/n-stream-reply.tsx).
- **Waiting is most of the design:** say what it is doing in words, stream into a layout that holds still, allow stop, keep partial results. Over ten seconds, let people leave and tell them when it is done.
- **Trust:** show where a claim came from, one tap away. Anything that sends, buys or deletes is a draft until confirmed. Say plainly that it is an AI. A companion needs a clear way out, no guilt when someone leaves, and real help shown for crisis words.
- **Outside:** record or ask from the Lock Screen; a Live Activity while it records or works.
- **First run:** one good result on their own material, with three starting points taken from what is on the phone or a sample you label as one.
- **Money:** meter in things people understand ("20 meetings"), show what is left before it runs out.
- **Take A, no chat:** the AI is a pencil in the margin of your document. **Take B, one voice:** a character with a point of view and a small vocabulary, like the caveman in [grug](https://apps.apple.com/us/app/id6751649802) (ADA 2026 winner).
- **Goes wrong:** sparkles and purple gradients, an orb that breathes, "How can I help you today?", markdown shown as text, answers that push the question off screen.
- **Supabase:** call the model from an Edge Function, never from the app; stream over it; store the request before calling so a dropped connection can resume.
- **Use:** [AI chat](../../elements/ai-chat.md), [give AI a verb](../structure.md#give-ai-a-verb).

## Field and work

**Seen:** [Watch Duty](https://apps.apple.com/us/app/id1574452924) (ADA 2025 winner) is a full-screen map with large state in words and a time on every report. [Mitti, formerly SafetyCulture](https://apps.apple.com/us/app/id499999532) replaces paper inspections. [Linear Mobile](https://apps.apple.com/us/app/id1645587184) says it is for filing and staying current away from a keyboard, not for everything.

- **Opens on:** the next job, with address and what is needed. Not a dashboard: the manager's view is a different app.
- **Shape:** list, job, form. At most three levels, and the way back is always the same.
- **Screens:** today's jobs · one job · capture (photo, reading, signature) · waiting to send · it was rejected and why · search · hand over.
- **Signature:** the capture. One motion, certain, even in gloves: big targets (56 pt and up), a hold with a firm tick, words that say "Saved on this phone": [n-hold-to-send](../../native/demos/buttons-controls/n-hold-to-send.tsx).
- **Conditions first:** sun (light theme by default, 7:1 text), gloves, one hand, noise, no network, an old Android. Test there, not at a desk.
- **Outside:** a notice when a job changes. A Live Activity for a running job with a timer.
- **First run:** sign in once with a code or a badge scan, then the day is already on the phone: [n-code-cells](../../native/demos/forms-inputs/n-code-cells.tsx).
- **Sync is the product:** write locally, show "3 waiting to send" in words, never lose a photo, and settle conflicts by field with the loser kept.
- **Take A, the stack:** one job card at a time; finish it to see the next: [n-swipe-deck](../../native/demos/cards-galleries/n-swipe-deck.tsx). **Take B, the site plan:** jobs live on a drawing of the building or route.
- **Goes wrong:** the desktop table squeezed, 30 required fields, spinners that block, colour as the only state, a session that expires in a basement.
- **Use:** [lists](../../elements/lists-sections.md), [forms](../../elements/forms-inputs.md), [n-drag-reorder](../../native/demos/lists-sections/n-drag-reorder.tsx), theme `regatta` with `edge: 4`.
