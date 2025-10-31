import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";

const TEMPLATES = [
  { id: 1, name: "Modern", description: "Minimalist tasarım" },
  { id: 2, name: "Classic", description: "Geleneksel düzen" },
  { id: 3, name: "Creative", description: "Yaratıcı tasarım" },
];

export const CVTemplates = () => {
  const { top } = useSafeAreaInsets();

  return (
    <ScrollView className="flex-1 bg-white" contentContainerStyle={{ paddingBottom: TABBAR_PADDING }}>
      {/* Header */}
      <View
        style={{
          paddingTop: top + 20,
          paddingHorizontal: 20,
          paddingBottom: 20,
          backgroundColor: colors.primary,
        }}
      >
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Text className="text-white text-2xl">←</Text>
          </TouchableOpacity>
          <Text className="text-white text-2xl font-bold">CV Şablonları</Text>
        </View>
      </View>

      <View className="p-5">
        {TEMPLATES.map((template) => (
          <TouchableOpacity
            key={template.id}
            className="bg-white border border-gray-200 rounded-xl p-4 mb-3 flex-row items-center"
          >
            <View className="flex-1">
              <Text className="text-lg font-bold text-gray-900">
                {template.name}
              </Text>
              <Text className="text-sm text-gray-600 mt-1">
                {template.description}
              </Text>
            </View>
            <View
              style={{
                width: 60,
                height: 80,
                backgroundColor: colors.primaryLight,
                borderRadius: 8,
              }}
            />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};
