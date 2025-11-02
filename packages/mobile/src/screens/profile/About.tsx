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
import { TABBAR_PADDING } from "@/components/CustomTabBar";

export const About = () => {
  const { top } = useSafeAreaInsets();

  const handleOpenURL = (url: string) => {
    Linking.openURL(url).catch((err) =>
      console.log("Couldn't load page", err)
    );
  };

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
          Hakkında
        </Text>
      </View>

      <View style={{ paddingHorizontal: 20, paddingVertical: 24 }}>
        {/* App Info Card */}
        <View
          className="bg-white rounded-2xl p-8 mb-8 items-center shadow-sm"
          style={{
            borderWidth: 1,
            borderColor: "#F0F0F0",
          }}
        >
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 20,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 16,
            }}
          >
            <Text className="text-white text-5xl font-bold">BR</Text>
          </View>
          <Text className="text-3xl font-bold text-gray-900">BetterResume</Text>
          <Text className="text-gray-600 mt-2 font-medium">Versiyon 1.0.0</Text>
          <Text className="text-gray-500 text-xs mt-4 text-center">
            İş arayanlar için tasarlanmış profesyonel mobil uygulama
          </Text>
        </View>

        {/* Description */}
        <View
          className="bg-white rounded-2xl p-5 mb-8 shadow-sm"
          style={{
            borderWidth: 1,
            borderColor: "#F0F0F0",
          }}
        >
          <Text className="text-gray-800 leading-6 text-sm">
            BetterResume, iş arayanlar için tasarlanmış bir mobil uygulamadır.
            Profesyonel CV oluşturabilir, iş ilanlarını takip edebilir ve
            başvurularınızı etkili bir şekilde yönetebilirsiniz.
          </Text>
        </View>

        {/* Features */}
        <View className="mb-8">
          <View className="flex-row items-center mb-4">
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
              <Icon icon="star" size={18} color={colors.primary} />
            </View>
            <Text className="text-lg font-bold text-gray-900">Özellikler</Text>
          </View>
          <View className="bg-white rounded-2xl overflow-hidden shadow-sm" style={{ borderWidth: 1, borderColor: "#F0F0F0" }}>
            <FeatureItem
              icon="document"
              title="CV Oluşturma"
              description="Profesyonel şablonlar"
            />
            <FeatureItem
              icon="briefcase"
              title="İş İlanları"
              description="Binlerce fırsat keşfet"
            />
            <FeatureItem
              icon="check-circle"
              title="Başvuru Takibi"
              description="Tüm başvurularını yönet"
            />
            <FeatureItem
              icon="star"
              title="Kariyer Danışmanlığı"
              description="AI destekli öneriler"
              isLast
            />
          </View>
        </View>

        {/* Social Links */}
        <View className="mb-8">
          <View className="flex-row items-center mb-4">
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
              <Icon icon="arrow-top-right-on-square" size={18} color={colors.primary} />
            </View>
            <Text className="text-lg font-bold text-gray-900">Bağlantılar</Text>
          </View>
          <View className="bg-white rounded-2xl overflow-hidden shadow-sm" style={{ borderWidth: 1, borderColor: "#F0F0F0" }}>
            <TouchableOpacity
              onPress={() =>
                handleOpenURL("https://www.betterresume.com")
              }
              activeOpacity={0.7}
              className="flex-row items-center justify-between p-4 border-b"
              style={{ borderColor: "#F3F4F6" }}
            >
              <View className="flex-row items-center flex-1">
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
                  <Icon icon="globe-alt" size={20} color={colors.primary} />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-semibold">Website</Text>
                  <Text className="text-gray-600 text-xs mt-1">
                    www.betterresume.com
                  </Text>
                </View>
              </View>
              <Icon icon="chevron-right" size={20} color={colors.textLight} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                handleOpenURL(
                  "https://twitter.com/betterresume"
                )
              }
              activeOpacity={0.7}
              className="flex-row items-center justify-between p-4 border-b"
              style={{ borderColor: "#F3F4F6" }}
            >
              <View className="flex-row items-center flex-1">
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: "#E0F2FE",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <Icon icon="newspaper" size={20} color="#1DA1F2" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-semibold">Twitter</Text>
                  <Text className="text-gray-600 text-xs mt-1">
                    @betterresume
                  </Text>
                </View>
              </View>
              <Icon icon="chevron-right" size={20} color={colors.textLight} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleOpenURL("https://www.linkedin.com/company/betterresume")}
              activeOpacity={0.7}
              className="flex-row items-center justify-between p-4"
            >
              <View className="flex-row items-center flex-1">
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: "#EFF6FF",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <Icon icon="briefcase" size={20} color="#0077B5" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-semibold">LinkedIn</Text>
                  <Text className="text-gray-600 text-xs mt-1">
                    /company/betterresume
                  </Text>
                </View>
              </View>
              <Icon icon="chevron-right" size={20} color={colors.textLight} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Legal */}
        <View className="mb-8">
          <View className="flex-row items-center mb-4">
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
              <Icon icon="document-text" size={18} color={colors.primary} />
            </View>
            <Text className="text-lg font-bold text-gray-900">Yasal</Text>
          </View>
          <View className="bg-white rounded-2xl overflow-hidden shadow-sm" style={{ borderWidth: 1, borderColor: "#F0F0F0" }}>
            <TouchableOpacity
              activeOpacity={0.7}
              className="flex-row items-center justify-between p-4 border-b"
              style={{ borderColor: "#F3F4F6" }}
            >
              <Text className="text-gray-900 font-semibold">
                Gizlilik Politikası
              </Text>
              <Icon icon="chevron-right" size={16} color={colors.textLight} />
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.7}
              className="flex-row items-center justify-between p-4"
            >
              <Text className="text-gray-900 font-semibold">
                Hizmet Şartları
              </Text>
              <Icon icon="chevron-right" size={16} color={colors.textLight} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Copyright */}
        <View className="items-center mb-4">
          <Text className="text-gray-500 text-xs">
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
  isLast,
}: {
  icon: string;
  title: string;
  description: string;
  isLast?: boolean;
}) {
  return (
    <View
      className={`flex-row items-center p-4 ${!isLast ? "border-b" : ""}`}
      style={{
        borderColor: "#F3F4F6",
      }}
    >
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
        <Text className="text-gray-900 font-semibold text-sm">{title}</Text>
        <Text className="text-gray-600 text-xs mt-1">{description}</Text>
      </View>
    </View>
  );
}
