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
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { authState$ } from "@/store/auth.state";

interface InputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "email-address" | "phone-pad";
  editable: boolean;
  icon: string;
}

const InputField = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  editable,
  icon,
}: InputFieldProps) => (
  <View className="mb-5">
    <Text className="text-sm font-semibold text-gray-900 mb-3">{label}</Text>
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: editable ? colors.primary : "#E5E7EB",
        borderRadius: 12,
        paddingHorizontal: 14,
        backgroundColor: editable ? "#F8F9FE" : "#F9FAFB",
      }}
    >
      <Icon icon={icon} size={20} color={colors.primary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor={colors.textLight}
        className="flex-1 ml-3 py-4 text-gray-900 font-medium"
      />
    </View>
  </View>
);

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
    <ScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{ paddingBottom: TABBAR_PADDING }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        style={{
          paddingTop: top + 16,
          paddingHorizontal: 20,
          paddingBottom: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 12,
        }}
      >
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
          <Icon icon="arrow-left" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-gray-900 flex-1">
          Kişisel Bilgiler
        </Text>
      </View>

      <View style={{ paddingHorizontal: 20, paddingVertical: 24 }}>
        {/* Info Card */}
        <View className="bg-white rounded-2xl p-5 shadow-sm mb-8" style={{ borderWidth: 1, borderColor: "#F0F0F0" }}>
          <View className="flex-row items-center mb-6">
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                backgroundColor: colors.primaryLight,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon icon="person" size={24} color={colors.primary} />
            </View>
            <View className="ml-4 flex-1">
              <Text className="text-base font-bold text-gray-900">
                {user?.fullName || "Kullanıcı"}
              </Text>
              <Text className="text-sm text-gray-500 mt-1">
                Hesap Bilgileri
              </Text>
            </View>
          </View>
        </View>

        {/* Form Fields */}
        <View className="bg-white rounded-2xl p-6 shadow-sm" style={{ borderWidth: 1, borderColor: "#F0F0F0" }}>
          <InputField
            label="Ad Soyad"
            value={formData.fullName}
            onChangeText={(text) =>
              setFormData({ ...formData, fullName: text })
            }
            placeholder="Ad ve soyadınızı girin"
            editable={isEditing}
            icon="person"
          />

          <InputField
            label="E-posta"
            value={formData.email}
            onChangeText={(text) => setFormData({ ...formData, email: text })}
            placeholder="E-posta adresiniz"
            keyboardType="email-address"
            editable={isEditing}
            icon="envelope"
          />

          <InputField
            label="Telefon"
            value={formData.phone}
            onChangeText={(text) => setFormData({ ...formData, phone: text })}
            placeholder="Telefon numaranız"
            keyboardType="phone-pad"
            editable={isEditing}
            icon="phone"
          />
        </View>

        {/* Action Buttons */}
        <View className="mt-8 flex-row gap-3">
          {isEditing && (
            <TouchableOpacity
              onPress={() => setIsEditing(false)}
              className="flex-1 bg-gray-100 rounded-xl py-4 items-center"
              activeOpacity={0.7}
            >
              <Text
                className="font-semibold text-base"
                style={{ color: colors.primary }}
              >
                İptal
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={isEditing ? handleSave : () => setIsEditing(true)}
            className="flex-1 rounded-xl py-4 items-center flex-row justify-center"
            style={{ backgroundColor: colors.primary }}
            activeOpacity={0.8}
          >
            <Icon
              icon={isEditing ? "check" : "pencil"}
              size={20}
              color="white"
            />
            <Text className="text-white font-semibold text-base ml-2">
              {isEditing ? "Kaydet" : "Düzenle"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};
