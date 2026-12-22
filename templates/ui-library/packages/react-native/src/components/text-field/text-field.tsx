import { type ComponentProps, type ReactNode, useEffect, useId, useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { createStrictContext } from '../../lib/create-strict-context';
import { textFieldStyles } from './text-field.styles';

type TextFieldContextValue = {
  labelId: string;
  /** Text of the label: iOS has no `accessibilityLabelledBy`, so the input repeats it. */
  labelText: string | undefined;
  setLabelText: (text: string | undefined) => void;
  invalid: boolean;
  disabled: boolean;
};

const [TextFieldContext, useTextField] = createStrictContext<TextFieldContextValue>('TextField.Root');

export type TextFieldRootProps = ComponentProps<typeof View> & {
  children: ReactNode;
  invalid?: boolean;
  disabled?: boolean;
};

/** Links the label to the input. `invalid` and `disabled` go here. */
export const TextFieldRoot = ({ invalid = false, disabled = false, className, ...props }: TextFieldRootProps) => {
  const labelId = useId();
  const [labelText, setLabelText] = useState<string>();
  const value = useMemo(
    () => ({ labelId, labelText, setLabelText, invalid, disabled }),
    [labelId, labelText, invalid, disabled],
  );
  return (
    <TextFieldContext value={value}>
      <View className={textFieldStyles({ disabled }).root({ className })} {...props} />
    </TextFieldContext>
  );
};

export type TextFieldTextProps = ComponentProps<typeof Text>;

export const TextFieldLabel = ({ className, children, ...props }: TextFieldTextProps) => {
  const { labelId, setLabelText } = useTextField();
  const text = typeof children === 'string' ? children : undefined;

  useEffect(() => {
    setLabelText(text);
    return () => setLabelText(undefined);
  }, [text, setLabelText]);

  return (
    <Text nativeID={labelId} className={textFieldStyles().label({ className })} {...props}>
      {children}
    </Text>
  );
};

export type TextFieldInputProps = ComponentProps<typeof TextInput>;

export const TextFieldInput = ({ className, ...props }: TextFieldInputProps) => {
  const { labelId, labelText, invalid, disabled } = useTextField();
  return (
    <TextInput
      accessibilityLabel={labelText}
      accessibilityLabelledBy={labelId}
      aria-disabled={disabled}
      editable={!disabled}
      placeholderTextColorClassName="accent-muted"
      className={textFieldStyles({ invalid }).input({ className })}
      {...props}
    />
  );
};

export const TextFieldDescription = ({ className, ...props }: TextFieldTextProps) => (
  <Text className={textFieldStyles().description({ className })} {...props} />
);

/** Only renders while the field is `invalid`. */
export const TextFieldError = ({ className, ...props }: TextFieldTextProps) =>
  useTextField().invalid ? (
    <Text role="alert" accessibilityLiveRegion="polite" className={textFieldStyles().error({ className })} {...props} />
  ) : null;
