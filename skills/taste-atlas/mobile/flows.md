# Composing a flow

A flow is one job from the first tap to the proof that it worked. Design it as one thing: the screens share a subject, a picture and a state. Four finished ones run in the [lab](../native/README.md#see-them-live) and on the [Mobile tab](https://sevastian-bahynskyi.github.io/taste-atlas/mobile/). They are our own work and nobody has judged them yet, so take the method and give your flow its own look.

| Job | Read | What to learn from it |
|---|---|---|
| Browse, choose, pay, keep | [f-night-berth.tsx](../native/flows/f-night-berth.tsx) | One train window, seen from bed, picks, holds, pays and becomes the ticket. A hold with a clock. A refused card that keeps everything. |
| First run to first result | [f-dawn-list.tsx](../native/flows/f-dawn-list.tsx) | No tour and no sign-up. The microphone is asked for at the tap that needs it, and "no" has its own way through. |
| Change, pause, cancel | [f-off-the-wall.tsx](../native/flows/f-off-the-wall.tsx) | Every way out states the day, the amount and the undo. Cancelling is as easy to find as staying. |
| Make and send | [f-post-a-card.tsx](../native/flows/f-post-a-card.tsx) | A draft that saves itself. An error on the field it belongs to. A send with no signal that waits safely. A sent card you can still take back (`box`). |

## 1. Write it before you draw it

Six lines, in the project's notes or a comment at the top of the file:

1. **Job:** what the person wants to have done, in their words. "A bed on Friday's train", not "booking".
2. **Object:** the one thing that travels through every screen and changes on the way.
3. **Screens:** one decision each. Three to five. If a screen only says something, put its line on the next one.
4. **State:** what is chosen on each screen, and which later screens show it again.
5. **Wrong turns:** for each screen, the likeliest thing to fail and where the person lands.
6. **Proof:** what they hold at the end, and what they can still change.

## 2. Pick the move between screens

| The next step | Move | In expo-router |
|---|---|---|
| Goes deeper, and back should undo it | Push | `router.push` |
| Adjusts this screen, then returns to it | Sheet | `presentation: "formSheet"` |
| Cannot be undone by going back (paid, sent, cancelled) | Forward, and forget the steps | `router.dismissAll()`, then `router.replace()` |
| Is the same place in another state (loading, failed, empty) | Stay, change in place | no navigation |

Let the object make the journey: the berth you lit stays lit on the payment screen, the card you wrote is the card that drops in the box. That does more than a transition effect. The `expo-router` skill has the API; [motion](motion.md) has the springs.

## 3. Keep one state for the whole flow

- Hold the choices **above** the screens (a provider in the flow's `_layout.tsx`), not in route params passed hand to hand. Params carry ids, so a link can open any step.
- **Derive, don't copy.** Price, date and seat come from one record. A total typed twice will disagree with itself.
- **Going back keeps what was entered.** Going forward again shows it filled in. Changing an early choice clears only what depended on it.
- **Drafts save themselves.** If someone wrote more than a line, keep it through a call, a swipe out and a restart.

## 4. Draw the wrong turns with the same care

Give each one a place on screen, a sentence and a way on. Keep the picture, so it still feels like the same flow.

| State | Say and do | Seen in |
|---|---|---|
| Permission refused | Offer another way to the same result. Mention Settings once. If `canAskAgain` is false, the system will not show its prompt again. | dawn list, `looks` |
| Not enough input | What came through, how much is needed, one tap to go again. | dawn list, `short` |
| A field is wrong | On the field, in words, when they try to go on. Not while they type, and never by greying out the button without a reason. | postcard, `address` |
| Someone was faster | Name what is gone and offer the nearest thing like it. | night berth, `taken` |
| Payment refused | First that nothing was charged. Then what still holds, and the other card. | night berth, `declined` |
| Time ran out | What is still free, and one tap to hold it again. Keep every other choice. | night berth, `expired` |
| Offline or no answer | What has and has not happened. Queue what can wait, and let them retry the rest. | postcard, `bag`; climbing hall, `failed` |

Loading is a state too: keep the layout, lock the button that was pressed, and say what is happening if it lasts.

## 5. Back and interruptions

- Back, the edge swipe, Android's back and a sheet's drag all do the same one step. Test each.
- Lock them only while money or a message is on its way (`gestureEnabled: false` with `usePreventRemove`), and unlock on every outcome.
- After the proof, back leaves the flow. Nobody should swipe into a paid order. After sign-in, onboarding and checkout the old steps are gone.
- A call, a lock screen or a killed app returns to the same step. A clock keeps real time: store the end time, not the seconds left.
- Ask before throwing work away. If it is saved, don't ask, just leave.
- Peer tabs keep their own stacks. A second tap on a tab returns to its first screen.

## 6. Build it in this order

1. The object, drawn with real content on its hardest screen.
2. The straight way through with plain system navigation. Walk it with one thumb.
3. The wrong turns, each openable directly (the demos take `at`, for example `?demo=f-night-berth&at=declined`), so nobody has to break a card to see one.
4. The one moment worth remembering: where the choice becomes real. Spend the motion and the haptics there.
5. Then the [detail checks](details.md) and the [slop pass](slop.md).

## Before you call it done

- [ ] A stranger could say from any one screen what they are doing and what happens next.
- [ ] Every screen has one main button, in thumb reach, that names its result: "Pay €79", not "Continue".
- [ ] Amounts, dates and names match on every screen, in every branch.
- [ ] Forward, back, forward again: nothing was lost, nothing is stale.
- [ ] Each state in the table that applies was opened and has a way on.
- [ ] Double tap on the main button sends once.
- [ ] The smallest phone and the largest text: the button is visible, the text wraps, the screen scrolls.
- [ ] With a screen reader the focus moves to the new screen, and covered screens stay silent.
- [ ] With Reduce Motion on, every step still shows that something changed.
- [ ] Walked on a real phone. If not, say so.
