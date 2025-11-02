import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";

interface PasswordFieldProps {
  label: string;
  value: string;
  field: keyof typeof formData;
  showPassword: keyof typeof showPasswords;
  showPasswords: typeof showPasswords;
  formData: typeof formData;
  setFormData: (data: typeof formData) => void;
  setShowPasswords: (passwords: typeof showPasswords) => void;
}

export const ChangePassword = () => {
  const { top } = useSafeAreaInsets();
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleChangePassword = () => {
    if (!formData.currentPassword) {
      Alert.alert("Hata", "Mevcut şifreyi girin");
      return;
    }
    if (!formData.newPassword) {
      Alert.alert("Hata", "Yeni şifreyi girin");
      return;
    }
    if (formData.newPassword.length < 6) {
      Alert.alert("Hata", "Şifre en az 6 karakter olmalıdır");
      return;
    }
    if (formData.newPassword !== formData.confirmPassword) {
      Alert.alert("Hata", "Şifreler eşleşmiyor");
      return;
    }

    Alert.alert("Başarı", "Şifreniz başarıyla değiştirildi");
    setFormData({ currentPassword: "", newPassword: "", confirmPassword: "" });
  };

  const PasswordField = ({
    label,
    value,
    field,
    showPassword,
  }: {
    label: string;
    value: string;
    field: keyof typeof formData;
    showPassword: keyof typeof showPasswords;
  }) => (
    <View className="mb-5">
      <Text className="text-sm font-semibold text-gray-900 mb-3">{label}</Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          borderWidth: 1,
          borderColor: "#E5E7EB",
          borderRadius: 12,
          paddingHorizontal: 14,
          backgroundColor: "#F9FAFB",
        }}
      >
        <Icon icon="lock" size={20} color={colors.primary} />
        <TextInput
          value={value}
          onChangeText={(text) =>
            setFormData({ ...formData, [field]: text })
          }
          secureTextEntry={!showPasswords[showPassword]}
          placeholder={label}
          placeholderTextColor={colors.textLight}
          className="flex-1 ml-3 py-4 text-gray-900 font-medium"
        />
        <TouchableOpacity
          onPress={() =>
            setShowPasswords((prev) => ({
              ...prev,
              [showPassword]: !prev[showPassword],
            }))
          }
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon
            icon={showPasswords[showPassword] ? "eye-off" : "eye"}
            size={20}
            color={colors.primary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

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
          Şifre Değiştir
        </Text>
      </View>

      <View style={{ paddingHorizontal: 20, paddingVertical: 24 }}>
        {/* Security Info Card */}
        <View
          className="bg-orange-50 rounded-2xl p-4 mb-8 flex-row"
          style={{
            borderWidth: 1,
            borderColor: "#FED7AA",
          }}
        >
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              backgroundColor: "#FB923C",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 12,
            }}
          >
            <Icon icon="exclamation-circle" size={20} color="white" />
          </View>
          <View className="flex-1">
            <Text className="font-semibold text-orange-900 text-sm">
              Güvenlik Uyarısı
            </Text>
            <Text className="text-orange-700 text-xs mt-1">
              Şifrenizi hiç kimse ile paylaşmayın
            </Text>
          </View>
        </View>

        {/* Password Form */}
        <View className="bg-white rounded-2xl p-6 shadow-sm mb-6" style={{ borderWidth: 1, borderColor: "#F0F0F0" }}>
          <PasswordField
            label="Mevcut Şifre"
            value={formData.currentPassword}
            field="currentPassword"
            showPassword="current"
          />

          <View className="border-t border-gray-100 my-2" />

          <PasswordField
            label="Yeni Şifre"
            value={formData.newPassword}
            field="newPassword"
            showPassword="new"
          />

          <View className="border-t border-gray-100 my-2" />

          <PasswordField
            label="Şifreyi Onayla"
            value={formData.confirmPassword}
            field="confirmPassword"
            showPassword="confirm"
          />
        </View>

        {/* Password Requirements */}
        <View className="bg-blue-50 rounded-xl p-4 mb-8" style={{ borderWidth: 1, borderColor: "#DBEAFE" }}>
          <Text className="font-semibold text-blue-900 text-sm mb-3">
            Şifre Gereksinimleri
          </Text>
          <View className="space-y-2">
            <PasswordRequirement
              met={formData.newPassword.length >= 6}
              text="En az 6 karakter"
            />
            <PasswordRequirement
              met={formData.newPassword !== formData.currentPassword}
              text="Mevcut şifreden farklı olmalı"
            />
            <PasswordRequirement
              met={
                formData.newPassword === formData.confirmPassword &&
                formData.newPassword !== ""
              }
              text="Şifreler eşleşmeli"
            />
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          onPress={handleChangePassword}
          className="rounded-xl py-4 items-center flex-row justify-center"
          style={{ backgroundColor: colors.primary }}
          activeOpacity={0.8}
        >
          <Icon icon="check" size={20} color="white" />
          <Text className="text-white font-semibold text-base ml-2">
            Şifreyi Güncelle
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

function PasswordRequirement({
  met,
  text,
}: {
  met: boolean;
  text: string;
}) {
  return (
    <View className="flex-row items-center">
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: 10,
          backgroundColor: met ? "#10B981" : "#E5E7EB",
          alignItems: "center",
          justifyContent: "center",
          marginRight: 10,
        }}
      >
        {met && <Icon icon="check" size={12} color="white" />}
      </View>
      <Text
        className="text-sm"
        style={{
          color: met ? "#0F766E" : "#9CA3AF",
        }}
      >
        {text}
      </Text>
    </View>
  );
}
