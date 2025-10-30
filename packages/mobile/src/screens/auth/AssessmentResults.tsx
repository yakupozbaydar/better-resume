import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { Icon } from "@/components/Icon";
import { Button } from "@/components/Button";
import { colors } from "@/style/colors";
import { TOP_PADDING } from "@/style/constants";
import type { AIAssessment } from "@/services/types";

export const AssessmentResults = () => {
  const { top, bottom } = useSafeAreaInsets();
  const params = useLocalSearchParams<{ assessment: string }>();

  // Parse assessment data from params
  const assessment: AIAssessment | null = React.useMemo(() => {
    try {
      if (params.assessment) {
        return JSON.parse(params.assessment as string);
      }
      return null;
    } catch (error) {
      console.error("[AssessmentResults] Failed to parse assessment:", error);
      return null;
    }
  }, [params.assessment]);

  const handleBookAppointment = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Navigate to clinics/doctors list
    router.push("/(tabs)/clinics");
  };

  const handleViewHistory = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Navigate to assessment history (future feature)
    router.push("/(tabs)/profile");
  };

  const handleGoHome = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.replace("/(tabs)");
  };

  if (!assessment) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-textSecondary mt-4">Değerlendirme yükleniyor...</Text>
      </View>
    );
  }

  // Calculate confidence color
  const confidenceColor =
    assessment.confidence >= 0.8
      ? colors.success
      : assessment.confidence >= 0.6
      ? colors.warning
      : colors.error;

  const confidenceText =
    assessment.confidence >= 0.8
      ? "Yüksek"
      : assessment.confidence >= 0.6
      ? "Orta"
      : "Düşük";

  return (
    <View className="flex-1 bg-background">
      {/* Header with gradient */}
      <LinearGradient
        colors={["#5B23CB", "#7C3AED"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingTop: top + TOP_PADDING, paddingBottom: 24 }}
      >
        <View className="px-6">
          <View className="flex-row items-center justify-between mb-4">
            <TouchableOpacity
              onPress={() => router.back()}
              className="w-10 h-10 rounded-full bg-white/20 items-center justify-center"
            >
              <Icon icon="chevron-left" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-white text-xl font-bold">Değerlendirme Sonucu</Text>
            <View className="w-10" />
          </View>

          {/* Confidence Badge */}
          <View className="bg-white/10 rounded-2xl p-4 backdrop-blur-xl">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-white/80 text-sm mb-1">Güven Skoru</Text>
                <Text className="text-white text-2xl font-bold">
                  {Math.round(assessment.confidence * 100)}%
                </Text>
              </View>
              <View
                className="px-4 py-2 rounded-full"
                style={{ backgroundColor: confidenceColor }}
              >
                <Text className="text-white font-semibold">{confidenceText}</Text>
              </View>
            </View>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 24,
          paddingBottom: bottom + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Assessment Summary */}
        <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
          <View className="flex-row items-center mb-3">
            <View className="w-10 h-10 rounded-full bg-primaryLight items-center justify-center mr-3">
              <Icon icon="file-text" size={20} color={colors.primary} />
            </View>
            <Text className="text-textPrimary text-lg font-bold flex-1">
              Değerlendirme
            </Text>
          </View>
          <Text className="text-textSecondary text-base leading-6">
            {assessment.assessment}
          </Text>
        </View>

        {/* Symptoms */}
        {assessment.symptoms && assessment.symptoms.length > 0 && (
          <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
            <View className="flex-row items-center mb-3">
              <View className="w-10 h-10 rounded-full bg-primaryLight items-center justify-center mr-3">
                <Icon icon="alert-circle" size={20} color={colors.primary} />
              </View>
              <Text className="text-textPrimary text-lg font-bold flex-1">
                Belirtiler
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {assessment.symptoms.map((symptom, index) => (
                <View
                  key={index}
                  className="bg-gray100 rounded-full px-3 py-2"
                >
                  <Text className="text-textSecondary text-sm">{symptom}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Recommendations */}
        {assessment.recommendations && assessment.recommendations.length > 0 && (
          <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
            <View className="flex-row items-center mb-3">
              <View className="w-10 h-10 rounded-full bg-success/10 items-center justify-center mr-3">
                <Icon icon="check-circle" size={20} color={colors.success} />
              </View>
              <Text className="text-textPrimary text-lg font-bold flex-1">
                Öneriler
              </Text>
            </View>
            {assessment.recommendations.map((recommendation, index) => (
              <View key={index} className="flex-row items-start mb-3 last:mb-0">
                <View
                  className="w-6 h-6 rounded-full items-center justify-center mr-3 mt-0.5"
                  style={{ backgroundColor: colors.success }}
                >
                  <Text className="text-white text-xs font-bold">
                    {index + 1}
                  </Text>
                </View>
                <Text className="text-textSecondary text-base leading-6 flex-1">
                  {recommendation}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Images */}
        {assessment.images && assessment.images.length > 0 && (
          <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
            <View className="flex-row items-center mb-3">
              <View className="w-10 h-10 rounded-full bg-primaryLight items-center justify-center mr-3">
                <Icon icon="image" size={20} color={colors.primary} />
              </View>
              <Text className="text-textPrimary text-lg font-bold flex-1">
                Yüklenen Fotoğraflar
              </Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-3">
                {assessment.images.map((imageUrl, index) => (
                  <View
                    key={index}
                    className="w-32 h-32 rounded-xl overflow-hidden bg-gray100"
                  >
                    <Image
                      source={{ uri: imageUrl }}
                      className="w-full h-full"
                      resizeMode="cover"
                    />
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Important Note */}
        <View className="bg-warning/10 border border-warning rounded-2xl p-4 mb-4">
          <View className="flex-row items-start">
            <Icon
              icon="alert-triangle"
              size={20}
              color={colors.warning}
              style={{ marginRight: 12, marginTop: 2 }}
            />
            <View className="flex-1">
              <Text className="text-warning font-semibold mb-1">
                Önemli Not
              </Text>
              <Text className="text-textSecondary text-sm leading-5">
                Bu değerlendirme yalnızca bilgilendirme amaçlıdır ve tıbbi teşhis
                yerine geçmez. Kesin tanı ve tedavi planı için bir diş hekimi ile
                görüşmeniz önerilir.
              </Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="gap-3 mb-4">
          <Button
            title="Randevu Oluştur"
            variant="primary"
            onPress={handleBookAppointment}
          />
          <Button
            title="Geçmiş Değerlendirmeler"
            variant="secondary"
            onPress={handleViewHistory}
          />
          <TouchableOpacity
            onPress={handleGoHome}
            className="py-4 items-center"
            activeOpacity={0.7}
          >
            <Text className="text-primary font-semibold">Ana Sayfaya Dön</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};
