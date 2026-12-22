import type { Meta, StoryObj } from '@storybook/react-native';
import { Button, Card } from '{{scope}}/react-native';
import THEMES from '{{scope}}/theme/themes.json';
import { View } from 'react-native';
import { Uniwind, useUniwind } from 'uniwind';

type ThemeName = Parameters<typeof Uniwind.setTheme>[0];

/** The theme you pick stays on in every other story. */
const ThemeSwitcher = () => {
  const { theme } = useUniwind();
  return (
    <Card.Root>
      <Card.Header>
        <Card.Title>Theme</Card.Title>
        <Card.Description>{`Current: ${theme}`}</Card.Description>
      </Card.Header>
      <View className="flex-row flex-wrap gap-2">
        {THEMES.all.map((name) => (
          <Button
            key={name}
            size="sm"
            variant={name === theme ? 'primary' : 'secondary'}
            onPress={() => Uniwind.setTheme(name as ThemeName)}
          >
            {name}
          </Button>
        ))}
      </View>
    </Card.Root>
  );
};

const meta = { title: 'Theme', component: ThemeSwitcher } satisfies Meta<typeof ThemeSwitcher>;

export default meta;

export const Switcher: StoryObj<typeof meta> = {};
