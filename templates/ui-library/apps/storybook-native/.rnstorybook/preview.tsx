import type { Preview } from '@storybook/react-native';
import { UIProvider } from '{{scope}}/react-native';
import { View } from 'react-native';

const preview: Preview = {
  decorators: [
    (Story) => (
      <UIProvider>
        <View className="flex-1 justify-center bg-background p-5">
          <Story />
        </View>
      </UIProvider>
    ),
  ],
};

export default preview;
