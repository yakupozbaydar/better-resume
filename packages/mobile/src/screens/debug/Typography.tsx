import React from "react";
import { View, ScrollView, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Text as CustomText } from "@/components/Text";

export const Typography = () => {
  const { top } = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="bg-primary px-4 pt-4 pb-4" style={{ paddingTop: top }}>
        <Pressable onPress={() => router.back()} className="mb-4">
          <Text className="text-white text-xl">← Back</Text>
        </Pressable>
        <Text className="text-white text-2xl font-bold">Typography</Text>
        <Text className="text-white text-sm opacity-80">
          Text styles and font families
        </Text>
      </View>

      <ScrollView className="flex-1 px-4 py-4" showsVerticalScrollIndicator={false}>
        {/* Text Variants */}
        <View className="mb-10">
          <Text className="text-gray900 text-lg font-bold mb-4">Text Variants</Text>

          <View className="mb-6 bg-gray50 p-4 rounded-lg">
            <CustomText variant="heading">Heading</CustomText>
            <Text className="text-gray500 text-xs mt-2">variant="heading"</Text>
          </View>

          <View className="mb-6 bg-gray50 p-4 rounded-lg">
            <CustomText variant="subheading">Subheading</CustomText>
            <Text className="text-gray500 text-xs mt-2">variant="subheading"</Text>
          </View>

          <View className="mb-6 bg-gray50 p-4 rounded-lg">
            <CustomText variant="body">Body Text</CustomText>
            <Text className="text-gray500 text-xs mt-2">variant="body"</Text>
          </View>

          <View className="mb-6 bg-gray50 p-4 rounded-lg">
            <CustomText variant="caption">Caption Text</CustomText>
            <Text className="text-gray500 text-xs mt-2">variant="caption"</Text>
          </View>
        </View>

        {/* Font Families */}
        <View className="mb-10">
          <Text className="text-gray900 text-lg font-bold mb-4">Font Families</Text>

          <View className="mb-6 bg-gray50 p-4 rounded-lg">
            <Text className="font-manrope text-lg">
              Manrope Regular
            </Text>
            <Text className="text-gray500 text-xs mt-2">className="font-manrope"</Text>
          </View>

          <View className="mb-6 bg-gray50 p-4 rounded-lg">
            <Text className="font-manropeBold text-lg">
              Manrope Bold
            </Text>
            <Text className="text-gray500 text-xs mt-2">className="font-manropeBold"</Text>
          </View>

          <View className="mb-6 bg-gray50 p-4 rounded-lg">
            <Text className="font-manropeLight text-lg">
              Manrope Light
            </Text>
            <Text className="text-gray500 text-xs mt-2">className="font-manropeLight"</Text>
          </View>
        </View>

        {/* Font Sizes */}
        <View className="mb-10">
          <Text className="text-gray900 text-lg font-bold mb-4">Font Sizes</Text>

          <View className="mb-4 bg-gray50 p-4 rounded-lg">
            <Text className="text-xs font-medium">Extra Small (text-xs)</Text>
          </View>

          <View className="mb-4 bg-gray50 p-4 rounded-lg">
            <Text className="text-sm font-medium">Small (text-sm)</Text>
          </View>

          <View className="mb-4 bg-gray50 p-4 rounded-lg">
            <Text className="text-base font-medium">Base (text-base)</Text>
          </View>

          <View className="mb-4 bg-gray50 p-4 rounded-lg">
            <Text className="text-lg font-medium">Large (text-lg)</Text>
          </View>

          <View className="mb-4 bg-gray50 p-4 rounded-lg">
            <Text className="text-xl font-medium">Extra Large (text-xl)</Text>
          </View>

          <View className="mb-4 bg-gray50 p-4 rounded-lg">
            <Text className="text-2xl font-medium">2XL (text-2xl)</Text>
          </View>
        </View>

        {/* Font Weights */}
        <View className="mb-10">
          <Text className="text-gray900 text-lg font-bold mb-4">Font Weights</Text>

          <View className="mb-4 bg-gray50 p-4 rounded-lg">
            <Text className="font-light text-base">Light (font-light)</Text>
          </View>

          <View className="mb-4 bg-gray50 p-4 rounded-lg">
            <Text className="font-normal text-base">Normal (font-normal)</Text>
          </View>

          <View className="mb-4 bg-gray50 p-4 rounded-lg">
            <Text className="font-medium text-base">Medium (font-medium)</Text>
          </View>

          <View className="mb-4 bg-gray50 p-4 rounded-lg">
            <Text className="font-semibold text-base">Semibold (font-semibold)</Text>
          </View>

          <View className="mb-4 bg-gray50 p-4 rounded-lg">
            <Text className="font-bold text-base">Bold (font-bold)</Text>
          </View>
        </View>

        {/* Usage Section */}
        <View className="bg-blue-50 border border-blue-200 rounded-lg p-4 my-8">
          <Text className="text-blue-900 font-bold mb-3">Usage</Text>
          <Text className="text-blue-800 text-sm leading-6">
            Import CustomText from{" "}
            <Text className="font-mono bg-blue-100 px-2 py-1">
              @/components/Text
            </Text>
            {"\n\n"}
            <Text className="font-mono text-xs">
              &lt;Text variant="heading"&gt;Title&lt;/Text&gt;
            </Text>
            {"\n"}
            <Text className="font-mono text-xs">
              className="text-lg font-bold text-gray900"
            </Text>
          </Text>
        </View>

        <View className="h-8" />
      </ScrollView>
    </View>
  );
};
