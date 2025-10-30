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
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { authState$ } from "@/store/auth.state";

export const PersonalInfo = () => {
  const { top } = useSafeAreaInsets();
  const user = authState$.user.get();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  const handleSave = () => {
    setIsEditing(false);
  };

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
        <View className="flex-row items-center mb-4">
          <TouchableOpacity onPress={() => router.back()}>
            <Icon icon="arrow-left" size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-2xl font-bold ml-3 flex-1">
            Kişisel Bilgiler
          </Text>
        </View>
      </View>

      <View className="p-5">
        {/* Name Field */}
        <View className="mb-6">
          <Text className="text-gray-700 font-semibold mb-2">Ad Soyad</Text>
          <TextInput
            value={formData.fullName}
            onChangeText={(text) =>
              setFormData({ ...formData, fullName: text })
            }
            editable={isEditing}
            className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
            placeholderTextColor={colors.textLight}
          />
        </View>

        {/* Email Field */}
        <View className="mb-6">
          <Text className="text-gray-700 font-semibold mb-2">E-posta</Text>
          <TextInput
            value={formData.email}
            onChangeText={(text) => setFormData({ ...formData, email: text })}
            editable={isEditing}
            keyboardType="email-address"
            className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
            placeholderTextColor={colors.textLight}
          />
        </View>

        {/* Phone Field */}
        <View className="mb-6">
          <Text className="text-gray-700 font-semibold mb-2">Telefon</Text>
          <TextInput
            value={formData.phone}
            onChangeText={(text) => setFormData({ ...formData, phone: text })}
            editable={isEditing}
            keyboardType="phone-pad"
            className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
            placeholderTextColor={colors.textLight}
          />
        </View>

        {/* Action Button */}
        {isEditing ? (
          <TouchableOpacity
            onPress={handleSave}
            className="bg-green-500 rounded-lg py-4 items-center"
          >
            <Text className="text-white font-semibold text-base">Kaydet</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => setIsEditing(true)}
            className="bg-blue-500 rounded-lg py-4 items-center flex-row justify-center"
          >
            <Icon icon="pencil" size={20} color="white" />
            <Text className="text-white font-semibold text-base ml-2">
              Düzenle
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};
