# Forms and inputs

**Job:** get correct input with the least effort and no surprises; checkout, sign-up, settings.

**Owner's verdicts first:** [library block](../library/INDEX.md#forms-inputs) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
| Way | What happens | Live |
|---|---|---|
| One-page checkout with wallet first | Apple Pay / Google Pay on top, the card form below, address autocomplete | https://checkout.stripe.dev/ |
| Steps as trays | Each step slides up as its own small sheet; "Continue" morphs into "Confirm" | Family: https://benji.org/family-values |
| Pay button that explains its state ★ | Spinner, then a drawn tick; disabled says what's missing | Arshan buttons reel 0:03 and 0:12, https://www.instagram.com/reel/Dgp_nxgSOdu/ |
| Hold or slide to confirm ★ | For payment or delete only | same reel 0:04 and 0:06 |
| Shake on a wrong code ★ | Short shake + error haptic, the field keeps its value | same reel 0:07 |
| One question per screen | Typeform-style, progress always visible | https://www.typeform.com/ |
| Inline validation after blur | Errors in place with the fix, never on every key | Stripe Checkout above |

**Basics that always apply:** the right keyboard (`inputmode`, `autocomplete`); one column; labels that stay visible; an OTP field that accepts paste; segmented controls or steppers for small choices; native pickers on mobile.

**2 + 1 here:** the third colour goes on the submit or pay button only.

## Route
Impeccable `harden` and `clarify` cover form faults (states, errors, copy); Emil's skill covers the button's press feel. On mobile: keyboard avoidance, `returnKeyType` chains and haptics (route to **expo-animation**).

**App demo:** `n-code-cells`, one-time code boxes over a single field so paste and SMS autofill work; shake on a wrong code ([native block](../native/INDEX.md#forms-inputs)).

<!-- refs:start (generated from data/refs.json) -->
## References

- [Family (iOS wallet): fly, don't teleport](../references/qualities/q-control-state.md#family-ios-wallet-fly-dont-teleport): https://benji.org/family-values
- [Flighty: flight state you read at a glance](../references/qualities/q-control-state.md#flighty-flight-state-you-read-at-a-glance): https://flighty.com/
- (candidate) [Fantastical: one field that understands sentences](../references/qualities/q-control-state.md#fantastical-one-field-that-understands-sentences): https://apps.apple.com/us/app/fantastical-calendar/id718043190
- (candidate) [Notion Calendar: pull to another time zone](../references/qualities/q-control-state.md#notion-calendar-pull-to-another-time-zone): https://apps.apple.com/us/app/notion-calendar/id1607562761
<!-- refs:end -->
