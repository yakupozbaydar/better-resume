import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { lightHaptic } from "@/utils/haptics";
import { SPECIALTIES } from "@/screens/Home";

export function Specialties() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-gray50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-6 py-4 bg-gray50 flex-row items-center">
        <TouchableOpacity
          onPress={() => {
            lightHaptic();
            router.back();
          }}
          className="mr-4"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon icon="chevron-left" size={24} color={colors.gray900} />
        </TouchableOpacity>
        <Text className="text-textPrimary text-2xl font-bold">Diş Hekimliği Türleri</Text>
      </View>

      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: TABBAR_PADDING }}
      >
        <Text className="text-textSecondary text-sm mb-4">
          {SPECIALTIES.length} specialties available
        </Text>

        {SPECIALTIES.map((specialty) => (
          <TouchableOpacity
            key={specialty.id}
            onPress={() => {
              lightHaptic();
              // Navigate to doctors filtered by specialty
            }}
            activeOpacity={0.7}
            className="bg-white rounded-2xl p-5 mb-4 flex-row items-center"
            style={{
              shadowColor: colors.gray900,
              shadowOffset: {
                width: 0,
                height: 2,
              },
              shadowOpacity: 0.08,
              shadowRadius: 4,
              elevation: 2,
            }}
          >
            <View className="w-14 h-14 rounded-full bg-primaryLight items-center justify-center mr-4">
              <Icon icon={specialty.icon} size={28} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-textPrimary text-lg font-bold">
                {specialty.name}
              </Text>
              <Text className="text-textSecondary text-sm mt-1">
                {specialty.description}
              </Text>
              <View className="flex-row items-center mt-2">
                <Icon icon="user" size={14} color={colors.primary} />
                <Text className="text-primary text-xs font-medium ml-1">
                  {specialty.doctors} doctors available
                </Text>
              </View>
            </View>
            <Icon icon="chevron-right" size={20} color={colors.gray400} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}
