import React, { useState } from "react";
import { View, ScrollView, Pressable, Text } from "react-native";
import { useRouter } from "expo-router";
import { colors } from "@/style/colors";
import BackButton from "@/components/BackButton";
import { TABBAR_PADDING } from "@/components/CustomTabBar";

interface DebugRoute {
  label: string;
  href: string;
  category: "Auth" | "Tabs" | "App" | "Components" | "Debug";
}

const DEBUG_ROUTES: DebugRoute[] = [
  // Auth Routes
  { label: "Welcome", href: "/auth/welcome", category: "Auth" },
  { label: "Login", href: "/auth/login", category: "Auth" },
  { label: "Register", href: "/auth/register", category: "Auth" },
  { label: "Verify Email", href: "/auth/verify-email", category: "Auth" },
  { label: "Verify Phone", href: "/auth/verify-phone", category: "Auth" },
  { label: "Create Password", href: "/auth/create-password", category: "Auth" },
  { label: "Forgot Password", href: "/auth/forgot-password", category: "Auth" },
  { label: "Onboarding Form", href: "/auth/onboarding-form", category: "Auth" },
  {
    label: "Assessment Results",
    href: "/auth/assessment-results",
    category: "Auth",
  },
  {
    label: "Dummy Assessment",
    href: "/auth/dummy-assessment-results",
    category: "Auth",
  },

  // Tab Routes
  { label: "Home (Tabs)", href: "/(tabs)", category: "Tabs" },
  { label: "Appointments", href: "/(tabs)/appointments", category: "Tabs" },
  { label: "Clinics/Explore", href: "/(tabs)/clinics", category: "Tabs" },
  { label: "Profile", href: "/(tabs)/profile", category: "Tabs" },

  // App Routes
  { label: "Generate AI", href: "/generate-ai", category: "App" },
  { label: "Result", href: "/result", category: "App" },
  { label: "Doctors List", href: "/doctors", category: "App" },
  { label: "Doctor Detail", href: "/doctor-detail", category: "App" },
  { label: "Hospitals List", href: "/hospitals", category: "App" },
  { label: "Hospital Detail", href: "/hospital-detail", category: "App" },
  { label: "Specialties", href: "/specialties", category: "App" },
  { label: "Personal Info", href: "/personal-info", category: "App" },
  { label: "Notifications", href: "/notifications", category: "App" },

  // Debug/Components
  {
    label: "Component Showcase",
    href: "/debug/components",
    category: "Components",
  },
  { label: "Colors Palette", href: "/debug/colors", category: "Debug" },
  { label: "Typography", href: "/debug/typography", category: "Debug" },
];

export const DebugNavigator = () => {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<
    "Auth" | "Tabs" | "App" | "Components" | "Debug" | "All"
  >("All");

  const categories = [
    "All",
    "Auth",
    "Tabs",
    "App",
    "Components",
    "Debug",
  ] as const;

  const filteredRoutes =
    selectedCategory === "All"
      ? DEBUG_ROUTES
      : DEBUG_ROUTES.filter((r) => r.category === selectedCategory);

  const groupedByCategory = filteredRoutes.reduce(
    (acc, route) => {
      if (!acc[route.category]) acc[route.category] = [];
      acc[route.category].push(route);
      return acc;
    },
    {} as Record<string, DebugRoute[]>
  );

  return (
    <View className="flex-1 bg-primary" style={{ paddingTop: TABBAR_PADDING }}>
      <View className="px-4 flex-row items-center justify-center bg-primary">
        <BackButton />
        {/* Header */}
        <View className="bg-primary px-4">
          <Text className="text-white text-xl font-bold">
            🔧 Debug Navigator
          </Text>
          <Text className="text-white text-sm opacity-80">
            Template Testing & Component Showcase
          </Text>
        </View>
      </View>

      <View className="px-4 pt-4">
        {/* Category Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="bg-white border-b border-gray200 px-4 py-3"
        >
          {categories.map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat as any)}
              className={`mr-2 px-4 py-2 rounded-full ${
                selectedCategory === cat ? "bg-primary" : "bg-gray100"
              }`}
            >
              <Text
                className={`text-sm font-semibold ${
                  selectedCategory === cat ? "text-white" : "text-gray700"
                }`}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Routes List */}
      <ScrollView className="flex-1 px-4 py-4">
        {Object.entries(groupedByCategory).map(([category, routes]) => (
          <View key={category} className="mb-6">
            <Text className="text-gray600 text-xs font-bold mb-2 uppercase">
              {category}
            </Text>
            {routes.map((route) => (
              <Pressable
                key={route.href}
                onPress={() => router.push(route.href as any)}
                className="bg-white border border-gray200 rounded-lg mb-2 p-4 flex-row items-center justify-between active:bg-gray50"
              >
                <View className="flex-1">
                  <Text className="text-gray900 font-semibold text-base">
                    {route.label}
                  </Text>
                  <Text className="text-gray500 text-xs mt-1">
                    {route.href}
                  </Text>
                </View>
                <Text className="text-primary text-lg">→</Text>
              </Pressable>
            ))}
          </View>
        ))}

        {/* Empty State */}
        {Object.keys(groupedByCategory).length === 0 && (
          <View className="items-center justify-center py-8">
            <Text className="text-gray500 text-center">
              No routes found for category: {selectedCategory}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Footer */}
      <View className="bg-gray50 border-t border-gray200 px-4 py-3">
        <Text className="text-gray500 text-xs text-center">
          Total Routes: {DEBUG_ROUTES.length}
        </Text>
      </View>
    </View>
  );
};
