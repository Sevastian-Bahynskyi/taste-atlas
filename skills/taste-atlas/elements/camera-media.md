# Camera and media

**Job** Keep the subject visible through capture, correction and use. Ask for the camera at the shutter. Offer an existing photo where it serves the same task.

## Ways to do it

| Way | What happens and where it is live | App | Web |
|---|---|---|---|
| Focus ruler | [Halide Mark II](https://refero.design/apps/27) layers a waveform and ticked focus scale over the viewfinder. [Mark III](https://apps.apple.com/us/app/halide-mark-iii-pro-camera/id885697368) has a focus loupe. | In a dev build use VisionCamera where manual focus is supported. Crop the focus point in Skia. | Keep an overlay canvas aligned with the video. Hide unsupported controls. |
| Subject sticker | [CapWords](https://refero.design/apps/196) isolates the subject over a flat colour with crop, accept and cancel within reach. | Capture with expo-camera. Mask the still with a native segmentation module and stroke the mask in Skia. Keep the original until acceptance. | Composite mask and photo on canvas. Leave a manual crop path. |
| Calibrate in place | [Moonlitt](https://refero.design/apps/221) lets you line up the model moon with the real one. A slider gives the angle. | Offset the arc in the AR overlay. Offer reset and confirm beside the slider. | Use a range input to rotate an SVG arc over the camera feed. |
| Recorded route | [Any Distance](https://refero.design/apps/19) puts a run's line and stats over video. Three layouts change the overlay. | Render the same normalised route and text into preview and export. Keep the record button outside the export. | Scale canvas coordinates to the output aspect ratio. |
| Capture guide | [Airbnb](https://refero.design/apps/2) frames a face in a circle with a Tips link. | Cut a circle out of a dim overlay. Give alignment instructions in text. | Use an SVG mask and a readable status line. |
| Trim to frame | [Edits](https://apps.apple.com/us/app/edits-video-editor/id6738967378) puts trim handles on the clip strip below the preview. | Map a pan to time, snap to a frame and seek the expo-video preview. | Pair a video with two labelled range inputs. |

**What ordinary looks like** [Family](https://refero.design/apps/47) dims the preview around four QR brackets. Stop there when placement is all the user needs.

## Check the shot

- Map taps through the actual crop, rotation and front camera mirror. Test the corners in both orientations. Drop a costly overlay before it slows the viewfinder.
- Show a still and a [shutter cue](haptics-sound.md) at capture. Give a tap alternative to a hold and buttons for precise adjustments.
- Check denial, interruption, a full gallery and retake on a phone. Keep the last good shot until the next one succeeds.

<!-- refs:start (generated from data/refs.json) -->
## References

- (candidate) [Halide: manual focus with peaking and a loupe](../references/qualities/q-control-state.md#halide-manual-focus-with-peaking-and-a-loupe): https://apps.apple.com/us/app/halide-mark-iii-pro-camera/id885697368
- (candidate) [(Not Boring) Camera: a camera you can feel](../references/qualities/q-felt.md#not-boring-camera-a-camera-you-can-feel): https://apps.apple.com/us/app/not-boring-camera/id6737783441
- (candidate) [Kino: one-tap colour grades by named filmmakers](../references/qualities/q-colourway.md#kino-one-tap-colour-grades-by-named-filmmakers): https://apps.apple.com/us/app/kino-pro-video-camera/id6472380172
- (candidate) [BeReal · a notification that opens the camera](../references/qualities/q-one-signature.md#bereal--a-notification-that-opens-the-camera): https://apps.apple.com/us/app/bereal-photos-friends-daily/id1459645446
- (candidate) [Sky Guide · point at a star and move through time](../references/qualities/q-space.md#sky-guide--point-at-a-star-and-move-through-time): https://apps.apple.com/us/app/sky-guide/id576588894
- (candidate) [Darkroom · the image stays put while tools change](../references/qualities/q-control-state.md#darkroom--the-image-stays-put-while-tools-change): https://apps.apple.com/us/app/darkroom-photo-video-editor/id953286746
<!-- refs:end -->
