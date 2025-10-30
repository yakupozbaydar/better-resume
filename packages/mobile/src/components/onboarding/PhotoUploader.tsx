import React, { useState } from "react";
import { View, Text, TouchableOpacity, Image, ScrollView, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { lightHaptic } from "@/utils/haptics";

interface PhotoUploaderProps {
  value: string[];
  onChange: (photos: string[]) => void;
  maxPhotos?: number;
  disabled?: boolean;
}

export const PhotoUploader: React.FC<PhotoUploaderProps> = ({
  value = [],
  onChange,
  maxPhotos = 5,
  disabled = false,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const photos = Array.isArray(value) ? value : [];

  const requestPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "İzin Gerekli",
        "Fotoğraf yüklemek için galeri erişim izni vermelisiniz.",
        [{ text: "Tamam" }]
      );
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    if (disabled || photos.length >= maxPhotos) {
      return;
    }

    lightHaptic();
    const hasPermission = await requestPermission();
    if (!hasPermission) return;

    setIsLoading(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        quality: 0.8,
        selectionLimit: maxPhotos - photos.length,
      });

      if (!result.canceled && result.assets) {
        const newPhotos = result.assets.map((asset) => asset.uri);
        onChange([...photos, ...newPhotos].slice(0, maxPhotos));
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Hata", "Fotoğraf yüklenirken bir hata oluştu.");
    } finally {
      setIsLoading(false);
    }
  };

  const takePhoto = async () => {
    if (disabled || photos.length >= maxPhotos) {
      return;
    }

    lightHaptic();
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "İzin Gerekli",
        "Fotoğraf çekmek için kamera erişim izni vermelisiniz.",
        [{ text: "Tamam" }]
      );
      return;
    }

    setIsLoading(true);
    try {
      const result = await ImagePicker.launchCameraAsync({
        quality: 0.8,
        allowsEditing: false,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const newPhoto = result.assets[0].uri;
        onChange([...photos, newPhoto].slice(0, maxPhotos));
      }
    } catch (error) {
      console.error("Error taking photo:", error);
      Alert.alert("Hata", "Fotoğraf çekilirken bir hata oluştu.");
    } finally {
      setIsLoading(false);
    }
  };

  const removePhoto = (index: number) => {
    lightHaptic();
    const newPhotos = photos.filter((_, i) => i !== index);
    onChange(newPhotos);
  };

  return (
    <View>
      {/* Upload Area */}
      <View
        className="bg-primaryLight rounded-3xl p-6 mb-4"
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 4,
          elevation: 2,
        }}
      >
        {/* Header */}
        <View className="items-center mb-4">
          <View className="w-16 h-16 rounded-full bg-primary items-center justify-center mb-3">
            <Text className="text-4xl">📷</Text>
          </View>
          <Text className="text-textPrimary text-lg font-bold mb-2">
            Fotoğraf Yükle
          </Text>
          <Text className="text-textSecondary text-sm text-center leading-5">
            Lütfen şikayetinizi en iyi gösteren net fotoğraflar yükleyin. İyi
            aydınlatma ve keskin odak, yapay zekanın daha yararlı bir rapor
            üretmesine yardımcı olur.
          </Text>
        </View>

        {/* Action Buttons */}
        <View className="flex-row gap-3">
          <TouchableOpacity
            onPress={takePhoto}
            disabled={disabled || isLoading || photos.length >= maxPhotos}
            activeOpacity={0.7}
            className={`
              flex-1 flex-row items-center justify-center py-4 rounded-2xl
              ${photos.length >= maxPhotos || disabled ? "bg-gray200" : "bg-primary"}
            `}
          >
            <Icon
              icon="camera"
              size={20}
              color={photos.length >= maxPhotos || disabled ? colors.gray400 : "white"}
            />
            <Text
              className={`
                ml-2 font-semibold
                ${photos.length >= maxPhotos || disabled ? "text-gray400" : "text-white"}
              `}
            >
              Fotoğraf Çek
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={pickImage}
            disabled={disabled || isLoading || photos.length >= maxPhotos}
            activeOpacity={0.7}
            className={`
              flex-1 flex-row items-center justify-center py-4 rounded-2xl
              ${photos.length >= maxPhotos || disabled ? "bg-gray200" : "bg-white"}
            `}
          >
            <Icon
              icon="image"
              size={20}
              color={photos.length >= maxPhotos || disabled ? colors.gray400 : colors.primary}
            />
            <Text
              className={`
                ml-2 font-semibold
                ${photos.length >= maxPhotos || disabled ? "text-gray400" : "text-primary"}
              `}
            >
              Galeriden Seç
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Photo Grid */}
      {photos.length > 0 && (
        <View className="mb-4">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12, paddingRight: 4,marginTop: 12 }}
          >
            {photos.map((photo, index) => (
              <View
                key={index}
                className="relative"
                style={{
                  width: 120,
                  height: 120,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.15,
                  shadowRadius: 4,
                  elevation: 3,
                }}
              >
                <Image
                  source={{ uri: photo }}
                  className="w-full h-full rounded-2xl bg-gray100"
                  resizeMode="cover"
                />

                {/* Photo Number Badge */}
                <View className="absolute top-2 left-2 bg-black/70 rounded-full w-6 h-6 items-center justify-center">
                  <Text className="text-white text-xs font-bold">
                    {index + 1}
                  </Text>
                </View>

                {/* Remove Button */}
                <TouchableOpacity
                  onPress={() => removePhoto(index)}
                  className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-error items-center justify-center"
                  activeOpacity={0.7}
                  style={{
                    shadowColor: "#EF4444",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.5,
                    shadowRadius: 3,
                    elevation: 4,
                  }}
                >
                  <Icon icon="cancel" size={16} color="white" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Photo Tips */}
      <View className="bg-white rounded-2xl p-5">
        <View className="flex-row items-center mb-3">
          <Text className="text-2xl mr-2">📸</Text>
          <Text className="text-textPrimary font-bold text-base">
            Fotoğraf İpuçları:
          </Text>
        </View>
        <View className="gap-2">
          {[
            "Parlak ışık veya telefon flaşı kullanın",
            "Kamera lensini temizleyin",
            "Sabit durun ve odaklamak için dokunun",
            "Gerekirse temiz bir kaşık kullanarak yanağı/dudağı hafifçe geri çekin",
            "Ön görünüm, yan görünümler ve etkilenen bölgenin yakın çekimini ekleyin",
          ].map((tip, index) => (
            <View key={index} className="flex-row items-start">
              <Text className="text-primary mr-2 mt-0.5">•</Text>
              <Text className="text-textSecondary text-sm flex-1 leading-5">
                {tip}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};
