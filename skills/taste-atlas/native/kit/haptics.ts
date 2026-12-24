// One meaning per pattern. Navigation, scrolling and ordinary taps stay silent.
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

let on = Platform.OS !== "web";
/** Wire this to a setting in your app; some people want none. */
export const setHaptics = (enabled: boolean) => { on = enabled && Platform.OS !== "web"; };

export const feel = {
  /** A picker, segment, switch or dragged row passed one step. */
  step: () => { if (on) void Haptics.selectionAsync(); },
  /** Something arrived where it was thrown: a sheet, a pin, a card. */
  land: () => { if (on) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); },
  /** A hold completed or something heavy was set down. */
  hold: () => { if (on) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); },
  /** The server said yes. Never on the tap itself. */
  done: () => { if (on) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); },
  /** The server, or the form, said no. */
  wrong: () => { if (on) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); },
};
