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

export const JobDetails = () => {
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
          <Text className="text-white text-2xl font-bold">İş Detayları</Text>
        </View>
      </View>

      <View className="p-5">
        <View className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-200">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Senior React Developer
          </Text>
          <Text className="text-lg text-gray-600 mb-2">TechCorp</Text>
          <Text className="text-sm text-gray-500">İstanbul, Türkiye</Text>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Maaş Aralığı
          </Text>
          <View className="bg-green-50 rounded-lg p-4 border border-green-200">
            <Text className="text-xl font-bold text-green-600">
              50,000 - 80,000 TL
            </Text>
          </View>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            İş Açıklaması
          </Text>
          <Text className="text-gray-700 leading-6">
            Biz modern web teknolojileri kullanarak kullanıcı dostu uygulamalar geliştiriyoruz.
            Senior developer olarak, ekibimizi yönetecek ve mimarı tasarlayacaksınız.
          </Text>
        </View>

        <View className="flex-row gap-3">
          <TouchableOpacity className="flex-1 bg-blue-500 rounded-lg py-4 items-center">
            <Text className="text-white font-semibold">Başvur</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 bg-gray-200 rounded-lg py-4 items-center">
            <Text className="text-gray-900 font-semibold">Kaydet</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};
