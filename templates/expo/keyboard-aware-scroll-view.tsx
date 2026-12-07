import { KeyboardAwareScrollView as BaseKeyboardAwareScrollView } from "react-native-keyboard-controller";
import { withUniwind } from "uniwind";

/**
 * `ScrollView` that keeps the focused input above the keyboard (react-native-keyboard-controller). Use it on every
 * screen with inputs, with `className` / `contentContainerClassName` like a `ScrollView`.
 */
export const KeyboardAwareScrollView = withUniwind(BaseKeyboardAwareScrollView);
