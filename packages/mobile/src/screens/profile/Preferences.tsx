import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";

export const Preferences = () => {
  const { top } = useSafeAreaInsets();
  const [preferences, setPreferences] = useState({
    pushNotifications: true,
    emailNotifications: true,
    jobAlerts: true,
    applicationUpdates: true,
    marketingEmails: false,
  });

  const togglePreference = (key: keyof typeof preferences) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const PreferenceItem = ({
    label,
    description,
    prefKey,
    icon,
  }: {
    label: string;
    description: string;
    prefKey: keyof typeof preferences;
    icon: string;
  }) => (
    <View className="flex-row items-center justify-between p-4 border-b border-gray-50 last:border-b-0">
      <View className="flex-1 flex-row items-center">
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            backgroundColor: colors.primaryLight,
            alignItems: "center",
            justifyContent: "center",
            marginRight: 12,
          }}
        >
          <Icon icon={icon} size={20} color={colors.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-gray-900 font-semibold text-sm">{label}</Text>
          <Text className="text-gray-500 text-xs mt-1">{description}</Text>
        </View>
      </View>
      <Switch
        value={preferences[prefKey]}
        onValueChange={() => togglePreference(prefKey)}
        trackColor={{ false: "#E5E7EB", true: colors.primary }}
      />
    </View>
  );

  const SectionHeader = ({
    icon,
    title,
  }: {
    icon: string;
    title: string;
  }) => (
    <View className="flex-row items-center mb-4 mt-6">
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          backgroundColor: colors.primaryLight,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 10,
        }}
      >
        <Icon icon={icon} size={18} color={colors.primary} />
      </View>
      <Text className="text-lg font-bold text-gray-900">{title}</Text>
    </View>
  );

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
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
          Tercihler
        </Text>
      </View>

      <View style={{ paddingHorizontal: 20, paddingTop: 24 }}>
        {/* Notifications Section */}
        <SectionHeader icon="bell" title="Bildirimler" />
        <View className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ borderWidth: 1, borderColor: "#F0F0F0" }}>
          <PreferenceItem
            label="Push Bildirimleri"
            description="Mobil cihazda anlık bildirimler"
            prefKey="pushNotifications"
            icon="bell"
          />
          <PreferenceItem
            label="E-posta Bildirimleri"
            description="E-posta ile güncellemeler"
            prefKey="emailNotifications"
            icon="envelope"
          />
        </View>

        {/* Job Alerts Section */}
        <SectionHeader icon="briefcase" title="İş & Başvurular" />
        <View className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ borderWidth: 1, borderColor: "#F0F0F0" }}>
          <PreferenceItem
            label="İş Uyarıları"
            description="Uygun iş ilanları için bildiri"
            prefKey="jobAlerts"
            icon="magnifying-glass"
          />
          <PreferenceItem
            label="Başvuru Güncellemeleri"
            description="Başvurularındaki değişiklikleri gör"
            prefKey="applicationUpdates"
            icon="check-circle"
          />
        </View>

        {/* Marketing Section */}
        <SectionHeader icon="megaphone" title="Pazarlama" />
        <View className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6" style={{ borderWidth: 1, borderColor: "#F0F0F0" }}>
          <PreferenceItem
            label="Pazarlama E-postaları"
            description="Yeni özellikleri ve önerilerini öğren"
            prefKey="marketingEmails"
            icon="envelope"
          />
        </View>

        {/* Info Card */}
        <View
          className="bg-blue-50 rounded-2xl p-4 mb-6"
          style={{
            borderWidth: 1,
            borderColor: "#DBEAFE",
          }}
        >
          <View className="flex-row">
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                backgroundColor: "#3B82F6",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 12,
              }}
            >
              <Icon icon="information-circle" size={20} color="white" />
            </View>
            <View className="flex-1">
              <Text className="font-semibold text-blue-900 text-sm">
                Bildirim Tercihleriniz
              </Text>
              <Text className="text-blue-700 text-xs mt-1">
                Tercihleriniz otomatik olarak kaydedilir
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};
