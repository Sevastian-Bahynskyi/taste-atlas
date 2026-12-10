# Forms and inputs

**Job:** get correct input with the least effort and no surprises.

## Ways to do it
Inline validation after blur, not on every key · the right keyboard (`inputmode`, `autocomplete`) · one column · labels that stay visible · errors in place with the fix · a submit button that explains its state (see [buttons](buttons-controls.md)) · hold/slide to confirm only for destructive or paid actions · segmented controls and steppers for small choices · OTP field with paste support · address autocomplete.

## Native
Keyboard avoidance, `returnKeyType` chains, native pickers and date pickers, `expo-haptics` on success/error.

## Route
Impeccable's `harden` and `clarify` commands and its UX checks cover most form faults; use them instead of rules here.
