import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { colors } from "@/style/colors";

export const CreateCV = () => {
  const { top } = useSafeAreaInsets();
  const [cvName, setCVName] = useState("");

  return (
    <ScrollView className="flex-1 bg-white">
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
          <Text className="text-white text-2xl font-bold">CV Oluştur</Text>
        </View>
      </View>

      <View className="p-5">
        <View className="mb-8">
          <Text className="text-gray-600 mb-4">
            Yeni bir CV oluşturmak için adım adım rehberi takip edin.
          </Text>
        </View>

        {/* Step 1 */}
        <View className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-200">
          <View className="flex-row items-center mb-3">
            <View className="bg-blue-500 rounded-full w-8 h-8 items-center justify-center mr-3">
              <Text className="text-white font-bold">1</Text>
            </View>
            <Text className="text-lg font-bold text-gray-900">CV Adı</Text>
          </View>
          <TextInput
            value={cvName}
            onChangeText={setCVName}
            placeholder="ör: Tech CV"
            className="border border-gray-300 rounded-lg px-4 py-3 bg-white"
            placeholderTextColor="#999"
          />
        </View>

        {/* Step 2 */}
        <View className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-200">
          <View className="flex-row items-center mb-3">
            <View className="bg-gray-400 rounded-full w-8 h-8 items-center justify-center mr-3">
              <Text className="text-white font-bold">2</Text>
            </View>
            <Text className="text-lg font-bold text-gray-700">
              Kişisel Bilgiler
            </Text>
          </View>
          <Text className="text-gray-600 text-sm">
            İlk adımı tamamladıktan sonra kişisel bilgilerinizi ekleyin
          </Text>
        </View>

        {/* Step 3 */}
        <View className="bg-gray-50 rounded-xl p-4 mb-8 border border-gray-200">
          <View className="flex-row items-center mb-3">
            <View className="bg-gray-400 rounded-full w-8 h-8 items-center justify-center mr-3">
              <Text className="text-white font-bold">3</Text>
            </View>
            <Text className="text-lg font-bold text-gray-700">
              Deneyim & Eğitim
            </Text>
          </View>
          <Text className="text-gray-600 text-sm">
            İş deneyiminizi ve eğitim bilgilerinizi ekleyin
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => router.push("/(tabs)/cv/edit-cv")}
          disabled={!cvName.trim()}
          className={`rounded-lg py-4 items-center ${
            cvName.trim() ? "bg-blue-500" : "bg-gray-300"
          }`}
        >
          <Text className="text-white font-semibold text-base">
            Devam Et
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};
