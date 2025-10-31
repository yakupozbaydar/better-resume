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
import { TABBAR_PADDING } from "@/components/CustomTabBar";

export const EditCV = () => {
  const { top } = useSafeAreaInsets();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    summary: "",
  });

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
          <Text className="text-white text-2xl font-bold">CV Düzenle</Text>
        </View>
      </View>

      <View className="p-5">
        <Text className="text-lg font-bold text-gray-900 mb-4">
          Kişisel Bilgiler
        </Text>

        <View className="mb-4">
          <Text className="text-gray-700 font-semibold mb-2">Ad Soyad *</Text>
          <TextInput
            value={formData.fullName}
            onChangeText={(text) =>
              setFormData({ ...formData, fullName: text })
            }
            placeholder="Adınız Soyadınız"
            className="border border-gray-300 rounded-lg px-4 py-3"
            placeholderTextColor="#999"
          />
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-semibold mb-2">E-posta *</Text>
          <TextInput
            value={formData.email}
            onChangeText={(text) =>
              setFormData({ ...formData, email: text })
            }
            placeholder="email@example.com"
            keyboardType="email-address"
            className="border border-gray-300 rounded-lg px-4 py-3"
            placeholderTextColor="#999"
          />
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-semibold mb-2">Telefon</Text>
          <TextInput
            value={formData.phone}
            onChangeText={(text) =>
              setFormData({ ...formData, phone: text })
            }
            placeholder="+90 555 123 4567"
            keyboardType="phone-pad"
            className="border border-gray-300 rounded-lg px-4 py-3"
            placeholderTextColor="#999"
          />
        </View>

        <View className="mb-6">
          <Text className="text-gray-700 font-semibold mb-2">Profesyonel Özet</Text>
          <TextInput
            value={formData.summary}
            onChangeText={(text) =>
              setFormData({ ...formData, summary: text })
            }
            placeholder="Kendinizi tanıtın..."
            multiline
            numberOfLines={4}
            className="border border-gray-300 rounded-lg px-4 py-3"
            placeholderTextColor="#999"
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity className="bg-green-500 rounded-lg py-4 items-center">
          <Text className="text-white font-semibold text-base">Kaydet</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};
