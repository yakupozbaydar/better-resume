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

const VERSIONS = [
  { id: 1, name: "CV v1.0", date: "30 Eki 2024", status: "aktif" },
  { id: 2, name: "CV v0.9", date: "25 Eki 2024", status: "yedek" },
  { id: 3, name: "CV v0.8", date: "20 Eki 2024", status: "yedek" },
];

export const CVVersions = () => {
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
          <Text className="text-white text-2xl font-bold">CV Versiyonları</Text>
        </View>
      </View>

      <View className="p-5">
        {VERSIONS.map((version) => (
          <View
            key={version.id}
            className="bg-white border border-gray-200 rounded-xl p-4 mb-3 flex-row items-center justify-between"
          >
            <View className="flex-1">
              <Text className="text-lg font-bold text-gray-900">
                {version.name}
              </Text>
              <Text className="text-sm text-gray-600 mt-1">{version.date}</Text>
            </View>
            <View className="flex-row gap-2">
              <TouchableOpacity className="bg-blue-50 px-3 py-2 rounded-lg">
                <Text className="text-blue-600 text-xs font-semibold">Aç</Text>
              </TouchableOpacity>
              {version.status === "aktif" && (
                <View className="bg-green-100 px-3 py-2 rounded-lg">
                  <Text className="text-green-600 text-xs font-semibold">
                    Aktif
                  </Text>
                </View>
              )}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};
