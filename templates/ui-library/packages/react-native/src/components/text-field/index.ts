import { TextFieldDescription, TextFieldError, TextFieldInput, TextFieldLabel, TextFieldRoot } from './text-field';

export const TextField = {
  Root: TextFieldRoot,
  Label: TextFieldLabel,
  Input: TextFieldInput,
  Description: TextFieldDescription,
  Error: TextFieldError,
};
export type { TextFieldInputProps, TextFieldRootProps, TextFieldTextProps } from './text-field';
export { textFieldStyles } from './text-field.styles';
