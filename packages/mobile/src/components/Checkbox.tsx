import React from "react";
import { Text, View, TouchableOpacity } from "react-native";

import { tw } from "@/style/tw";

type Props = {
  isActive: boolean;
  onPress?: () => void;
  text?: string;
  optionalText?: string;
  variant?: "default" | "consent";
};

export const Checkbox = ({ 
  isActive, 
  onPress, 
  text,
  optionalText,
  variant = "default" 
}: Props) => {
  // Default variant (mevcut stil)
  if (variant === "default") {
    const containerClassName = [
      tw`w-5 h-5 rounded-md border-[1px] border-black`,
      isActive && tw`bg-primary border-none`,
    ].join(" ");
    return (
      <TouchableOpacity onPress={onPress} accessibilityRole="button">
        <View className={containerClassName}>
          {isActive && (
            <Text className="text-black text-center font-inter-bold">✓</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  // Consent variant (Welcome ekranı için)
  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-row items-start"
      activeOpacity={0.7}
    >
      <View
        className="w-6 h-6 rounded-full border-2 border-white items-center justify-center mr-3 mt-0.5"
        style={{
          backgroundColor: isActive ? "white" : "transparent",
        }}
      >
        {isActive && (
          <View className="w-3 h-3 rounded-full bg-primary" />
        )}
      </View>
      {text && (
        <Text className="text-white text-sm flex-1 leading-5">
          {text}
          {optionalText && (
            <Text className="text-white/60"> ({optionalText})</Text>
          )}
        </Text>
      )}
    </TouchableOpacity>
  );
};
