import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Card } from '{{scope}}/react';

const meta = { title: 'Components/Card', component: Card.Root } satisfies Meta<typeof Card.Root>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card.Root className="w-80">
      <Card.Header>
        <Card.Title>Team plan</Card.Title>
        <Card.Description>Billed monthly, cancel at any time.</Card.Description>
      </Card.Header>
      <Card.Content>Up to 10 members and unlimited projects.</Card.Content>
      <Card.Footer>
        <Button size="sm">Upgrade</Button>
      </Card.Footer>
    </Card.Root>
  ),
};
