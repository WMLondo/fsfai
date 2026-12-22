import type { Meta, StoryObj } from '@storybook/react-native';
import { List } from '{{scope}}/react-native';
import { Text, View } from 'react-native';

type Member = { id: string; name: string };

const MEMBERS: Array<Member> = Array.from({ length: 500 }, (_, index) => ({
  id: String(index),
  name: `Member ${index + 1}`,
}));

const MemberList = () => (
  <List
    className="flex-1"
    data={MEMBERS}
    keyExtractor={(member) => member.id}
    renderItem={({ item }) => (
      <View className="border-b border-border py-4">
        <Text className="text-base text-foreground">{item.name}</Text>
      </View>
    )}
  />
);

const meta = { title: 'Components/List', component: MemberList } satisfies Meta<typeof MemberList>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
