import { Text, TouchableOpacity, View, TextInput } from "react-native";
import React, { useEffect, useRef, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import Animated from "react-native-reanimated";
import { Icon } from "@/components/Icon";
import { Button } from "@/components/Button";
import { TOP_PADDING } from "@/style/constants";

export const VerifyEmail = () => {
  const { top } = useSafeAreaInsets();
  const { email } = useLocalSearchParams<{ email: string }>();
  const inputs = useRef<TextInput[]>([]);
  const interval = useRef<NodeJS.Timeout | null>(null);

  const [seconds, setSeconds] = useState(60);

  const [otp, setOtp] = React.useState(Array(6).fill(""));

  const handleOtpChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text.length > 1 ? text.charAt(text.length - 1) : text;
    setOtp(newOtp);

    if (text && index < 5) {
      inputs.current[index + 1]?.focus();
    } else if (!text && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleResendCode = async () => {};

  const handleVerifyEmail = async () => {};

  useEffect(() => {
    interval.current = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    return () => {
      if (interval.current) {
        clearInterval(interval.current);
      }
    };
  }, []);

  return (
    <Animated.View
      className="flex-1 items-center px-4 bg-white"
      style={{
        paddingTop: top + TOP_PADDING,
      }}
    >
      {/* Header */}
      <View className="flex-row items-center justify-between w-full">
        <View accessibilityRole="button" className="w-[15%] items-start">
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => {
              router.back();
            }}
            hitSlop={10}
            className="bg-slate-300 p-0.5 items-center justify-center rounded-full"
          >
            <Icon icon="chevron-left" size={24} color="black" />
          </TouchableOpacity>
        </View>
        <Text className="text-black text-base font-medium">
          Email Doğrulama
        </Text>
        <View className="w-[15%]" />
      </View>

      {/* Envelope Icon */}
      <View className="p-4 bg-red-100 rounded-full mb-6 border-[1px] border-primary/50 mt-8">
        <Icon icon="email" size={40} color="orangered" />
      </View>

      {/* Info Text */}
      <Text className="text-base text-black text-center mb-2">
        Email adresinize bir doğrulama kodu gönderildi.
      </Text>
      <Text className="text-gray-700 text-center mb-1">
        Lütfen doğrulama kodunu giriniz.
      </Text>
      <Text className="text-sm text-gray-700 text-center font-bold mb-2">
        {email || "buse.ekr@gmail.com"}.
      </Text>
      <Text className="text-sm text-gray-700 text-center mb-8">
        Doğrulama kodunu almadınız mı?
      </Text>

      {/* Secure Code Input */}
      <Text className="text-sm text-gray-600 self-start mb-2 font-medium">
        Doğrulama Kodu
      </Text>
      <View className="flex-row justify-between w-full mb-2 items-center">
        {otp.slice(0, 3).map((_, index) => (
          <TextInput
            accessibilityLabel={`OTP input ${index + 1}`}
            key={`otp-${index}`}
            placeholder="0"
            className="border border-gray-300 rounded-md w-12 h-14 text-center text-2xl font-bold"
            maxLength={1}
            keyboardType="number-pad"
            value={otp[index]}
            onChangeText={(text) => handleOtpChange(text, index)}
            ref={(el) => {
              if (el) {
                inputs.current[index] = el;
              }
            }}
          />
        ))}

        <View className="px-1">
          <Text className="text-3xl font-bold text-gray-300">-</Text>
        </View>

        {otp.slice(3, 6).map((_, localIndex) => {
          const globalIndex = localIndex + 3;
          return (
            <TextInput
              accessibilityLabel={`OTP input ${globalIndex + 1}`}
              key={`otp-${globalIndex}`}
              placeholder="0"
              className="border border-gray-300 rounded-md w-12 h-14 text-center text-2xl font-bold"
              maxLength={1}
              keyboardType="number-pad"
              value={otp[globalIndex]}
              onChangeText={(text) => handleOtpChange(text, globalIndex)}
              ref={(el) => {
                if (el) {
                  inputs.current[globalIndex] = el;
                }
              }}
            />
          );
        })}
      </View>
      <View className="flex-row justify-between w-full items-center mb-8">
        <Text className="text-xs text-tertiary">{seconds}</Text>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={handleResendCode}
          disabled={seconds > 0}
        >
          <Text className="text-xs text-tertiary font-medium underline">
            Kodu tekrar gönder
          </Text>
        </TouchableOpacity>
      </View>

      {/* Verify Button */}
      <Button title="Doğrula" onPress={handleVerifyEmail} className="w-full" />
    </Animated.View>
  );
};
