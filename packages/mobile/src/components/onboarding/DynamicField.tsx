import React, { useState } from "react";
import { View, Text, TouchableOpacity, Platform } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import { Controller, Control, FieldValues } from "react-hook-form";
import { OnboardingField, SelectOption } from "@/store/onboarding.state";
import { LabeledInput } from "@/components/LabeledInput";
import { Icon } from "@/components/Icon";
import { Slider } from "@/components/Slider";
import { colors } from "@/style/colors";
import { useDatePicker } from "@/hooks/useDatePicker";
import { lightHaptic } from "@/utils/haptics";
import { PhotoUploader } from "./PhotoUploader";

interface DynamicFieldProps {
  field: OnboardingField;
  control: Control<FieldValues>;
  error?: string;
  disabled?: boolean;
}

export const DynamicField: React.FC<DynamicFieldProps> = ({
  field,
  control,
  error,
  disabled = false,
}) => {
  const { openDatePicker } = useDatePicker();
  const [showAndroidPicker, setShowAndroidPicker] = useState(false);
  const [androidPickerState, setAndroidPickerState] = useState<{
    value: Date;
    onChange: ((value: string) => void) | null;
    onBlur: (() => void) | null;
  }>({
    value: new Date(),
    onChange: null,
    onBlur: null,
  });

  const renderDatePicker = (value: any, onChange: (value: any) => void, onBlur: () => void) => {
    const dateValue = value ? new Date(value) : null;
    const isValidDate = dateValue && dateValue instanceof Date && !isNaN(dateValue.getTime());

    const handleDatePress = () => {
      if (Platform.OS === "android") {
        // Android: Show native picker directly
        setAndroidPickerState({
          value: isValidDate ? dateValue : new Date(),
          onChange: onChange,
          onBlur: onBlur,
        });
        setShowAndroidPicker(true);
      } else {
        // iOS: Use modal
        openDatePicker({
          initialDate: isValidDate ? dateValue : new Date(),
          minimumDate: new Date(1900, 0, 1),
          maximumDate: new Date(),
          title: field.label || "Tarih Seçiniz",
          onConfirm: (selectedDate) => {
            if (selectedDate && selectedDate instanceof Date) {
              onChange(selectedDate.toISOString());
              onBlur();
            }
          },
        });
      }
    };

    const handleAndroidDateChange = (event: any, date?: Date) => {
      setShowAndroidPicker(false);
      if (date && date instanceof Date) {
        const isoString = date.toISOString();
        if (androidPickerState.onChange) {
          androidPickerState.onChange(isoString);
        }
        if (androidPickerState.onBlur) {
          androidPickerState.onBlur();
        }
      }
    };

    // Format date for display
    const getFormattedDate = () => {
      if (!isValidDate) return null;

      const day = dateValue.toLocaleDateString("tr-TR", { day: "2-digit" });
      const month = dateValue.toLocaleDateString("tr-TR", { month: "short" });
      const year = dateValue.getFullYear();
      const weekday = dateValue.toLocaleDateString("tr-TR", { weekday: "short" });

      return { day, month, year, weekday };
    };

    const formattedDate = getFormattedDate();

    return (
      <View>
        <TouchableOpacity
          onPress={() => {
            lightHaptic();
            handleDatePress();
          }}
          disabled={disabled}
          activeOpacity={0.7}
          className={`
            rounded-3xl overflow-hidden
            ${disabled ? "opacity-50" : ""}
          `}
          style={{
            shadowColor: isValidDate ? colors.primary : "#000",
            shadowOffset: {
              width: 0,
              height: isValidDate ? 4 : 2,
            },
            shadowOpacity: isValidDate ? 0.15 : 0.08,
            shadowRadius: isValidDate ? 8 : 4,
            elevation: isValidDate ? 4 : 2,
          }}
        >
          {/* Background gradient effect */}
          <View className={`
            ${isValidDate ? "bg-primaryLight" : "bg-white"}
            p-5
          `}>
            <View className="flex-row items-center">
              {/* Calendar Icon or Date Display */}
              {!isValidDate ? (
                <View className="w-16 h-16 rounded-2xl bg-primary/10 items-center justify-center mr-4">
                  <Icon icon="calendar" size={28} color={colors.primary} />
                </View>
              ) : (
                <View className="mr-4">
                  <View
                    className="w-16 rounded-2xl overflow-hidden"
                    style={{
                      shadowColor: colors.primary,
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.15,
                      shadowRadius: 4,
                      elevation: 3,
                    }}
                  >
                    {/* Calendar header */}
                    <View className="bg-primary py-1.5">
                      <Text className="text-white text-xs font-bold text-center uppercase">
                        {formattedDate?.month}
                      </Text>
                    </View>
                    {/* Calendar day */}
                    <View className="bg-white py-2">
                      <Text className="text-primary text-2xl font-bold text-center">
                        {formattedDate?.day}
                      </Text>
                      <Text className="text-gray500 text-xs text-center uppercase">
                        {formattedDate?.weekday}
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Text Content */}
              <View className="flex-1">
                <Text className="text-textSecondary text-xs font-medium mb-1">
                  {field.label}
                </Text>
                <Text className={`
                  text-base font-bold
                  ${isValidDate ? "text-primary" : "text-gray400"}
                `}>
                  {isValidDate
                    ? dateValue.toLocaleDateString("tr-TR", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })
                    : field.placeholder || "Tarih seçiniz"}
                </Text>
              </View>

              {/* Arrow Icon */}
              <View className={`
                w-10 h-10 rounded-full items-center justify-center
                ${isValidDate ? "bg-primary" : "bg-gray100"}
              `}>
                <Icon
                  icon="chevron-right"
                  size={20}
                  color={isValidDate ? "white" : colors.gray400}
                />
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {/* Android Native Date Picker */}
        {Platform.OS === "android" && showAndroidPicker && (
          <DateTimePicker
            value={androidPickerState.value}
            mode="date"
            display="default"
            onChange={handleAndroidDateChange}
            minimumDate={new Date(1900, 0, 1)}
            maximumDate={new Date()}
          />
        )}
      </View>
    );
  };

  const renderSelectField = (value: any, onChange: (value: any) => void, onBlur: () => void) => {
    // Check if we should use compact mode (no icons and short labels)
    const hasIcons = field.options?.some(opt => opt.icon);
    const useCompactMode = !hasIcons && field.options && field.options.length <= 6;

    if (useCompactMode) {
      // Compact chip/pill style for simple options
      return (
        <View className="flex-row flex-wrap gap-3">
          {field.options?.map((option: SelectOption, index: number) => {
            const isSelected = value === option.value;

            return (
              <Animated.View
                key={option.value}
                entering={FadeIn.delay(index * 50).duration(300)}
              >
                <TouchableOpacity
                  onPress={() => {
                    lightHaptic();
                    onChange(option.value);
                    onBlur();
                  }}
                  disabled={disabled}
                  activeOpacity={0.7}
                  className={`
                    flex-row items-center px-4 py-2 rounded-full
                    ${isSelected ? "bg-primary" : "bg-gray100"}
                    ${disabled ? "opacity-50" : ""}
                  `}
                  style={{
                    shadowColor: isSelected ? colors.primary : "#000",
                    shadowOffset: {
                      width: 0,
                      height: isSelected ? 4 : 1,
                    },
                    shadowOpacity: isSelected ? 0.3 : 0.08,
                    shadowRadius: isSelected ? 8 : 2,
                    elevation: isSelected ? 4 : 1,
                  }}
                >
                  {isSelected && (
                    <Animated.View entering={FadeIn} exiting={FadeOut} className="mr-2">
                      <Icon icon="check" size={16} color="white" />
                    </Animated.View>
                  )}
                  <Text className={`
                    text-base font-semibold
                    ${isSelected ? "text-white" : "text-textPrimary"}
                  `}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </View>
      );
    }

    // Full card style for options with icons or many options
    return (
      <View className="gap-4">
        {field.options?.map((option: SelectOption, index: number) => {
          const isSelected = value === option.value;

          return (
            <Animated.View
              key={option.value}
              entering={FadeIn.delay(index * 50).duration(300)}
              layout={LinearTransition}
            >
              <TouchableOpacity
                onPress={() => {
                  lightHaptic();
                  onChange(option.value);
                  onBlur();
                }}
                disabled={disabled}
                activeOpacity={0.7}
                className={`
                  flex-row items-center p-5 rounded-2xl
                  ${isSelected ? "bg-primary" : "bg-white"}
                  ${disabled ? "opacity-50" : ""}
                `}
                style={{
                  shadowColor: "#000",
                  shadowOffset: {
                    width: 0,
                    height: isSelected ? 4 : 2,
                  },
                  shadowOpacity: isSelected ? 0.15 : 0.08,
                  shadowRadius: isSelected ? 8 : 4,
                  elevation: isSelected ? 5 : 2,
                }}
              >
                {option.icon && (
                  <View
                    className={`
                      w-12 h-12 rounded-full items-center justify-center mr-4
                      ${isSelected ? "bg-white/20" : "bg-primary/50"}
                    `}
                  >
                    <Icon
                      icon={option.icon}
                      size={24}
                      color={isSelected ? "white" : colors.white}
                    />
                  </View>
                )}
                <Text className={`
                  text-lg font-semibold flex-1
                  ${isSelected ? "text-white" : "text-textPrimary"}
                `}>
                  {option.label}
                </Text>
                {isSelected && (
                  <View className="bg-white rounded-full w-8 h-8 items-center justify-center">
                    <Icon icon="check" size={18} color={colors.primary} />
                  </View>
                )}
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </View>
    );
  };

  const renderMultiSelectField = (value: any, onChange: (value: any) => void, onBlur: () => void) => {
    const selectedValues = Array.isArray(value) ? value : [];

    const toggleOption = (optionValue: string) => {
      lightHaptic();
      const newSelectedValues = selectedValues.includes(optionValue)
        ? selectedValues.filter((v) => v !== optionValue)
        : [...selectedValues, optionValue];
      onChange(newSelectedValues);
      onBlur();
    };

    return (
      <View className="flex-row flex-wrap gap-3">
        {field.options?.map((option: SelectOption, index: number) => {
          const isSelected = selectedValues.includes(option.value);

          return (
            <Animated.View
              key={option.value}
              entering={FadeIn.delay(index * 80).duration(400)}
              layout={LinearTransition}
            >
              <TouchableOpacity
                onPress={() => toggleOption(option.value)}
                disabled={disabled}
                activeOpacity={0.7}
                className={`
                  flex-row items-center px-5 py-3 rounded-full
                  ${isSelected ? "bg-primary" : "bg-gray100"}
                  ${disabled ? "opacity-50" : ""}
                `}
                style={{
                  shadowColor: isSelected ? colors.primary : "#000",
                  shadowOffset: {
                    width: 0,
                    height: isSelected ? 4 : 1,
                  },
                  shadowOpacity: isSelected ? 0.3 : 0.08,
                  shadowRadius: isSelected ? 8 : 2,
                  elevation: isSelected ? 4 : 1,
                }}
              >
                {isSelected && (
                  <View className="mr-2">
                    <Icon icon="check" size={16} color="white" />
                  </View>
                )}
                <Text className={`
                  text-base font-semibold
                  ${isSelected ? "text-white" : "text-textPrimary"}
                `}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </View>
    );
  };

  const renderTextInput = (
    value: any,
    onChange: (value: any) => void,
    onBlur: () => void,
    hasError: boolean
  ) => {
    // Check if we should use a slider for number input
    if (field.type === "number" && field.validation?.min !== undefined && field.validation?.max !== undefined) {
      const min = field.validation.min;
      const max = field.validation.max;
      const range = max - min;

      // Use slider for small ranges (like 1-10, 1-20, etc.)
      if (range <= 20) {
        const currentValue = typeof value === "number" ? value : min;

        return (
          <View>
            <View
              className="bg-white rounded-2xl p-6"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.08,
                shadowRadius: 4,
                elevation: 2,
              }}
            >
              {/* Value Display */}
              <View className="mb-4">
                <Text className="text-textPrimary text-lg font-bold mb-3">
                  {field.label}
                  {field.required && <Text className="text-error"> *</Text>}
                </Text>
                <View className="flex-row items-center justify-between">
                  <Text className="text-textSecondary text-base font-medium">
                    Seçilen Değer:
                  </Text>
                  <View className="bg-primary rounded-full px-5 py-2">
                    <Text className="text-white text-xl font-bold">
                      {currentValue}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Slider */}
              <Slider
                value={currentValue}
                onValueChange={(val) => {
                  onChange(val);
                }}
                onSlidingComplete={() => {
                  onBlur();
                }}
                minimumValue={min}
                maximumValue={max}
                step={1}
                disabled={disabled}
              />

              {/* Min/Max Labels */}
              <View className="flex-row items-center justify-between mt-2">
                <Text className="text-textSecondary text-sm">{min}</Text>
                <Text className="text-textSecondary text-sm">{max}</Text>
              </View>
            </View>
          </View>
        );
      }
    }

    // Default text input
    let keyboardType: any = "default";
    let autoCapitalize: any = "words";

    switch (field.type) {
      case "email":
        keyboardType = "email-address";
        autoCapitalize = "none";
        break;
      case "phone":
        keyboardType = "phone-pad";
        break;
      case "number":
        keyboardType = "numeric";
        break;
    }

    return (
      <LabeledInput
        label={`${field.label} ${field.required ? "*" : ""}`}
        hasError={hasError}
        inputProps={{
          placeholder: field.placeholder,
          value: value?.toString() || "",
          onChangeText: onChange,
          onBlur: onBlur,
          keyboardType: keyboardType,
          autoCapitalize: autoCapitalize,
          editable: !disabled,
        }}
      />
    );
  };

  return (
    <Controller
      control={control}
      name={field.name}
      render={({ field: { value, onChange, onBlur }, fieldState: { isTouched } }) => {
        // Only show error if field has been touched
        const shouldShowError = error && isTouched;

        const renderField = () => {
          switch (field.type) {
            case "date":
              return renderDatePicker(value, onChange, onBlur);
            case "select":
              return renderSelectField(value, onChange, onBlur);
            case "multiselect":
              return renderMultiSelectField(value, onChange, onBlur);
            case "image-picker":
              return (
                <PhotoUploader
                  value={value}
                  onChange={onChange}
                  maxPhotos={field.validation?.max || 5}
                  disabled={disabled}
                />
              );
            case "text":
            case "email":
            case "phone":
            case "number":
            default:
              return renderTextInput(value, onChange, onBlur, !!shouldShowError);
          }
        };

        // Check if we should show label (for slider-based number inputs, label is shown inside)
        const shouldShowLabel = () => {
          if (field.type === "image-picker" || field.type === "date") return false;
          if (field.type === "text" || field.type === "email" || field.type === "phone") return false;

          // For number inputs, check if it will render as slider
          if (field.type === "number" && field.validation?.min !== undefined && field.validation?.max !== undefined) {
            const range = field.validation.max - field.validation.min;
            if (range <= 20) return false; // Slider has its own label
            return false;
          }
          return true;
        };

        return (
          <View className="mb-6">
            {/* Label for non-text fields */}
            {shouldShowLabel() && (
              <Text className="text-black text-sm font-medium mb-3">
                {field.label}
                {field.required && <Text className="text-red-500"> *</Text>}
              </Text>
            )}

            {renderField()}

            {/* Error Message - only show if touched */}
            {shouldShowError && (
              <Animated.View entering={FadeIn} exiting={FadeOut}>
                <Text className="text-red-500 text-sm mt-2">{error}</Text>
              </Animated.View>
            )}
          </View>
        );
      }}
    />
  );
};