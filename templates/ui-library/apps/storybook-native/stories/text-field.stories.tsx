import type { Meta, StoryObj } from '@storybook/react-native';
import { KeyboardAwareScrollView, TextField } from '{{scope}}/react-native';

const SignInFields = () => (
  <KeyboardAwareScrollView className="flex-1" contentContainerClassName="gap-5 py-5" keyboardShouldPersistTaps="handled">
    <TextField.Root>
      <TextField.Label>Email</TextField.Label>
      <TextField.Input placeholder="ana@example.com" keyboardType="email-address" autoCapitalize="none" />
      <TextField.Description>We only use it to sign you in.</TextField.Description>
    </TextField.Root>
    <TextField.Root invalid>
      <TextField.Label>Password</TextField.Label>
      <TextField.Input secureTextEntry />
      <TextField.Error>Enter at least 8 characters.</TextField.Error>
    </TextField.Root>
  </KeyboardAwareScrollView>
);

const meta = { title: 'Components/TextField', component: SignInFields } satisfies Meta<typeof SignInFields>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
