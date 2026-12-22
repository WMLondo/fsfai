import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from './button';

afterEach(cleanup);

describe('Button', () => {
  it('calls onClick', async () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Save</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(handleClick).toHaveBeenCalledOnce();
  });

  it('does not call onClick when disabled', async () => {
    const handleClick = vi.fn();
    render(
      <Button disabled onClick={handleClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Save' }), { pointerEventsCheck: 0 });
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('lets className override the variant classes', () => {
    render(<Button className="bg-danger">Save</Button>);
    const { className } = screen.getByRole('button', { name: 'Save' });
    expect(className).toContain('bg-danger');
    expect(className.split(' ')).not.toContain('bg-accent');
  });
});
