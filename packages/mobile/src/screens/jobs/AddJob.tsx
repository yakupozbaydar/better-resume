import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";

export const AddJob = () => {
  const { top } = useSafeAreaInsets();
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    description: "",
    salary: "",
    location: "",
  });

  const handleSave = () => {
    router.back();
  };

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Header */}
      <View
        style={{
          paddingTop: top + 20,
          paddingHorizontal: 20,
          paddingBottom: 20,
          backgroundColor: colors.primary,
        }}
      >
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Text className="text-white text-2xl">←</Text>
          </TouchableOpacity>
          <Text className="text-white text-2xl font-bold">Yeni İş Ekle</Text>
        </View>
      </View>

      <View className="p-5 pb-32">
        <View className="mb-4">
          <Text className="text-gray-700 font-semibold mb-2">İş Başlığı *</Text>
          <TextInput
            value={formData.title}
            onChangeText={(text) =>
              setFormData({ ...formData, title: text })
            }
            placeholder="ör: Senior React Developer"
            className="border border-gray-300 rounded-lg px-4 py-3"
            placeholderTextColor="#999"
          />
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-semibold mb-2">Şirket *</Text>
          <TextInput
            value={formData.company}
            onChangeText={(text) =>
              setFormData({ ...formData, company: text })
            }
            placeholder="ör: TechCorp"
            className="border border-gray-300 rounded-lg px-4 py-3"
            placeholderTextColor="#999"
          />
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-semibold mb-2">Konum</Text>
          <TextInput
            value={formData.location}
            onChangeText={(text) =>
              setFormData({ ...formData, location: text })
            }
            placeholder="ör: İstanbul, Türkiye"
            className="border border-gray-300 rounded-lg px-4 py-3"
            placeholderTextColor="#999"
          />
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-semibold mb-2">Maaş Aralığı</Text>
          <TextInput
            value={formData.salary}
            onChangeText={(text) =>
              setFormData({ ...formData, salary: text })
            }
            placeholder="ör: 50,000 - 80,000 TL"
            className="border border-gray-300 rounded-lg px-4 py-3"
            placeholderTextColor="#999"
          />
        </View>

        <View className="mb-6">
          <Text className="text-gray-700 font-semibold mb-2">Açıklama</Text>
          <TextInput
            value={formData.description}
            onChangeText={(text) =>
              setFormData({ ...formData, description: text })
            }
            placeholder="İş açıklaması..."
            multiline
            numberOfLines={6}
            className="border border-gray-300 rounded-lg px-4 py-3"
            placeholderTextColor="#999"
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity
          onPress={handleSave}
          className="bg-green-500 rounded-lg py-4 items-center"
        >
          <Text className="text-white font-semibold text-base">Kaydet</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};
