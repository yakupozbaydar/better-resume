import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useValue } from "@legendapp/state/react";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { LabeledInput } from "@/components/LabeledInput";
import { Button } from "@/components/Button";
import { lightHaptic } from "@/utils/haptics";
import { authState$ } from "@/store/auth.state";
import { userService } from "@/services/user.service";

// Validation Schema
const personalInfoSchema = z.object({
  fullName: z
    .string()
    .min(1, "Ad Soyad gereklidir")
    .min(3, "Ad Soyad en az 3 karakter olmalıdır"),
  email: z
    .string()
    .min(1, "E-posta gereklidir")
    .email("Geçerli bir e-posta adresi giriniz"),
});

type PersonalInfoFormData = z.infer<typeof personalInfoSchema>;

export function PersonalInfo() {
  const insets = useSafeAreaInsets();
  const user = useValue(authState$.user);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isDirty },
  } = useForm<PersonalInfoFormData>({
    resolver: zodResolver(personalInfoSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      fullName: user?.fullName || "",
      email: user?.email || "",
    },
  });

  const onSubmit = async (data: PersonalInfoFormData) => {
    console.log("[PersonalInfo] Form submitted:", data);

    try {
      // Update payload
      const updatePayload = {
        fullName: data.fullName.trim(),
        email: data.email.trim(),
      };

      console.log("[PersonalInfo] Updating user with:", updatePayload);

      // API'ye güncelleme isteği gönder
      const response = await userService.updateCurrent(updatePayload);

      if (response.success && response.data) {
        // State'i güncelle
        authState$.updateUser(response.data);

        Alert.alert("Başarılı", "Kişisel bilgileriniz başarıyla güncellendi.", [
          {
            text: "Tamam",
            onPress: () => {
              lightHaptic();
              router.back();
            },
          },
        ]);
      } else {
        Alert.alert(
          "Hata",
          response.error?.message || "Bilgiler güncellenirken bir hata oluştu."
        );
      }
    } catch (error) {
      console.error("[PersonalInfo] Update error:", error);
      Alert.alert("Hata", "Bilgiler güncellenirken bir hata oluştu.");
    }
  };

  return (
    <View className="flex-1 bg-gray50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-6 py-4 bg-gray50 flex-row items-center">
        <TouchableOpacity
          onPress={() => {
            lightHaptic();
            router.back();
          }}
          className="mr-4"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon icon="chevron-left" size={24} color={colors.gray900} />
        </TouchableOpacity>
        <Text className="text-textPrimary text-2xl font-bold">
          Kişisel Bilgiler
        </Text>
      </View>

      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: TABBAR_PADDING }}
      >
        <Text className="text-textSecondary text-sm mb-6">
          Kişisel bilgilerinizi güncelleyin
        </Text>

        {/* Full Name */}
        <Controller
          control={control}
          name="fullName"
          render={({ field: { value, onChange, onBlur } }) => (
            <View className="mb-4">
              <LabeledInput
                label="Ad Soyad"
                hasError={!!errors.fullName}
                inputProps={{
                  value,
                  onChangeText: onChange,
                  onBlur,
                  placeholder: "Adınız Soyadınız",
                  autoCapitalize: "words",
                }}
              />
              {errors.fullName && (
                <Text className="text-error text-sm mt-1">
                  {errors.fullName.message}
                </Text>
              )}
            </View>
          )}
        />

        {/* Email */}
        <Controller
          control={control}
          name="email"
          render={({ field: { value, onChange, onBlur } }) => (
            <View className="mb-4">
              <LabeledInput
                label="E-posta"
                hasError={!!errors.email}
                inputProps={{
                  value,
                  onChangeText: onChange,
                  onBlur,
                  placeholder: "ornek@email.com",
                  keyboardType: "email-address",
                  autoCapitalize: "none",
                }}
              />
              {errors.email && (
                <Text className="text-error text-sm mt-1">
                  {errors.email.message}
                </Text>
              )}
            </View>
          )}
        />

        {/* Save Button */}
        <View className="mt-4 mb-8">
          <Button
            title="Değişiklikleri Kaydet"
            variant="primary"
            onPress={handleSubmit(onSubmit)}
            disabled={!isDirty || !isValid}
          />
        </View>
      </ScrollView>
    </View>
  );
}
