import React, { useState } from "react";
import { View, ScrollView, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { Button } from "@/components/Button";
import { GradientButton } from "@/components/GradientButton";
import { Text as CustomText } from "@/components/Text";
import { Header } from "@/components/Header";
import { Checkbox } from "@/components/Checkbox";
import { Chip } from "@/components/Chip";
import { ProgressBar } from "@/components/ProgressBar";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";

export const ComponentShowcase = () => {
  const { top } = useSafeAreaInsets();
  const router = useRouter();
  const [checkboxStates, setCheckboxStates] = useState({
    checkbox1: false,
    checkbox2: true,
    checkbox3: false,
  });

  const [selectedChip, setSelectedChip] = useState<string>("option1");

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="bg-primary px-4 pt-4 pb-4" style={{ paddingTop: top }}>
        <Pressable onPress={() => router.back()} className="mb-4">
          <Text className="text-white text-xl">← Back</Text>
        </Pressable>
        <Text className="text-white text-2xl font-bold">Component Showcase</Text>
        <Text className="text-white text-sm opacity-80">
          All available components in one place
        </Text>
      </View>

      <ScrollView className="flex-1 px-4 py-4" showsVerticalScrollIndicator={false}>
        {/* Buttons Section */}
        <View className="mb-8">
          <CustomText variant="heading" className="mb-4">
            Buttons
          </CustomText>
          <Button title="Primary Button" onPress={() => {}} variant="primary" />
          <Button
            title="Secondary Button"
            onPress={() => {}}
            variant="secondary"
            className="mt-3"
          />
          <Button title="White Button" onPress={() => {}} variant="white" className="mt-3" />
          <GradientButton
            title="Gradient Button"
            onPress={() => {}}
            className="mt-3"
          />
        </View>

        {/* Text Variants */}
        <View className="mb-8">
          <CustomText variant="heading" className="mb-4">
            Typography
          </CustomText>
          <CustomText variant="heading">Heading Text</CustomText>
          <CustomText variant="subheading" className="mt-2">
            Subheading Text
          </CustomText>
          <CustomText variant="body" className="mt-2">
            Body text - This is regular body text for content
          </CustomText>
          <CustomText variant="caption" className="mt-2">
            Caption text - Small text for secondary info
          </CustomText>
        </View>

        {/* Checkbox Section */}
        <View className="mb-8">
          <CustomText variant="heading" className="mb-4">
            Checkboxes
          </CustomText>
          <Pressable
            onPress={() =>
              setCheckboxStates((prev) => ({
                ...prev,
                checkbox1: !prev.checkbox1,
              }))
            }
            className="flex-row items-center mb-3"
          >
            <Checkbox checked={checkboxStates.checkbox1} onChange={() => {}} />
            <Text className="ml-3 text-gray700 font-medium">Remember me</Text>
          </Pressable>

          <Pressable
            onPress={() =>
              setCheckboxStates((prev) => ({
                ...prev,
                checkbox2: !prev.checkbox2,
              }))
            }
            className="flex-row items-center mb-3"
          >
            <Checkbox checked={checkboxStates.checkbox2} onChange={() => {}} />
            <Text className="ml-3 text-gray700 font-medium">Subscribe to updates</Text>
          </Pressable>

          <Pressable
            onPress={() =>
              setCheckboxStates((prev) => ({
                ...prev,
                checkbox3: !prev.checkbox3,
              }))
            }
            className="flex-row items-center"
          >
            <Checkbox checked={checkboxStates.checkbox3} onChange={() => {}} />
            <Text className="ml-3 text-gray700 font-medium">Accept terms</Text>
          </Pressable>
        </View>

        {/* Chips Section */}
        <View className="mb-8">
          <CustomText variant="heading" className="mb-4">
            Chips
          </CustomText>
          <View className="flex-row flex-wrap gap-2">
            {["option1", "option2", "option3", "option4"].map((option) => (
              <Pressable
                key={option}
                onPress={() => setSelectedChip(option)}
                className={`px-4 py-2 rounded-full ${
                  selectedChip === option
                    ? "bg-primary"
                    : "bg-gray100 border border-gray300"
                }`}
              >
                <Text
                  className={`text-sm font-medium ${
                    selectedChip === option ? "text-white" : "text-gray700"
                  }`}
                >
                  {option.replace("option", "Option ")}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Progress Bar Section */}
        <View className="mb-8">
          <CustomText variant="heading" className="mb-4">
            Progress Bars
          </CustomText>
          <View className="mb-4">
            <Text className="text-sm text-gray600 mb-2">50% Progress</Text>
            <ProgressBar progress={50} />
          </View>
          <View className="mb-4">
            <Text className="text-sm text-gray600 mb-2">75% Progress</Text>
            <ProgressBar progress={75} />
          </View>
          <View>
            <Text className="text-sm text-gray600 mb-2">100% Progress</Text>
            <ProgressBar progress={100} />
          </View>
        </View>

        {/* Icons Section */}
        <View className="mb-8">
          <CustomText variant="heading" className="mb-4">
            Icons
          </CustomText>
          <View className="flex-row flex-wrap gap-4">
            {[
              { icon: "heart", name: "heart" },
              { icon: "star", name: "star" },
              { icon: "search", name: "search" },
              { icon: "bell", name: "bell" },
              { icon: "user", name: "user" },
              { icon: "settings", name: "settings" },
              { icon: "arrow-right", name: "arrow-right" },
              { icon: "check", name: "check" },
            ].map((item) => (
              <View key={item.icon} className="items-center mb-4">
                <View className="bg-gray100 rounded-lg p-3 mb-2 w-14 h-14 items-center justify-center">
                  <Icon icon={item.icon as any} size={24} color={colors.primary} />
                </View>
                <Text className="text-xs text-gray600 text-center">{item.name}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Color Palette Section */}
        <View className="mb-8">
          <CustomText variant="heading" className="mb-4">
            Color Palette
          </CustomText>
          <View className="grid grid-cols-3 gap-3">
            {[
              { name: "primary", color: colors.primary },
              { name: "success", color: colors.success },
              { name: "warning", color: colors.warning },
              { name: "error", color: colors.error },
              { name: "info", color: colors.info },
              { name: "gray600", color: colors.gray600 },
            ].map((item) => (
              <View key={item.name} className="items-center">
                <View
                  className="w-full h-16 rounded-lg mb-2 border border-gray200"
                  style={{ backgroundColor: item.color }}
                />
                <Text className="text-xs text-gray700 font-medium">{item.name}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Spacing */}
        <View className="h-8" />
      </ScrollView>
    </View>
  );
};
