/**
 * Register Screen
 *
 * Auth Flow:
 * 1. useRedirectIfAuthenticated() - Zaten giriş yapmışsa /(tabs) e yönlendir
 * 2. useForm() - Form validation (email, password, fullName)
 * 3. useRegister() - Email/password ile kayıt yap
 * 4. Otomatik state update - Token + user legendstate'e kaydedilir
 * 5. Otomatik redirect - Kayıt başarılıysa /(tabs) e yönlendir
 *
 * Legendstate Integration:
 * - authState$ observable ile state yönetimi
 * - useRegister() mutation hook ile HTTP istek
 * - httpClient token otomatik güncellenir
 * - onLogin callback'ler tetiklenir (kayıttan sonra)
 *
 * Persistence:
 * - Token ve user MMKV'de otomatik kaydedilir
 * - App restart'ı sonrasında session geri yüklenir
 */

import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import React from "react";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { TOP_PADDING } from "@/style/constants";
import { Icon } from "@/components/Icon";
import { Button } from "@/components/Button";
import { LabeledInput } from "@/components/LabeledInput";
import { colors } from "@/style/colors";
import { Checkbox } from "@/components/Checkbox";
import { SeperatorLine } from "@/components/SeperatorLine";
import { usePlatformAuth } from "@/utils/usePlatformAuth";
import { PlatformButton } from "@/components/PlatformButton";
import { useRegister, useRedirectIfAuthenticated, useAuthCallback } from "@/hooks/useAuth";

const registerSchema = z.object({
  email: z
    .string()
    .min(1, "Bu alan zorunludur")
    .email("Geçerli bir email adresi giriniz")
    .max(255, "Bu alan en fazla 255 karakter olmalıdır"),
  password: z
    .string()
    .min(1, "Bu alan zorunludur")
    .min(6, "Şifre en az 6 karakter olmalıdır")
    .max(255, "Bu alan en fazla 255 karakter olmalıdır"),
  fullName: z
    .string()
    .min(1, "Bu alan zorunludur")
    .min(3, "Ad soyad en az 3 karakter olmalıdır"),
  agreedToTerms: z.boolean().refine((value) => value, {
    message: "Bu alan zorunludur",
  }),
});

type RegisterFormInputs = z.infer<typeof registerSchema>;

