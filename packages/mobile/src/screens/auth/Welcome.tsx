import { Text, View, TouchableOpacity, ScrollView, Pressable } from "react-native";
import React, { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { colors } from "@/style/colors";
import * as Haptics from "expo-haptics";
import { Checkbox } from "@/components/Checkbox";
import { DebugNavigator } from "@/components/debug/DebugNavigator";

export const Welcome = () => {
  const { top, bottom } = useSafeAreaInsets();
  const [consents, setConsents] = useState({
    dataProcessing: false,
    informational: false,
    shareData: false,
  });
  const [showDebug, setShowDebug] = useState(false);

  const toggleConsent = (key: keyof typeof consents) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setConsents((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const canProceed = consents.dataProcessing && consents.informational;

  if (showDebug) {
    return (
      <View className="flex-1">
        <DebugNavigator />
        <Pressable
          onPress={() => setShowDebug(false)}
          className="absolute bottom-4 right-4 bg-red-500 rounded-full p-4 z-50 shadow-lg"
        >
          <Text className="text-white text-lg font-bold">✕</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={["#5B23CB", "#100835"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      className="flex-1"
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: top + 40,
          paddingBottom: bottom + 20,
          paddingHorizontal: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo and Title */}
        <View className="items-center mb-8">
          <Text className="text-white text-3xl font-bold text-center">
            Hexa AI
          </Text>
        </View>

        {/* Description */}
        <Text className="text-white/90 text-base font-bold text-center leading-6 mb-8 px-4">
          This AI-powered assessment helps us understand your health concerns and
          generate a preliminary report. Please note that this is not a medical
          diagnosis and does not replace professional examination.
        </Text>

        {/* Consent Checkboxes */}
        <View className="bg-white/10 rounded-3xl p-6 mb-6 backdrop-blur-xl">
          <View className="mb-6">
            <Checkbox
              variant="consent"
              isActive={consents.dataProcessing}
              onPress={() => toggleConsent("dataProcessing")}
              text="I consent to processing my data for AI analysis"
            />
          </View>

          <View className="mb-6">
            <Checkbox
              variant="consent"
              isActive={consents.informational}
              onPress={() => toggleConsent("informational")}
              text="I understand this report is informational and does not replace professional examination"
            />
          </View>

          <Checkbox
            variant="consent"
            isActive={consents.shareData}
            onPress={() => toggleConsent("shareData")}
            text="Share anonymized data to improve the product"
            optionalText="Optional"
          />
        </View>

        {/* Begin Assessment Button */}
        <TouchableOpacity
          onPress={() => {
            if (canProceed) {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push("/auth/onboarding-form");
            }
          }}
          disabled={!canProceed}
          className="rounded-full py-4 mb-6"
          style={{
            backgroundColor: canProceed ? "white" : "rgba(255,255,255,0.3)",
          }}
          activeOpacity={0.8}
        >
          <Text
            className="text-center text-lg font-semibold"
            style={{
              color: canProceed ? colors.primary : "rgba(255,255,255,0.5)",
            }}
          >
            Begin Assessment
          </Text>
        </TouchableOpacity>

        {/* Divider */}
        <View className="flex-row items-center mb-6">
          <View className="flex-1 h-px bg-white/20" />
          <Text className="text-white/60 text-sm mx-4">or continue with</Text>
          <View className="flex-1 h-px bg-white/20" />
        </View>

        {/* Social Login Buttons */}
        <View className="gap-3">
          {/* Google Button */}
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              // TODO: Implement Google login
            }}
            className="bg-white rounded-full py-4 flex-row items-center justify-center"
            activeOpacity={0.8}
          >
            <Text className="text-gray900 text-base font-semibold">
              Continue with Google
            </Text>
          </TouchableOpacity>

          {/* Apple Button */}
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              // TODO: Implement Apple login
            }}
            className="bg-gray900 rounded-full py-4 flex-row items-center justify-center"
            activeOpacity={0.8}
          >
            <Text className="text-white text-base font-semibold">
              Continue with Apple
            </Text>
          </TouchableOpacity>

          {/* Email Button */}
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/auth/login");
            }}
            className="border-2 border-white rounded-full py-4 flex-row items-center justify-center"
            activeOpacity={0.8}
          >
            <Text className="text-white text-base font-semibold">
              Continue with Email
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sign Up Link */}
        <View className="flex-row items-center justify-center mt-6">
          <Text className="text-white/80 text-sm">Don't have an account? </Text>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/auth/register");
            }}
          >
            <Text className="text-white text-sm font-bold">Sign Up</Text>
          </TouchableOpacity>
        </View>

        {/* Debug Button - Template Feature */}
        <Pressable
          onPress={() => setShowDebug(true)}
          className="mt-6 py-3 px-4 rounded-lg bg-white/10 border border-white/20"
        >
          <Text className="text-white text-center text-xs font-semibold">
            🔧 Debug Mode
          </Text>
        </Pressable>
      </ScrollView>
    </LinearGradient>
  );
};
