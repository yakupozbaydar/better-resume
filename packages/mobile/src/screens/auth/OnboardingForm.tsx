import React, { useState, useRef } from "react";
import { TouchableOpacity, View, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { observer } from "@legendapp/state/react";
import Animated from "react-native-reanimated";
import { TOP_PADDING } from "@/style/constants";
import { Icon } from "@/components/Icon";
import { ProgressBar } from "@/components/ProgressBar";
import { Button } from "@/components/Button";
import { colors } from "@/style/colors";
import {
  onboardingState$,
  nextStep,
  previousStep,
  getCurrentStep,
  getProgressPercent,
  isFirstStep,
  isLastStep,
  setLoading,
  resetOnboarding,
  generateDynamicSteps,
  resetToBaseSteps,
  beginAssessment
} from "@/store/onboarding.state";
import { DynamicStep, DynamicStepRef } from "@/components/onboarding/DynamicStep";
import { useSubmitAssessment } from "@/hooks/useAssessment";

export const OnboardingForm = observer(() => {
  const { top, bottom } = useSafeAreaInsets();
  const [currentStepValid, setCurrentStepValid] = useState(false);
  const stepRef = useRef<DynamicStepRef>(null);
  const { mutateAsync: submitAssessment } = useSubmitAssessment();

  // Initialize fresh assessment when component mounts
  React.useEffect(() => {
    console.log("[OnboardingForm] 🎬 Component mounted, beginning fresh assessment");
    beginAssessment();
  }, []);

  const handleNext = async () => {
    const currentStep = getCurrentStep();

    if (!currentStep) {
      return;
    }

    // Trigger validation before proceeding
    const isValid = await stepRef.current?.validateForm();

    if (!isValid) {
      return;
    }

    setLoading(true);

    try {
      // If this is the main-concerns step, generate dynamic steps
      if (currentStep.id === "main-concerns") {
        const concerns = onboardingState$.formData.concerns.peek();
        console.log("[OnboardingForm] Selected concerns:", concerns);
        if (Array.isArray(concerns) && concerns.length > 0) {
          generateDynamicSteps(concerns);
        }
      }

      if (isLastStep()) {
        // Handle completion - submit assessment to API
        console.log("[OnboardingForm] Onboarding completed!", onboardingState$.formData.peek());

        const formData = onboardingState$.formData.peek();

        // Prepare symptoms array from concerns and detailed responses
        const symptoms: string[] = [];

        // Add main concerns
        if (formData.concerns && Array.isArray(formData.concerns)) {
          symptoms.push(...formData.concerns);
        }

        // Add any additional symptoms from form fields
        Object.entries(formData).forEach(([key, value]) => {
          if (Array.isArray(value) && key !== "concerns" && key !== "photos") {
            symptoms.push(...value);
          } else if (typeof value === "string" && value && !["name", "age", "gender", "location", "city"].includes(key)) {
            symptoms.push(`${key}: ${value}`);
          }
        });

        // Get photos (base64 strings)
        const images = formData.photos && Array.isArray(formData.photos) ? formData.photos : [];

        // TEMPORARY: Navigate to dummy results for testing
        // TODO: Replace with actual API call when backend is ready
        try {
          // Simulate API delay
          await new Promise(resolve => setTimeout(resolve, 1500));

          // Reset onboarding state
          resetOnboarding();

          // Navigate to dummy results page
          router.push("/auth/dummy-assessment-results");

          /* UNCOMMENT WHEN BACKEND IS READY:
          // Submit assessment to backend
          const response = await submitAssessment({
            symptoms: symptoms.filter(Boolean),
            images,
          });

          if (response.success && response.data) {
            // Reset onboarding state
            resetOnboarding();

            // Navigate to results page with assessment data
            router.push({
              pathname: "/auth/assessment-results",
              params: {
                assessment: JSON.stringify(response.data),
              },
            });
          } else {
            throw new Error(response.error?.message || "Assessment submission failed");
          }
          */
        } catch (error) {
          console.error("[OnboardingForm] Assessment submission error:", error);
          setLoading(false);
          Alert.alert(
            "Değerlendirme Hatası",
            "Değerlendirme gönderilirken bir hata oluştu. Lütfen tekrar deneyin."
          );
          return;
        }
      } else {
        // Simulate processing delay for better UX
        await new Promise(resolve => setTimeout(resolve, 300));
        nextStep();
        setLoading(false);
      }
    } catch (error) {
      console.error("[OnboardingForm] Onboarding step failed:", error);
      setLoading(false);
      Alert.alert("Hata", "Bir hata oluştu. Lütfen tekrar deneyin.");
    }
  };

  const handleBack = () => {
    if (isFirstStep()) {
      router.back();
    } else {
      const currentStep = getCurrentStep();

      // If going back from photo-upload or any dynamic step to main-concerns,
      // reset to base steps to allow re-selection
      if (currentStep?.id === "photo-upload" || currentStep?.id.includes("-details")) {
        const steps = onboardingState$.steps.peek();
        // Check if we have dynamic steps (more than 3 base steps)
        if (steps.length > 3) {
          console.log("[OnboardingForm] Going back to main-concerns, resetting dynamic steps");
          resetToBaseSteps();
          // After reset, go to main-concerns step (index 1)
          onboardingState$.currentStep.set(1);
          return;
        }
      }

      previousStep();
    }
  };

  const handleValidationChange = (isValid: boolean) => {
    setCurrentStepValid(isValid);
  };

  const currentStep = getCurrentStep();
  const progressPercent = getProgressPercent();
  const isLoading = onboardingState$.isLoading.get();
  const currentStepIndex = onboardingState$.currentStep.get();
  
  if (!currentStep) return null;

  return (
    <View
      className="flex-1 px-4 bg-white"
      style={{
        paddingTop: top + TOP_PADDING,
        paddingBottom: bottom + TOP_PADDING,
      }}
    >
      {/* Header with Progress Bar */}
      <View className="flex-row items-center justify-between w-full mb-6">
        <View accessibilityRole="button" className="w-[10%] items-start">
          <TouchableOpacity
            accessibilityRole="button"
            onPress={handleBack}
            hitSlop={20}
            className="items-center justify-center rounded-full"
            disabled={isLoading}
          >
            <Icon icon="chevron-left" size={24} color="black" />
          </TouchableOpacity>
        </View>
        <View className="flex-1 mx-4">
          <ProgressBar
            progressPercent={progressPercent}
            barColor={colors.primary}
            style={{ height: 6, backgroundColor: colors.gray, borderRadius: 3 }}
          />
        </View>
        <View className="w-[10%] items-end" />
      </View>

      {/* Main Content */}
      <Animated.View
        key={currentStepIndex}
        className="flex-1"
      >
        <DynamicStep
          ref={stepRef}
          step={currentStep}
          onValidationChange={handleValidationChange}
        />
      </Animated.View>

      {/* Continue Button */}
      <View className="mt-auto pt-4">
        <Button
          title={isLastStep() ? "Tamamla" : "Devam Et"}
          variant="primary"
          onPress={handleNext}
          loading={isLoading}
          disabled={!currentStepValid || isLoading}
        />
      </View>
    </View>
  );
});
