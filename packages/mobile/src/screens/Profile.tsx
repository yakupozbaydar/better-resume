import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { lightHaptic } from "@/utils/haptics";
import { useAuth } from "@/hooks/useAuth";
import { authState$ } from "@/store/auth.state";

interface MenuOption {
  id: string;
  title: string;
  description?: string;
  icon: string;
  action: () => void;
  color?: string;
  isDangerous?: boolean;
}

export function Profile() {
  const { top } = useSafeAreaInsets();
  const { logout } = useAuth();
  const user = authState$.user.get();

  const handleLogout = () => {
    Alert.alert(
      "Çıkış Yap",
      "Hesaptan çıkış yapmak istediğinizden emin misiniz?",
      [
        {
          text: "İptal",
          onPress: () => {},
          style: "cancel",
        },
        {
          text: "Evet, Çıkış Yap",
          onPress: async () => {
            try {
              await logout();
              router.replace("/auth/welcome");
            } catch (error) {
              Alert.alert("Hata", "Çıkış yapılırken hata oluştu");
            }
          },
          style: "destructive",
        },
      ]
    );
  };

  const menuOptions: MenuOption[] = [
    {
      id: "personal-info",
      title: "Kişisel Bilgiler",
      description: "İsim, e-posta ve telefon",
      icon: "identification",
      action: () => {
        lightHaptic();
        router.push("/profile/personal-info");
      },
    },
    {
      id: "change-password",
      title: "Şifre Değiştir",
      description: "Hesap güvenliği",
      icon: "lock-closed",
      action: () => {
        lightHaptic();
        router.push("/profile/change-password");
      },
    },
    {
      id: "preferences",
      title: "Tercihler",
      description: "Bildirimler ve tema",
      icon: "cog-6-tooth",
      action: () => {
        lightHaptic();
        router.push("/profile/preferences");
      },
    },
    {
      id: "help",
      title: "Yardım & Destek",
      description: "SSS ve iletişim",
      icon: "lifebuoy",
      action: () => {
        lightHaptic();
        router.push("/profile/help");
      },
    },
    {
      id: "about",
      title: "Hakkında",
      description: "Versiyon ve bilgiler",
      icon: "information-circle",
      action: () => {
        lightHaptic();
        router.push("/profile/about");
      },
    },
    {
      id: "debug",
      title: "🐛 Debug & Test",
      description: "Feature test ve API debugging",
      icon: "wrench-screwdriver",
      action: () => {
        lightHaptic();
        router.push("/profile/debug");
      },
    },
    {
      id: "logout",
      title: "Çıkış Yap",
      icon: "arrow-left-end-on-rectangle",
      color: colors.error,
      isDangerous: true,
      action: handleLogout,
    },
  ];

  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{ paddingBottom: TABBAR_PADDING }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        style={{
          paddingTop: top + 20,
          paddingHorizontal: 20,
          paddingBottom: 20,
        }}
      >
        <Text className="text-2xl font-bold text-gray-900 mb-2">Profil</Text>
        <Text className="text-gray-500 font-medium">
          {user?.email || "Yükleniliyor..."}
        </Text>
      </View>

      {/* User Info Card */}
      <View className="mx-5 mt-6 bg-white rounded-2xl p-5 shadow-sm">
        <View className="flex-row items-center">
          <View
            style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: colors.primaryLight,
              alignItems: "center",
              justifyContent: "center",
              marginRight: 15,
            }}
          >
            <Icon icon="person" size={28} color={colors.primary} />
          </View>
          <View className="flex-1">
            <Text className="text-lg font-bold text-black">
              {user?.name || "Kullanıcı"}
            </Text>
            <Text className="text-sm text-textLight mt-1">
              {user?.email || "email@example.com"}
            </Text>
          </View>
        </View>
      </View>

      {/* Menu Options */}
      <View className="mx-5 mt-8">
        {menuOptions.map((option, index) => (
          <TouchableOpacity
            key={option.id}
            onPress={option.action}
            activeOpacity={0.7}
            style={{
              backgroundColor: option.isDangerous ? "#FEE2E2" : "white",
              borderRadius: 12,
              paddingVertical: 16,
              paddingHorizontal: 16,
              marginBottom: index < menuOptions.length - 1 ? 12 : 0,
              borderWidth: 1,
              borderColor: option.isDangerous ? "#FECACA" : "#E5E7EB",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View className="flex-row items-center flex-1">
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  backgroundColor: option.isDangerous ? "#FED7AA" : colors.primaryLight,
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 12,
                }}
              >
                <Icon
                  icon={option.icon}
                  size={20}
                  color={option.color || colors.primary}
                />
              </View>
              <View className="flex-1">
                <Text
                  className="font-semibold"
                  style={{
                    color: option.color || colors.primaryDark,
                    fontSize: 15,
                  }}
                >
                  {option.title}
                </Text>
                {option.description && (
                  <Text className="text-xs text-textLight mt-1">
                    {option.description}
                  </Text>
                )}
              </View>
            </View>
            {!option.isDangerous && (
              <Icon icon="chevron-right" size={20} color={colors.textLight} />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Footer */}
      <View className="items-center mt-12 mb-4">
        <Text className="text-xs text-textLight">BetterResume v1.0.0</Text>
        <Text className="text-xs text-textLight mt-2">
          © 2024 BetterResume. Tüm hakları saklıdır.
        </Text>
      </View>
    </ScrollView>
  );
}
