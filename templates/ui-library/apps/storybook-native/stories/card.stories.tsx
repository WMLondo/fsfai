import type { Meta, StoryObj } from '@storybook/react-native';
import { Button, Card } from '{{scope}}/react-native';
import { Text } from 'react-native';

const meta = { title: 'Components/Card', component: Card.Root } satisfies Meta<typeof Card.Root>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  render: () => (
    <Card.Root>
      <Card.Header>
        <Card.Title>Team plan</Card.Title>
        <Card.Description>Billed monthly, cancel at any time.</Card.Description>
      </Card.Header>
      <Card.Content>
        <Text className="text-surface-foreground">Up to 10 members and unlimited projects.</Text>
      </Card.Content>
      <Card.Footer>
        <Button size="sm">Upgrade</Button>
      </Card.Footer>
    </Card.Root>
  ),
};
