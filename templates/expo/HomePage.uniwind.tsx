import { Text, View } from "react-native";

export const HomePage = () => {
  return (
    <View className="flex-1 items-center justify-center bg-background">
      <Text className="text-foreground">{{appName}}</Text>
    </View>
  );
};
