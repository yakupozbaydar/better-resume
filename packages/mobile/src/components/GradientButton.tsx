import React, { useEffect } from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  TouchableOpacityProps,
  View,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAnimatedStyle, withTiming } from "react-native-reanimated";
import { useSharedValue } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { colors, addOpacityToHex } from "@/style/colors";
import { Icon } from "@/components/Icon";
interface GradientButtonProps extends TouchableOpacityProps {
  title: string;
  gradientColors?: string[];
  gradientLocations?: number[];
  loading?: boolean;
  disabled?: boolean;
  textColor?: string;
  size?: "small" | "medium" | "large";
  rounded?: boolean;
  fullWidth?: boolean;
}

export const GradientButton: React.FC<GradientButtonProps> = ({
  title,
  gradientColors = [colors.blue, colors.purple],
  gradientLocations = [0.25, 0.75],
  loading = false,
  disabled = false,
  textColor = "white",
  size = "medium",
  rounded = true,
  fullWidth = false,
  style,
  ...rest
}) => {
  // Button sizes
  const sizeStyles = {
    small: "py-3",
    medium: "py-4",
    large: "py-5",
  };

  const opacity = useSharedValue(1);

  useEffect(() => {
    if (disabled) {
      opacity.value = withTiming(0.5, {
        duration: 200,
      });
    } else {
      opacity.value = withTiming(1, { duration: 200 });
    }
  }, [disabled, opacity]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  const disabledColors = disabled
    ? gradientColors.map((color) => addOpacityToHex(color, 0.5))
    : gradientColors;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      activeOpacity={0.8}
      disabled={disabled || loading}
      onPress={(gest) => {
        if (disabled || loading) return;
        rest.onPress?.(gest);
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }}
      className={`${fullWidth ? "w-full" : ""}${disabled ? " opacity-50" : ""}`}
      {...rest}
    >
      <Animated.View style={[animatedStyle]}>
        <LinearGradient
          colors={disabledColors as [string, string, ...string[]]}
          locations={gradientLocations as [number, number, ...number[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          className={`items-center justify-center ${sizeStyles[size]} ${rounded ? "rounded-full" : "rounded-lg"}`}
          style={[animatedStyle, style]}
        >
          {loading ? (
            <ActivityIndicator color={textColor} size="small" />
          ) : (
            <View className="flex-row items-center justify-center">
              <Text
                className={`text-${textColor} text-base font-manropeBold text-center`}
              >
                {title}{" "}
              </Text>
              <Icon
                size={24}
                color={textColor}
                icon={"stars"}
                className="text-center"
              />
            </View>
          )}
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
};