export const Register = () => {
  const { plaftormItems } = usePlatformAuth();
  const { top, bottom } = useSafeAreaInsets();
  const registerMutation = useRegister();
  
  // Redirect if already authenticated
  useRedirectIfAuthenticated();

  const {
    control,
    handleSubmit,
    watch,
    trigger,
    formState: { errors, isValid },
  } = useForm<RegisterFormInputs>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      fullName: "",
      agreedToTerms: false,
    },
    mode: "onBlur",
    reValidateMode: "onChange",
    criteriaMode: "all",
    shouldFocusError: true,
  });

  const currentPassword = watch("password");

  const onSubmit = async (data: RegisterFormInputs) => {
    registerMutation.mutate({
      email: data.email,
      password: data.password,
      fullName: data.fullName,
    });
  };
  const isFormDisabled = !isValid || registerMutation.isPending;

  return (
    <ScrollView
      scrollEnabled={false}
      automaticallyAdjustKeyboardInsets
      keyboardDismissMode="interactive"
      className="flex-1 px-4 bg-white"
      style={{
        paddingTop: top + TOP_PADDING,
        paddingBottom: bottom + TOP_PADDING,
      }}
    >
      <View className="mt-6">
        <View className="mb-8 items-center">
          <Text className="text-black text-3xl font-bold mb-3">Hesap Oluştur</Text>
          <Text className="text-gray-600 text-base text-center leading-6">
            Lütfen hesap oluşturmak için bilgilerinizi giriniz.
          </Text>
        </View>
        {/* Form */}
        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, onBlur, value } }) => (
            <LabeledInput
              label="Ad Soyad"
              inputProps={{
                placeholder: "Ad Soyad",
                onBlur,
                onChangeText: onChange,
                value,
                autoCapitalize: "words",
              }}
              hasError={!!errors.fullName}
            />
          )}
        />

        {errors.fullName && (
          <View className="flex-row items-center mt-2">
            <Icon icon={"alert-circle"} size={20} color={colors.red} />
            <Text className="ml-2 text-red-500">{errors.fullName.message}</Text>
          </View>
        )}

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <LabeledInput
              label="Email"
              className="mt-6"
              inputProps={{
                placeholder: "Email",
                onBlur,
                onChangeText: onChange,
                value,
                autoCapitalize: "none",
                keyboardType: "email-address",
                textContentType: "emailAddress",
              }}
              hasError={!!errors.email}
            />
          )}
        />

        {errors.email && (
          <View className="flex-row items-center mt-2">
            <Icon icon={"alert-circle"} size={20} color={colors.red} />
            <Text className="ml-2 text-red-500">{errors.email.message}</Text>
          </View>
        )}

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
                textContentType: "password",
                secureTextEntry: true,
                returnKeyType: "done",
                enablesReturnKeyAutomatically: true,
              }}
              hasError={!!errors.password}
              className="mt-6"
            />
          )}
        />
      </View>

      {/* Password requirement indicator */}
      {currentPassword.length > 0 && (
        <View className="my-2">
          <View className="flex-row items-center mt-3">
            <Icon
              icon={currentPassword.length >= 6 ? "check" : "cancel"}
              size={20}
              color={currentPassword.length >= 6 ? colors.green : colors.red}
            />
            <Text
              className={`ml-2`}
              style={{
                color: currentPassword.length >= 6 ? colors.green : colors.red,
              }}
            >
              Şifre en az 6 karakter olmalıdır
            </Text>
          </View>
        </View>
      )}

      {/* Registration Error */}
      {(registerMutation.error || (registerMutation.data && !registerMutation.data.success)) && (
        <View className="flex-row items-center mt-3">
          <Icon icon={"alert-circle"} size={20} color={colors.red} />
          <Text className="ml-2 text-red-500 text-sm">
            {registerMutation.data?.error?.message || registerMutation.error?.message || "Kayıt olurken bir hata oluştu"}
          </Text>
        </View>
      )}

      <View className="flex-row items-center mt-6">
        <Controller
          control={control}
          name="agreedToTerms"
          render={({ field: { onChange, value } }) => (
            <Checkbox
              isActive={value}
              onPress={() => {
                onChange(!value);
                void trigger("agreedToTerms");
              }}
            />
          )}
        />
        <View className="ml-3 flex-1">
          <Text className="text-gray-700 text-sm leading-5">
            Kayıt olarak{" "}
            <Text className="font-semibold text-blue-600 underline" onPress={() => {}}>
              Şartlarımızı
            </Text>
            ,{" "}
            <Text className="font-semibold text-blue-600 underline" onPress={() => {}}>
              Gizlilik Politikasını
            </Text>
            {" ve "}
            <Text className="font-semibold text-blue-600 underline" onPress={() => {}}>
              Çerez Kullanımını{" "}
            </Text>
            kabul ediyorsunuz.
          </Text>
        </View>
      </View>

      {/* Button fixed at the bottom */}
      <View className="mt-6">
        <Button
          title={registerMutation.isPending ? "Kayıt oluşturuluyor..." : "Kayıt Ol"}
          variant="primary"
          disabled={isFormDisabled}
          onPress={handleSubmit(onSubmit)}
        />
      </View>

      <View className="w-3/4 self-center my-8">
        <SeperatorLine text="veya" />
      </View>

      <View className="flex-row items-center justify-center space-x-4">
        {plaftormItems.map((item) => (
          <PlatformButton
            key={item.icon}
            icon={item.icon}
            onPress={item.onPress}
          />
        ))}
      </View>

      <View className="flex-row items-center justify-center mt-8">
        <Text className="text-gray-600 text-sm">Hesabınız var mı?</Text>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => {
            router.push("/auth/login");
          }}
        >
          <Text className="text-blue-600 text-sm font-semibold ml-2">
            Giriş Yap
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};
