import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import { router } from "expo-router";

interface DebugRoute {
  label: string;
  path: string;
  icon: string;
  description: string;
}

const DEBUG_ROUTES: DebugRoute[] = [
  // Auth Routes
  {
    label: "Welcome",
    path: "/auth/welcome",
    icon: "home",
    description: "Hoşgeldiniz sayfası",
  },
  {
    label: "Login",
    path: "/auth/login",
    icon: "login",
    description: "Giriş sayfası",
  },
  {
    label: "Register",
    path: "/auth/register",
    icon: "user-plus",
    description: "Kayıt sayfası",
  },

  // App Routes
  {
    label: "Dashboard",
    path: "/(tabs)",
    icon: "home",
    description: "Ana sayfa/Dashboard",
  },
  {
    label: "Jobs List",
    path: "/(tabs)/jobs",
    icon: "briefcase",
    description: "İş listesi",
  },
  {
    label: "CV Management",
    path: "/(tabs)/cv",
    icon: "document",
    description: "CV yönetimi",
  },
  {
    label: "Applications",
    path: "/(tabs)/applications",
    icon: "checkbox-marked",
    description: "Başvurular",
  },
  {
    label: "Profile",
    path: "/(tabs)/profile",
    icon: "person",
    description: "Profil",
  },
];

export default function DebugScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="bg-red-600 px-6 py-4 flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-white text-2xl font-bold">🔧 Debug Mode</Text>
          <Text className="text-red-100 text-sm mt-1">
            Uygulamadaki tüm sayfalara hızlı erişim
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.back()}
          className="bg-white/20 rounded-full p-3"
        >
          <Text className="text-white text-xl font-bold">✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Auth Routes Section */}
        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-800 mb-3">
            🔐 Kimlik Doğrulama
          </Text>
          <View className="gap-2">
            {DEBUG_ROUTES.slice(0, 3).map((route) => (
              <RouteButton key={route.path} route={route} />
            ))}
          </View>
        </View>

        {/* App Routes Section */}
        <View>
          <Text className="text-lg font-bold text-gray-800 mb-3">
            📱 Uygulama Sayfaları
          </Text>
          <View className="gap-2">
            {DEBUG_ROUTES.slice(3).map((route) => (
              <RouteButton key={route.path} route={route} />
            ))}
          </View>
        </View>

        {/* Info Box */}
        <View className="bg-blue-50 rounded-lg p-4 mt-6 border border-blue-200">
          <Text className="text-blue-900 font-semibold mb-2">💡 İpucu</Text>
          <Text className="text-blue-800 text-sm">
            Welcome sayfasında "BetterResume" logosuna 5 kez tıkla bu debug
            sayfasına hızlı erişim için!
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function RouteButton({ route }: { route: DebugRoute }) {
  const getIcon = (icon: string) => {
    const iconMap: Record<string, string> = {
      home: "🏠",
      login: "🔓",
      "user-plus": "➕",
      briefcase: "💼",
      document: "📄",
      "checkbox-marked": "✓",
      person: "👤",
    };
    return iconMap[icon] || "📋";
  };

  return (
    <TouchableOpacity
      onPress={() => router.push(route.path as any)}
      activeOpacity={0.7}
      className="bg-white border border-gray-200 rounded-lg p-4 flex-row items-center"
    >
      <View className="bg-purple-100 rounded-full p-3 mr-4">
        <Text className="text-2xl">{getIcon(route.icon)}</Text>
      </View>
      <View className="flex-1">
        <Text className="text-gray-900 font-semibold text-base">
          {route.label}
        </Text>
        <Text className="text-gray-500 text-sm">{route.description}</Text>
      </View>
      <Text className="text-gray-400 text-lg">›</Text>
    </TouchableOpacity>
  );
}
