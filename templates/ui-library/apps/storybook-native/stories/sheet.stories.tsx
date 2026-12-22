import type { Meta, StoryObj } from '@storybook/react-native';
import { Button, Sheet } from '{{scope}}/react-native';

const ShareSheet = () => (
  <Sheet.Root>
    <Sheet.Trigger asChild>
      <Button>Share</Button>
    </Sheet.Trigger>
    <Sheet.Content>
      <Sheet.Title>Share project</Sheet.Title>
      <Sheet.Description>Anyone with the link can view it.</Sheet.Description>
      <Sheet.Close asChild>
        <Button variant="secondary">Done</Button>
      </Sheet.Close>
    </Sheet.Content>
  </Sheet.Root>
);

const meta = { title: 'Components/Sheet', component: ShareSheet } satisfies Meta<typeof ShareSheet>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
