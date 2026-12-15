# Notifications

**Job** Say what changed, why it matters and what the person can do now. Keep an ongoing countdown in a [Live Activity](live-activities-widgets.md).

## Ways to do it

| Way | What happens and where it is live | App | Web |
|---|---|---|---|
| Explain the change | [Flighty](https://apps.apple.com/us/app/flighty-live-flight-tracker/id1358823008) relates the delay to the inbound plane. [Monzo](https://apps.apple.com/us/app/monzo-bank-mobile-banking/id1052238659) names merchant and amount. | Group expo-notifications by trip or account. Respect hidden previews. | Give the same event its own row in the inbox. |
| Human update | [Watch Duty](https://apps.apple.com/us/app/watch-duty-wildfire-floods/id1574452924) mirrors area alerts in a timeline written by people. | Link the update to its incident and timestamp. | Use an anchor to the corresponding timeline entry. |
| Decision in reach | [Mercury](https://mercury.com/blog/manage-finances-mobile-app) brings a payment approval to the phone. | Use notification categories. Authenticate and recheck the pending item before acting. | Open the authenticated review page at that item. |
| One window | [BeReal](https://apps.apple.com/us/app/bereal-photos-friends-daily/id1459645446) starts a daily two-minute capture window. | Derive remaining time from the actual deadline. Handle late opens. | Show the same expiry in the capture view. |
| Topic by topic | [Sky Guide](https://refero.design/apps/236) separates events, satellites and featured items with a reason for each. | Save each Switch independently. | Use a labelled checkbox group with a sentence per choice. |
| Show the result | [Locket](https://refero.design/apps/80) shows the photo widget and explains when friends' setup will trigger an alert. | Render the preview beside Finish. | Show real example content before the permission button. |

**What ordinary looks like** [Airbnb](https://refero.design/apps/2) groups deals and recommendations behind one switch. Split topics when someone might want one without the other.

## Permission before delivery

- Show the actual message like [Granola](https://refero.design/apps/313) or wait until setup finishes like [Phantom](https://refero.design/apps/160). Explain timing as [BeReal](https://refero.design/apps/174) does. Leave all system choices to the OS.
- For other permissions, borrow the location benefit and Skip from [Tide Guide](https://refero.design/apps/94) or the explanation of Health access from [Gentler Streak](https://refero.design/apps/128). Avoid recreating a system alert with an arrow at Continue as on [Opal's Screen Time screen](https://refero.design/apps/76).
- Request access from an explicit action. Keep the feature usable after refusal where possible. Offer a settings link when the person asks again.
- Validate the destination and current account on cold launch. Test duplicates, an expired action and a signed-out tap. Never send a sensitive payload just to draw a preview.

<!-- refs:start (generated from data/refs.json) -->
## References

- (candidate) [Monzo: a notification for every payment](../references/qualities/q-control-state.md#monzo-a-notification-for-every-payment): https://apps.apple.com/us/app/monzo-bank-mobile-banking/id1052238659
- (candidate) [Watch Duty: alerts checked by people](../references/qualities/q-control-state.md#watch-duty-alerts-checked-by-people): https://apps.apple.com/us/app/watch-duty-wildfire-floods/id1574452924
- (candidate) [BeReal · a notification that opens the camera](../references/qualities/q-one-signature.md#bereal--a-notification-that-opens-the-camera): https://apps.apple.com/us/app/bereal-photos-friends-daily/id1459645446
<!-- refs:end -->
