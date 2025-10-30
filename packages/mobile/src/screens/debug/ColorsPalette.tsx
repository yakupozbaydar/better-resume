import React from "react";
import { View, ScrollView, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { colors } from "@/style/colors";

interface ColorItem {
  name: string;
  value: string;
}

const colorGroups = {
  Primary: [
    { name: "primary", value: colors.primary },
    { name: "primaryLight", value: colors.primaryLight },
    { name: "primaryDark", value: colors.primaryDark },
  ],
  Gray: [
    { name: "gray50", value: colors.gray50 },
    { name: "gray100", value: colors.gray100 },
    { name: "gray200", value: colors.gray200 },
    { name: "gray300", value: colors.gray300 },
    { name: "gray400", value: colors.gray400 },
    { name: "gray500", value: colors.gray500 },
    { name: "gray600", value: colors.gray600 },
    { name: "gray700", value: colors.gray700 },
    { name: "gray800", value: colors.gray800 },
    { name: "gray900", value: colors.gray900 },
  ],
  Status: [
    { name: "success", value: colors.success },
    { name: "warning", value: colors.warning },
    { name: "error", value: colors.error },
    { name: "info", value: colors.info },
  ],
  Text: [
    { name: "textPrimary", value: colors.textPrimary },
    { name: "textSecondary", value: colors.textSecondary },
    { name: "textLight", value: colors.textLight },
  ],
  Other: [
    { name: "dark", value: colors.dark },
    { name: "light", value: colors.light },
    { name: "blue", value: colors.blue },
    { name: "purple", value: colors.purple },
    { name: "red", value: colors.red },
    { name: "fuchsia", value: colors.fuchsia },
    { name: "lightBlue", value: colors.lightBlue },
    { name: "green", value: colors.green },
    { name: "star", value: colors.star },
  ],
};

export const ColorsPalette = () => {
  const { top } = useSafeAreaInsets();
  const router = useRouter();

  const copyToClipboard = (text: string) => {
    // In a real app, you'd use react-native-clipboard
    alert(`Color name: ${text}`);
  };

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="bg-primary px-4 pt-4 pb-4" style={{ paddingTop: top }}>
        <Pressable onPress={() => router.back()} className="mb-4">
          <Text className="text-white text-xl">← Back</Text>
        </Pressable>
        <Text className="text-white text-2xl font-bold">Color Palette</Text>
        <Text className="text-white text-sm opacity-80">
          All colors available in your design system
        </Text>
      </View>

      <ScrollView className="flex-1 px-4 py-4" showsVerticalScrollIndicator={false}>
        {Object.entries(colorGroups).map(([groupName, colorList]) => (
          <View key={groupName} className="mb-8">
            <Text className="text-gray900 text-lg font-bold mb-4">{groupName}</Text>

            {colorList.map((item) => (
              <Pressable
                key={item.name}
                onPress={() => copyToClipboard(item.name)}
                className="mb-3 overflow-hidden rounded-lg bg-white border border-gray200"
              >
                <View className="flex-row items-center">
                  <View
                    className="w-20 h-20"
                    style={{ backgroundColor: item.value }}
                  />

                  <View className="flex-1 px-4 py-3">
                    <Text className="text-gray900 font-semibold text-base">
                      {item.name}
                    </Text>
                    <Text className="text-gray500 text-sm font-mono mt-1">
                      {item.value.toUpperCase()}
                    </Text>
                    <Text className="text-gray400 text-xs mt-2">Tap to copy name</Text>
                  </View>

                  <View className="px-3">
                    <Text className="text-lg">📋</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        ))}

        {/* Usage Section */}
        <View className="bg-gray50 border border-gray200 rounded-lg p-4 my-8">
          <Text className="text-gray900 font-bold mb-3">Usage</Text>
          <Text className="text-gray700 text-sm leading-6">
            Import colors from{" "}
            <Text className="font-mono bg-gray100 px-2 py-1">
              @/style/colors
            </Text>
            {"\n\n"}
            <Text className="font-mono text-xs">
              import {"{colors}"} from "@/style/colors"
            </Text>
            {"\n"}
            <Text className="font-mono text-xs">
              style={"{backgroundColor: colors.primary}"}
            </Text>
            {"\n"}
            <Text className="font-mono text-xs">
              className="bg-primary text-gray200"
            </Text>
          </Text>
        </View>

        <View className="h-8" />
      </ScrollView>
    </View>
  );
};
