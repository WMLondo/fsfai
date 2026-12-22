import { KeyboardAwareScrollView as BaseKeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { withUniwind } from 'uniwind';

/** `ScrollView` that keeps the focused input above the keyboard. Use it on every screen with inputs. */
export const KeyboardAwareScrollView = withUniwind(BaseKeyboardAwareScrollView);
