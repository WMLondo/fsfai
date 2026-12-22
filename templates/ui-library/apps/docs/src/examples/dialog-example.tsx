import { Button, Dialog } from '{{scope}}/react';

export const DialogExample = () => (
  <Dialog.Root>
    <Dialog.Trigger render={<Button variant="danger" />}>Delete project</Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Delete project?</Dialog.Title>
        <Dialog.Description>This removes the project and its files for everyone.</Dialog.Description>
      </Dialog.Header>
      <Dialog.Footer>
        <Dialog.Close render={<Button variant="secondary" />}>Cancel</Dialog.Close>
        <Dialog.Close render={<Button variant="danger" />}>Delete</Dialog.Close>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Root>
);
