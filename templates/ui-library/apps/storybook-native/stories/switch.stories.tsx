import type { Meta, StoryObj } from '@storybook/react-native';
import { Switch } from '{{scope}}/react-native';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  args: { 'aria-label': 'Notifications' },
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { defaultChecked: true } };
export const Disabled: Story = { args: { disabled: true } };
