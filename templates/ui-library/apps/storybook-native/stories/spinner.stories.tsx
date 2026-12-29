import type { Meta, StoryObj } from '@storybook/react-native';
import { Spinner } from '{{scope}}/react-native';

const meta = { title: 'Components/Spinner', component: Spinner, args: { label: 'Loading' } } satisfies Meta<typeof Spinner>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Large: Story = { args: { size: 48, colorClassName: 'accent-muted' } };
