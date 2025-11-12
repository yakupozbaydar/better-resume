/**
 * Login Screen
 *
 * Auth Flow:
 * 1. useRedirectIfAuthenticated() - Zaten giriş yapmışsa /(tabs) e yönlendir
 * 2. useForm() - Form validation (email, password)
 * 3. useLogin() - Email/password ile giriş yap
 * 4. Otomatik state update - Token + user legendstate'e kaydedilir
 * 5. Otomatik redirect - Giriş başarılıysa /(tabs) e yönlendir
 *
 * Legendstate Integration:
 * - authState$ observable ile state yönetimi
 * - useLogin() mutation hook ile HTTP istek
 * - httpClient token otomatik güncellenir
 * - onLogin callback'ler tetiklenir
 *
 * Persistence:
 * - Token ve user MMKV'de otomatik kaydedilir
 * - App restart'ı sonrasında session geri yüklenir
 */

import { Text, TouchableOpacity, View, ScrollView } from "react-native";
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
import { TOP_PADDING } from "@/style/constants";
import { Button } from "@/components/Button";
import { LabeledInput } from "@/components/LabeledInput";
import { Checkbox } from "@/components/Checkbox";
import { SeperatorLine } from "@/components/SeperatorLine";
import { PlatformButton } from "@/components/PlatformButton";
import { usePlatformAuth } from "@/utils/usePlatformAuth";
import { useLogin, useRedirectIfAuthenticated, useAuthCallback } from "@/hooks/useAuth";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";

const loginSchema = z.object({
  email: z
    .email("Geçerli bir email adresi giriniz")
    .min(1, "Bu alan zorunludur")
    .max(255, "Bu alan en fazla 255 karakter olmalıdır"),
  password: z
    .string()
    .min(1, "Bu alan zorunludur")
    .min(6, "Şifre en az 6 karakter olmalıdır")
    .max(255, "Bu alan en fazla 255 karakter olmalıdır"),
  rememberMe: z.boolean(),
});

type LoginFormInputs = z.infer<typeof loginSchema>;

export const Login = () => {
  const { top, bottom } = useSafeAreaInsets();
  const { plaftormItems } = usePlatformAuth();
  const loginMutation = useLogin();
  
  // Redirect if already authenticated
  useRedirectIfAuthenticated();

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors, isValid },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
    mode: "onBlur",
    reValidateMode: "onChange",
    criteriaMode: "all",
    shouldFocusError: true,
  });

  const onSubmit = async (data: LoginFormInputs) => {
    loginMutation.mutate({
      email: data.email,
      password: data.password,
    });
  };

  return (
    <ScrollView
      scrollEnabled={false}
      automaticallyAdjustKeyboardInsets
      keyboardDismissMode="interactive"
      className="flex-1 bg-white"
      style={{
        paddingTop: top + TOP_PADDING,
      }}
    >
      {/* Content - Keyboard Avoiding */}
      <View
        className="flex-1 px-4"
        style={{
          paddingBottom: bottom + TOP_PADDING,
        }}
      >
        <View className="mt-6">
          <View className="mb-8 items-center">
            <Text className="text-black text-3xl font-bold mb-3">
              Giriş Yap
            </Text>
            <Text className="text-gray-600 text-base text-center leading-6">
              Lütfen giriş yapmak için bilgilerinizi giriniz.
            </Text>
          </View>

          {/* Form */}
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <LabeledInput
                label="Email"
                inputProps={{
                  keyboardType: "email-address",
                  textContentType: "emailAddress",
                  autoCapitalize: "none",
                  placeholder: "Email",
                  enablesReturnKeyAutomatically: true,
                  onBlur,
                  onChangeText: onChange,
                  value,
                }}
                hasError={!!errors.email}
              />
            )}
          />

          {errors.email && (
            <View className="flex-row items-center mt-2">
              <Icon icon={"alert-circle"} size={20} color={colors.red} />
              <Text className="ml-2 text-red-500 text-sm">
                {errors.email?.message}
              </Text>
            </View>
          )}

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <LabeledInput
                label="Şifre"
                password
                className="mt-6"
                inputProps={{
                  autoCapitalize: "none",
                  placeholder: "Şifre",
                  onBlur,
                  onChangeText: onChange,
                  value,
                  textContentType: "password",
                  secureTextEntry: true,
                  returnKeyType: "done",
                  enablesReturnKeyAutomatically: true,
                }}
                hasError={!!errors.password}
              />
            )}
          />

          {(loginMutation.error || (loginMutation.data && !loginMutation.data.success)) && (
            <Animated.View
              entering={FadeIn}
              exiting={FadeOut}
              layout={LinearTransition}
              className="mt-2"
            >
              <View className="flex-row items-center mt-2">
                <Icon icon={"alert-circle"} size={20} color={colors.red} />
                <Text className="ml-2 text-red-500 text-sm">
                  {loginMutation.data?.error?.message || loginMutation.error?.message || "Giriş yapılırken bir hata oluştu"}
                </Text>
              </View>
            </Animated.View>
          )}

          <View className="mt-4 flex-row w-full items-center justify-between">
            <Controller
              control={control}
              name="rememberMe"
              render={({ field: { onChange, value } }) => (
                <TouchableOpacity
                  accessibilityRole="button"
                  className="flex-row items-center"
                  onPress={() => {
                    onChange(!value);
                    void trigger("rememberMe");
                  }}
                >
                  <Checkbox isActive={value} />
                  <Text className="text-black text-sm font-medium ml-2">
                    Beni hatırla
                  </Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => {
                router.push("/auth/forgot-password");
              }}
            >
              <Text className="text-black text-sm font-medium underline">
                Şifremi unuttum
              </Text>
            </TouchableOpacity>
          </View>

          <Button
            title={loginMutation.isPending ? "Giriş yapılıyor..." : "Giriş Yap"}
            variant="primary"
            disabled={!isValid || loginMutation.isPending}
            onPress={handleSubmit(onSubmit)}
            className="mt-8"
          />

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
            <Text className="text-gray-600 text-sm">Hesabınız yok mu?</Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => {
                router.push("/auth/register");
              }}
            >
              <Text className="text-blue-600 text-sm font-semibold ml-2">
                Kayıt ol
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};
