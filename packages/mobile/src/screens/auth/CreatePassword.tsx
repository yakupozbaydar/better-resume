import { Text, TouchableOpacity, View } from "react-native";
import React, { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import { Icon } from "@/components/Icon";
import { Button } from "@/components/Button";
import { LabeledInput } from "@/components/LabeledInput";
import { colors } from "@/style/colors";
import { TOP_PADDING } from "@/style/constants";

// Validation schema
const createPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Şifre en az 8 karakter olmalıdır")
      .regex(/[^a-zA-Z0-9]/, "Şifre en az bir özel karakter içermelidir"),
    confirmPassword: z.string().min(1, "Bu alan zorunludur"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Şifreler eşleşmiyor",
    path: ["confirmPassword"], // an error on confirmPassword field if they do not match
  });

type CreatePasswordFormInputs = z.infer<typeof createPasswordSchema>;

export const CreatePassword = () => {
  const { top } = useSafeAreaInsets();

  const [succes, setSucces] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isValid, isSubmitted },
  } = useForm<CreatePasswordFormInputs>({
    resolver: zodResolver(createPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const currentPassword = watch("password");
  const confirmPassword = watch("confirmPassword");

  const onSubmit = async (_data: CreatePasswordFormInputs) => {};

  return (
    <View
      className="flex-1 px-4 bg-white"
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
        <Text className="text-black text-base font-medium">Şifre Oluştur</Text>
        <View className="w-[15%]" />
      </View>

      {succes ? (
        <>
          <Text className="text-black text-2xl font-bold mb-2 mt-8">
            Şifreniz başarıyla oluşturuldu
          </Text>

          <Text className="text-gray-600 text-base mb-8">
            Şifreniz başarıyla oluşturuldu.
          </Text>

          <Button title="Giriş Yap" variant="primary" />

          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setSucces(false)}
            className="flex-row items-center self-center mt-6"
          >
            <Icon icon="chevron-left" size={16} color="black" />
            <Text className="text-black ml-2">Giriş Yap</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text className="text-black text-2xl font-bold mb-2 mt-8">
            Yeni Şifre Oluştur
          </Text>

          <Text className="text-gray-600 text-base mb-8">
            Lütfen yeni şifrenizi giriniz.
          </Text>

          {/* Form */}
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <LabeledInput
                label="Şifre"
                password
                inputProps={{
                  placeholder: "Şifre",
                  onBlur,
                  onChangeText: onChange,
                  value,
                  autoCapitalize: "none",
                }}
                hasError={!!errors.password}
              />
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <LabeledInput
                label="Şifre"
                password
                inputProps={{
                  placeholder: "Şifre",
                  onBlur,
                  onChangeText: onChange,
                  value,
                  autoCapitalize: "none",
                }}
                hasError={!!errors.confirmPassword}
                className="mt-6"
              />
            )}
          />
          {errors.confirmPassword && (
            <Animated.View
              entering={FadeIn}
              exiting={FadeOut}
              layout={LinearTransition}
            >
              <Text className="text-red-500 text-sm mt-1 mb-2">
                {errors.confirmPassword.message}
              </Text>
            </Animated.View>
          )}

          {/* ADD Password requirement indicators here, below both inputs */}
          <View className="my-2">
            {[
              {
                id: "length",
                text: "Şifre en az 8 karakter olmalıdır",
                isValid: currentPassword && currentPassword.length >= 8,
              },
              {
                id: "specialChar",
                text: "Şifre en az bir özel karakter içermelidir",
                isValid:
                  currentPassword && /[^a-zA-Z0-9]/.test(currentPassword),
              },
              {
                id: "match",
                text: "Şifreler eşleşmiyor",
                isValid: currentPassword === confirmPassword,
              },
            ].map((req) => {
              const showErrorDisplay = isSubmitted && !req.isValid;
              const showSuccessDisplay = isSubmitted && req.isValid;

              let iconName: "check" | "check-fail" = "check-fail"; // Default to fail before/without submission or if actually failed
              let color = "text-gray-500";

              if (showErrorDisplay) {
                iconName = "check-fail";
                color = colors.red;
              } else if (showSuccessDisplay) {
                iconName = "check";
                color = colors.green;
              } else if (req.isValid) {
                iconName = "check";
                color = colors.green;
              }

              return (
                <View className="flex-row items-center mt-3" key={req.id}>
                  <Icon icon={iconName} size={20} color={color} />
                  <Text className={`ml-2`} style={{ color }}>
                    {req.text}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Actions */}
          <View className="mt-4">
            <Button
              title="Şifre Oluştur"
              variant="primary"
              disabled={!isValid}
              onPress={handleSubmit(onSubmit)}
            />
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            className="flex-row items-center self-center mt-6"
          >
            <Icon icon="chevron-left" size={16} color="black" />
            <Text className="text-black ml-2">Giriş Yap</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};
