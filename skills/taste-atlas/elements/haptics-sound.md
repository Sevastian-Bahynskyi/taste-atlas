# Haptics and sound

**Job** Make a change of state tangible. Give each cue one meaning. The interaction must read with the phone silent and haptics off.

## Ways to do it

| Way | What happens and where it is live | App | Web |
|---|---|---|---|
| Windup and release | [(Not Boring) Habits](https://notbor.ing/words/the-most-satisfying-checkbox) builds a sphere and a rising sound. Release early and it rewinds. At full hold the check lands with a thump. | Drive fill and sound level from one Reanimated progress value. Reverse on cancellation. Fire the impact once on commit. | Tie a Web Audio gain ramp and SVG fill to the hold. Cancel on pointer loss. |
| Shutter variations | [(Not Boring) Camera](https://notbor.ing/words/the-sound-of-software) draws clicks from 8 to 12 recordings. | Preload short samples with expo-audio. Pair one with the shutter impact. | Decode the samples after opt-in. Trigger one from the shutter event. |
| Small vocabulary | [Ivory](https://apps.apple.com/us/app/ivory-for-mastodon-by-tapbots/id6444602274) pairs posting and refreshing with short sounds and touch feedback. | Map each completed action to its own sample and haptic. | Use the same event for the visible result and optional sound. |
| Touch a toy | [Pok Pok](https://apps.apple.com/us/app/pok-pok-montessori-preschool/id1550204730) pairs a toy's reaction with sound and a soft tap. | Start the animation, sample and soft impact on contact. | Use one pointer event to start the motion and sample. |
| Tick at a notch | [Apple's detent examples](https://developer.apple.com/videos/play/wwdc2019/520/) tie the cue to a boundary. | Compare rounded indices in useAnimatedReaction. Skip the initial value and call selectionAsync on a new notch. | Snap the marker and update its readable value together. |

## Check the timing

- Mark the exact frame that changes meaning. A drag inside one notch is silent. Fire once on entering a [hard limit](https://developer.apple.com/videos/play/wwdc2018/803/), then wait until the drag leaves it.
- Use the [motion vocabulary](../mobile/motion.md#haptic-vocabulary). On Android, map selection, success and failure to Segment_Tick, Confirm and Reject with [expo-haptics](https://docs.expo.dev/versions/v58.0.0/sdk/haptics/).
- Start with sound off. Respect silent mode. Offer separate controls for sound and touch. Provide an accessible button for a sustained gesture.
- Check on a phone with repeated taps, an interrupted hold, audio already playing and both cues disabled. An animation in the simulator only verifies the visual half.

<!-- refs:start (generated from data/refs.json) -->
## References

- (candidate) [(Not Boring) Camera: a camera you can feel](../references/qualities/q-felt.md#not-boring-camera-a-camera-you-can-feel): https://apps.apple.com/us/app/not-boring-camera/id6737783441
- (candidate) [(Not Boring) Habits: no streaks, no guilt](../references/qualities/q-voice.md#not-boring-habits-no-streaks-no-guilt): https://apps.apple.com/us/app/not-boring-habits/id1593891243
- (candidate) [Rainbow · a line that bends to the new range](../references/qualities/q-control-state.md#rainbow--a-line-that-bends-to-the-new-range): https://apps.apple.com/us/app/rainbow-ethereum-wallet/id1457119021
- (candidate) [Calm · a scene you can listen to](../references/qualities/q-real-scene.md#calm--a-scene-you-can-listen-to): https://apps.apple.com/us/app/calm/id571800810
- (candidate) [Pok Pok · each toy has its own sound](../references/qualities/q-felt.md#pok-pok--each-toy-has-its-own-sound): https://apps.apple.com/us/app/pok-pok-montessori-preschool/id1550204730
<!-- refs:end -->
