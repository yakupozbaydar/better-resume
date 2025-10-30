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
    <View className="mb-6">
      <Text className="text-gray-700 font-semibold mb-2">{label}</Text>
      <View className="flex-row items-center border border-gray-300 rounded-lg overflow-hidden">
        <TextInput
          value={value}
          onChangeText={(text) =>
            setFormData({ ...formData, [field]: text })
          }
          secureTextEntry={!showPasswords[showPassword]}
          className="flex-1 px-4 py-3 text-gray-900"
          placeholderTextColor={colors.textLight}
        />
        <TouchableOpacity
          onPress={() =>
            setShowPasswords((prev) => ({
              ...prev,
              [showPassword]: !prev[showPassword],
            }))
          }
          className="pr-4"
        >
          <Icon
            icon={showPasswords[showPassword] ? "eye-off" : "eye"}
            size={20}
            color={colors.textLight}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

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
            Şifre Değiştir
          </Text>
        </View>
      </View>

      <View className="p-5">
        <PasswordField
          label="Mevcut Şifre"
          value={formData.currentPassword}
          field="currentPassword"
          showPassword="current"
        />

        <PasswordField
          label="Yeni Şifre"
          value={formData.newPassword}
          field="newPassword"
          showPassword="new"
        />

        <PasswordField
          label="Şifreyi Onayla"
          value={formData.confirmPassword}
          field="confirmPassword"
          showPassword="confirm"
        />

        <TouchableOpacity
          onPress={handleChangePassword}
          className="bg-green-500 rounded-lg py-4 items-center mt-2"
        >
          <Text className="text-white font-semibold text-base">
            Şifreyi Güncelle
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};
