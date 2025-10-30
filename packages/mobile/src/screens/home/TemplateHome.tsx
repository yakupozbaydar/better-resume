import React, { useState } from "react";
import { View, ScrollView, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@/style/colors";
import { router } from "expo-router";

interface TemplateSection {
  title: string;
  description: string;
  icon: string;
  action: string;
  color: string;
}

const sections: TemplateSection[] = [
  {
    title: "🔧 Debug Mode",
    description: "Navigate to all pages and test components",
    icon: "settings",
    action: "debug",
    color: colors.primary,
  },
  {
    title: "🧩 Components",
    description: "View all available UI components",
    icon: "box",
    action: "components",
    color: colors.info,
  },
  {
    title: "🎨 Colors",
    description: "Complete color palette reference",
    icon: "palette",
    action: "colors",
    color: colors.warning,
  },
  {
    title: "📝 Typography",
    description: "Font sizes, weights, and families",
    icon: "type",
    action: "typography",
    color: colors.success,
  },
  {
    title: "📱 Auth Flow",
    description: "Complete authentication screens",
    icon: "lock",
    action: "auth",
    color: colors.error,
  },
  {
    title: "🏪 App Routes",
    description: "Explore all app routes",
    icon: "map",
    action: "routes",
    color: colors.purple,
  },
];

export const TemplateHome = () => {
  const { top } = useSafeAreaInsets();

  const handleNavigation = (action: string) => {
    switch (action) {
      case "debug":
        router.push("/debug/navigator");
        break;
      case "components":
        router.push("/debug/components");
        break;
      case "colors":
        router.push("/debug/colors");
        break;
      case "typography":
        router.push("/debug/typography");
        break;
      case "auth":
        router.push("/auth/login");
        break;
      case "routes":
        router.push("/debug/navigator");
        break;
    }
  };

  return (
    <View className="flex-1 bg-gray50">
      {/* Header */}
      <View
        className="bg-gradient-to-b from-primary to-blue-600 px-4 py-6 pb-8"
        style={{ paddingTop: top + 16 }}
      >
        <Text className="text-black text-3xl font-bold">Hexa AI</Text>
        <Text className="text-black text-sm opacity-80 mt-2">
          Template for Development
        </Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>
        {/* Info Card */}
        <View className="bg-primary/10 border-l-4 border-primary rounded-lg p-4 mb-6">
          <Text className="text-primary font-bold">Welcome to Template!</Text>
          <Text className="text-gray700 text-sm mt-2">
            This is your development dashboard. Use the sections below to navigate through all
            pages, components, and design system elements.
          </Text>
        </View>

        {/* Grid of Sections */}
        <View className="gap-3 mb-6">
          {sections.map((section, idx) => (
            <Pressable
              key={idx}
              onPress={() => handleNavigation(section.action)}
              className="bg-white border border-gray200 rounded-lg p-4 flex-row items-center active:bg-gray50"
            >
              <View
                className="w-14 h-14 rounded-lg items-center justify-center mr-4"
                style={{ backgroundColor: section.color + "20" }}
              >
                <Text className="text-2xl">{section.title.split(" ")[0]}</Text>
              </View>

              <View className="flex-1">
                <Text className="text-gray900 font-bold text-base">{section.title}</Text>
                <Text className="text-gray600 text-sm mt-1">{section.description}</Text>
              </View>

              <Text className="text-primary text-xl">→</Text>
            </Pressable>
          ))}
        </View>

        {/* Features Section */}
        <View className="mb-8">
          <Text className="text-gray900 text-lg font-bold mb-3">✨ Features</Text>

          <View className="bg-white border border-gray200 rounded-lg p-4 mb-3 flex-row items-start">
            <View className="w-6 h-6 rounded-full bg-primary items-center justify-center mr-3 mt-0.5 flex-shrink-0">
              <Text className="text-white text-xs font-bold">✓</Text>
            </View>
            <Text className="text-gray700 flex-1">27 Advanced UI Components</Text>
          </View>

          <View className="bg-white border border-gray200 rounded-lg p-4 mb-3 flex-row items-start">
            <View className="w-6 h-6 rounded-full bg-primary items-center justify-center mr-3 mt-0.5 flex-shrink-0">
              <Text className="text-white text-xs font-bold">✓</Text>
            </View>
            <Text className="text-gray700 flex-1">25 API Services with http-client</Text>
          </View>

          <View className="bg-white border border-gray200 rounded-lg p-4 mb-3 flex-row items-start">
            <View className="w-6 h-6 rounded-full bg-primary items-center justify-center mr-3 mt-0.5 flex-shrink-0">
              <Text className="text-white text-xs font-bold">✓</Text>
            </View>
            <Text className="text-gray700 flex-1">Complete Auth Flow</Text>
          </View>

          <View className="bg-white border border-gray200 rounded-lg p-4 mb-3 flex-row items-start">
            <View className="w-6 h-6 rounded-full bg-primary items-center justify-center mr-3 mt-0.5 flex-shrink-0">
              <Text className="text-white text-xs font-bold">✓</Text>
            </View>
            <Text className="text-gray700 flex-1">Legend State + React Query</Text>
          </View>

          <View className="bg-white border border-gray200 rounded-lg p-4 mb-3 flex-row items-start">
            <View className="w-6 h-6 rounded-full bg-primary items-center justify-center mr-3 mt-0.5 flex-shrink-0">
              <Text className="text-white text-xs font-bold">✓</Text>
            </View>
            <Text className="text-gray700 flex-1">Multi-step Onboarding Form</Text>
          </View>

          <View className="bg-white border border-gray200 rounded-lg p-4 flex-row items-start">
            <View className="w-6 h-6 rounded-full bg-primary items-center justify-center mr-3 mt-0.5 flex-shrink-0">
              <Text className="text-white text-xs font-bold">✓</Text>
            </View>
            <Text className="text-gray700 flex-1">Internationalization (i18n)</Text>
          </View>
        </View>

        {/* Quick Links */}
        <View className="mb-8">
          <Text className="text-gray900 text-lg font-bold mb-3">📚 Documentation</Text>

          <View className="bg-white border border-gray200 rounded-lg divide-y">
            <Pressable className="flex-row items-center justify-between p-4 active:bg-gray50">
              <Text className="text-gray700 font-medium">Getting Started</Text>
              <Text className="text-primary">→</Text>
            </Pressable>

            <Pressable className="flex-row items-center justify-between p-4 active:bg-gray50">
              <Text className="text-gray700 font-medium">Project Structure</Text>
              <Text className="text-primary">→</Text>
            </Pressable>

            <Pressable className="flex-row items-center justify-between p-4 active:bg-gray50">
              <Text className="text-gray700 font-medium">Component API</Text>
              <Text className="text-primary">→</Text>
            </Pressable>

            <Pressable className="flex-row items-center justify-between p-4 active:bg-gray50">
              <Text className="text-gray700 font-medium">API Services</Text>
              <Text className="text-primary">→</Text>
            </Pressable>
          </View>
        </View>

        {/* Version Info */}
        <View className="bg-gray100 rounded-lg p-4 mb-8 border border-gray200">
          <Text className="text-gray600 text-xs font-semibold mb-2">VERSION INFO</Text>
          <Text className="text-gray700 text-sm font-mono">
            React 19.0.0{"\n"}React Native 0.79.6{"\n"}Expo 53.0.0{"\n"}TypeScript 5.8.3
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};
