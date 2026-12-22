import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { Button } from '../button';
import { Dialog } from './index';

afterEach(cleanup);

describe('Dialog', () => {
  it('opens from the trigger, is named by its title and closes', async () => {
    render(
      <Dialog.Root>
        <Dialog.Trigger render={<Button />}>Open</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>Delete project</Dialog.Title>
          <Dialog.Close render={<Button />}>Cancel</Dialog.Close>
        </Dialog.Content>
      </Dialog.Root>,
    );
    expect(screen.queryByRole('dialog')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(await screen.findByRole('dialog', { name: 'Delete project' })).toBeTruthy();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});
