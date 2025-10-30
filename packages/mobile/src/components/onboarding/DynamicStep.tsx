import React, { useEffect, useMemo, useImperativeHandle, forwardRef } from "react";
import { View, Text, ScrollView } from "react-native";
import Animated, { FadeInDown, FadeOutUp, FadeInUp } from "react-native-reanimated";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  OnboardingStep,
  onboardingState$,
  updateFormData,
  createStepSchema,
} from "@/store/onboarding.state";
import { DynamicField } from "./DynamicField";

interface DynamicStepProps {
  step: OnboardingStep;
  onValidationChange: (isValid: boolean) => void;
}

export interface DynamicStepRef {
  validateForm: () => Promise<boolean>;
}

export const DynamicStep = forwardRef<DynamicStepRef, DynamicStepProps>(
  ({ step, onValidationChange }, ref) => {
    const schema = useMemo(() => createStepSchema(step), [step]);

    const defaultValues = useMemo(() => {
      const values: Record<string, any> = {};
      step.fields.forEach((field) => {
        const storedValue = onboardingState$.formData[field.name].peek();
        values[field.name] = storedValue || (field.type === "multiselect" ? [] : "");
      });
      return values;
    }, [step]);

    const {
      control,
      formState: { errors, isValid },
      trigger,
      watch,
    } = useForm({
      resolver: zodResolver(schema),
      mode: "onChange", // Validate on change to update isValid state
      defaultValues,
    });

    // Expose validateForm method to parent
    useImperativeHandle(ref, () => ({
      validateForm: async () => {
        const result = await trigger();
        return result;
      },
    }));

    // Watch form values and update Legend State
    useEffect(() => {
      const subscription = watch((data) => {
        Object.keys(data).forEach((key) => {
          if (data[key] !== undefined) {
            updateFormData(key, data[key]);
          }
        });
      });
      return () => subscription.unsubscribe();
    }, [watch]);

    // Notify parent about validation status
    useEffect(() => {
      onValidationChange(isValid);
    }, [isValid, onValidationChange]);

  return (
    <Animated.View
      entering={FadeInUp.duration(400)}
      exiting={FadeOutUp.duration(300)}
      className="flex-1"
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {/* Step Title and Description */}
        <Animated.View
          entering={FadeInDown.delay(100).duration(500)}
          className="mb-8"
        >
          <Text className="text-black text-2xl font-bold mb-2">
            {step.title}
          </Text>
          {step.description && (
            <Text className="text-gray-600 text-base leading-6">
              {step.description}
            </Text>
          )}
        </Animated.View>

        {/* Dynamic Fields */}
        <View className="flex-1">
          {step.fields.map((field, index) => (
            <Animated.View
              key={field.name}
              entering={FadeInDown.delay(200 + index * 100).duration(500)}
            >
              <DynamicField
                field={field}
                control={control}
                error={errors[field.name]?.message as string | undefined}
                disabled={onboardingState$.isLoading.get()}
              />
            </Animated.View>
          ))}
        </View>
      </ScrollView>
    </Animated.View>
  );
});

DynamicStep.displayName = "DynamicStep";