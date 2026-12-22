import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextField } from '{{scope}}/react';

const meta = {
  title: 'Components/TextField',
  component: TextField.Root,
  args: { className: 'w-72' },
} satisfies Meta<typeof TextField.Root>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <TextField.Root {...args}>
      <TextField.Label>Email</TextField.Label>
      <TextField.Input type="email" placeholder="ana@example.com" />
      <TextField.Description>We only use it to sign you in.</TextField.Description>
    </TextField.Root>
  ),
};
export const Invalid: Story = {
  args: { invalid: true },
  render: (args) => (
    <TextField.Root {...args}>
      <TextField.Label>Email</TextField.Label>
      <TextField.Input type="email" defaultValue="ana@" />
      <TextField.Error match>Enter a complete email address.</TextField.Error>
    </TextField.Root>
  ),
};
