import { Text, View, TouchableOpacity, ScrollView } from "react-native";
import React, { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { colors } from "@/style/colors";
import * as Haptics from "expo-haptics";
import { Checkbox } from "@/components/Checkbox";

export const Welcome = () => {
  const { top, bottom } = useSafeAreaInsets();
  const [consents, setConsents] = useState({
    dataProcessing: false,
    informational: false,
    shareData: false,
  });
  const [debugTaps, setDebugTaps] = useState(0);

  const toggleConsent = (key: keyof typeof consents) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setConsents((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const canProceed = consents.dataProcessing && consents.informational;

  const handleTitlePress = () => {
    setDebugTaps((prev) => {
      const newCount = prev + 1;
      if (newCount >= 5) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.push("/debug");
        setDebugTaps(0);
        return 0;
      }
      return newCount;
    });
  };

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
        <TouchableOpacity onPress={handleTitlePress} activeOpacity={0.8} className="items-center mb-8">
          <Text className="text-white text-3xl font-bold text-center">
            BetterResume
          </Text>
        </TouchableOpacity>

        {/* Description */}
        <Text className="text-white/90 text-base font-bold text-center leading-6 mb-8 px-4">
          Manage your job applications and optimize your resume with ease. Track applications,
          compare jobs, and build the perfect CV to land your dream job.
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

        {/* Continue Button */}
        <TouchableOpacity
          onPress={() => {
            if (canProceed) {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push("/auth/login");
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
            Continue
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
      </ScrollView>
    </LinearGradient>
  );
};
