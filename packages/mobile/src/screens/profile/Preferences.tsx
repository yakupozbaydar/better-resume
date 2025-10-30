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
    key,
  }: {
    label: string;
    description: string;
    key: keyof typeof preferences;
  }) => (
    <View className="flex-row items-center justify-between p-4 border-b border-gray-100">
      <View className="flex-1">
        <Text className="text-gray-900 font-semibold">{label}</Text>
        <Text className="text-gray-600 text-sm mt-1">{description}</Text>
      </View>
      <Switch
        value={preferences[key]}
        onValueChange={() => togglePreference(key)}
        trackColor={{ false: "#E5E7EB", true: colors.primary }}
      />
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
            Tercihler
          </Text>
        </View>
      </View>

      {/* Notifications Section */}
      <View className="mt-6 bg-white rounded-xl mx-4 shadow-sm border border-gray-100">
        <View className="px-4 py-3 border-b border-gray-100">
          <Text className="text-lg font-bold text-gray-900">
            🔔 Bildirimler
          </Text>
        </View>
        <PreferenceItem
          label="Push Bildirimleri"
          description="Mobil cihazda anlık bildirimler al"
          key="pushNotifications"
        />
        <PreferenceItem
          label="E-posta Bildirimleri"
          description="E-posta ile güncellemeler al"
          key="emailNotifications"
        />
      </View>

      {/* Job Alerts Section */}
      <View className="mt-4 bg-white rounded-xl mx-4 shadow-sm border border-gray-100">
        <View className="px-4 py-3 border-b border-gray-100">
          <Text className="text-lg font-bold text-gray-900">
            💼 İş İlanları
          </Text>
        </View>
        <PreferenceItem
          label="İş Uyarıları"
          description="Uygun iş ilanları için bildiri al"
          key="jobAlerts"
        />
        <PreferenceItem
          label="Başvuru Güncellemeleri"
          description="Başvurularındaki değişiklikleri bildiri"
          key="applicationUpdates"
        />
      </View>

      {/* Marketing Section */}
      <View className="mt-4 bg-white rounded-xl mx-4 shadow-sm border border-gray-100 mb-6">
        <View className="px-4 py-3 border-b border-gray-100">
          <Text className="text-lg font-bold text-gray-900">
            📢 Pazarlama
          </Text>
        </View>
        <PreferenceItem
          label="Pazarlama E-postaları"
          description="Yeni özellikleri ve önerilerini öğren"
          key="marketingEmails"
        />
      </View>
    </ScrollView>
  );
};
