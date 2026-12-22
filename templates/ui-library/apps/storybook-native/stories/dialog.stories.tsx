import type { Meta, StoryObj } from '@storybook/react-native';
import { Button, Dialog } from '{{scope}}/react-native';

const DeleteDialog = () => (
  <Dialog.Root>
    <Dialog.Trigger asChild>
      <Button variant="danger">Delete project</Button>
    </Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Delete project?</Dialog.Title>
        <Dialog.Description>This removes the project and its files for everyone.</Dialog.Description>
      </Dialog.Header>
      <Dialog.Footer>
        <Dialog.Close asChild>
          <Button variant="secondary">Cancel</Button>
        </Dialog.Close>
        <Dialog.Close asChild>
          <Button variant="danger">Delete</Button>
        </Dialog.Close>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Root>
);

const meta = { title: 'Components/Dialog', component: DeleteDialog } satisfies Meta<typeof DeleteDialog>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
