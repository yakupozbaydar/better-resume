import { Text, TouchableOpacity, View } from "react-native";
import React from "react";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import { Icon } from "@/components/Icon";
import { TOP_PADDING } from "@/style/constants";
import { Button } from "@/components/Button";
import { LabeledInput } from "@/components/LabeledInput";

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .email("Geçerli bir email adresi giriniz")
    .min(1, "Bu alan zorunludur"),
});

type ForgotPasswordFormInputs = z.infer<typeof forgotPasswordSchema>;

export const ForgotPassword = () => {
  const { top, bottom } = useSafeAreaInsets();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ForgotPasswordFormInputs>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (_data: ForgotPasswordFormInputs) => {};

  return (
    <View
      className="flex-1 items-center px-4 bg-white"
      style={{
        paddingTop: top + TOP_PADDING,
        paddingBottom: bottom + TOP_PADDING,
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
          Şifremi Unuttum
        </Text>
        <View className="w-[15%]" />
      </View>

      {/* Main Content */}
      <View className="w-full flex-1 mt-10">
        <Text className="text-2xl font-bold text-black mb-2">
          Şifrenizi sıfırlayın
        </Text>
        <Text className="text-gray-600 mb-8">
          Lütfen e-posta adresinizi giriniz.
        </Text>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <LabeledInput
              label="E-posta"
              inputProps={{
                placeholder: "E-posta",
                keyboardType: "email-address",
                textContentType: "emailAddress",
                autoCapitalize: "none",
                onBlur,
                onChangeText: onChange,
                value,
              }}
              hasError={!!errors.email}
              className="mb-4"
            />
          )}
        />

        {errors.email && (
          <Animated.View
            entering={FadeIn}
            exiting={FadeOut}
            layout={LinearTransition}
          >
            <Text className="text-red-500 text-sm mt-1 mb-4">
              {errors.email.message}
            </Text>
          </Animated.View>
        )}

        <Button
          title="Devam Et"
          variant="primary"
          disabled={!isValid}
          onPress={handleSubmit(onSubmit)}
        />

        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => router.back()}
          className="flex-row items-center self-center mt-4"
        >
          <Icon icon="chevron-left" size={20} color="black" />
          <Text className="text-black">Giriş Yap</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
