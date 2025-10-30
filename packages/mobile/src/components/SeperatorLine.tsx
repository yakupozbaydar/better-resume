import { Text, View, ViewProps } from "react-native";
import React from "react";

type SeperatorLineProps = {
  text?: string;
} & ViewProps;
export const SeperatorLine = ({ text, ...rest }: SeperatorLineProps) => {
  return (
    <View className="flex-row items-center justify-center" {...rest}>
      <View className="flex-1 h-px bg-gray/50" />
      <Text className="text-gray/50 mx-4 text-sm">{text}</Text>
      <View className="flex-1 h-px bg-gray/50" />
    </View>
  );
};
