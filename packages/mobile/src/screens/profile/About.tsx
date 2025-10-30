import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";

export const About = () => {
  const { top } = useSafeAreaInsets();

  const handleOpenURL = (url: string) => {
    Linking.openURL(url).catch((err) =>
      console.log("Couldn't load page", err)
    );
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
            Hakkında
          </Text>
        </View>
      </View>

      <View className="p-5">
        {/* App Info */}
        <View className="items-center mb-8 pt-4">
          <View className="bg-primary rounded-full p-6 mb-4">
            <Text className="text-white text-4xl font-bold">BR</Text>
          </View>
          <Text className="text-2xl font-bold text-gray-900">BetterResume</Text>
          <Text className="text-gray-600 mt-2">Versiyon 1.0.0</Text>
        </View>

        {/* Description */}
        <View className="bg-gray-50 rounded-xl p-4 mb-6">
          <Text className="text-gray-800 leading-6">
            BetterResume, iş arayanlar için tasarlanmış bir mobil uygulamadır.
            CV oluşturable, iş ilanlarını takip edebilir ve başvurularınızı
            yönetebilirsiniz.
          </Text>
        </View>

        {/* Features */}
        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            ✨ Özellikler
          </Text>
          <FeatureItem
            icon="document"
            title="CV Oluşturma"
            description="Profesyonel CV şablonları"
          />
          <FeatureItem
            icon="briefcase"
            title="İş İlanları"
            description="Binlerce iş fırsatı keşfedin"
          />
          <FeatureItem
            icon="checkbox-marked"
            title="Başvuru Takibi"
            description="Tüm başvurularınızı yönetin"
          />
          <FeatureItem
            icon="target"
            title="Kariyer Danışmanlığı"
            description="AI destekli öneriler al"
          />
        </View>

        {/* Social Links */}
        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            🔗 Bağlantılar
          </Text>
          <TouchableOpacity
            onPress={() =>
              handleOpenURL("https://www.betterresume.com")
            }
            className="flex-row items-center bg-white border border-gray-200 rounded-lg p-4 mb-3"
          >
            <Icon icon="globe" size={20} color={colors.primary} />
            <View className="flex-1 ml-3">
              <Text className="text-gray-900 font-semibold">Website</Text>
              <Text className="text-gray-600 text-sm">
                www.betterresume.com
              </Text>
            </View>
            <Icon icon="chevron-right" size={20} color={colors.textLight} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              handleOpenURL(
                "https://twitter.com/betterresume"
              )
            }
            className="flex-row items-center bg-white border border-gray-200 rounded-lg p-4 mb-3"
          >
            <Icon icon="twitter" size={20} color="#1DA1F2" />
            <View className="flex-1 ml-3">
              <Text className="text-gray-900 font-semibold">Twitter</Text>
              <Text className="text-gray-600 text-sm">@betterresume</Text>
            </View>
            <Icon icon="chevron-right" size={20} color={colors.textLight} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleOpenURL("https://www.linkedin.com/company/betterresume")}
            className="flex-row items-center bg-white border border-gray-200 rounded-lg p-4"
          >
            <Icon icon="linkedin" size={20} color="#0077B5" />
            <View className="flex-1 ml-3">
              <Text className="text-gray-900 font-semibold">LinkedIn</Text>
              <Text className="text-gray-600 text-sm">/company/betterresume</Text>
            </View>
            <Icon icon="chevron-right" size={20} color={colors.textLight} />
          </TouchableOpacity>
        </View>

        {/* Legal */}
        <View className="bg-gray-50 rounded-xl p-4 mb-6">
          <Text className="text-gray-900 font-semibold mb-3">Yasal</Text>
          <TouchableOpacity className="flex-row items-center py-2 border-b border-gray-200">
            <Text className="text-gray-700 flex-1">Gizlilik Politikası</Text>
            <Icon icon="chevron-right" size={16} color={colors.textLight} />
          </TouchableOpacity>
          <TouchableOpacity className="flex-row items-center py-2">
            <Text className="text-gray-700 flex-1">
              Hizmet Şartları
            </Text>
            <Icon icon="chevron-right" size={16} color={colors.textLight} />
          </TouchableOpacity>
        </View>

        {/* Copyright */}
        <View className="items-center mb-4">
          <Text className="text-gray-500 text-sm">
            © 2024 BetterResume. Tüm hakları saklıdır.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

function FeatureItem({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <View className="flex-row items-center mb-4 bg-white p-3 rounded-lg border border-gray-100">
      <View className="bg-primary rounded-full p-2 mr-3">
        <Icon icon={icon} size={20} color="white" />
      </View>
      <View className="flex-1">
        <Text className="text-gray-900 font-semibold text-sm">{title}</Text>
        <Text className="text-gray-600 text-xs mt-1">{description}</Text>
      </View>
    </View>
  );
}
