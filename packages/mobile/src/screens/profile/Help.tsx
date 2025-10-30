import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    id: "1",
    question: "CV nasıl oluşturabilirim?",
    answer:
      "CV sekmesine giderek yeni CV oluştur butonuna tıklayın. Adım adım rehber ile CV'nizi oluşturabilirsiniz.",
  },
  {
    id: "2",
    question: "İş başvurusunu nasıl takip ederim?",
    answer:
      "Başvurular sekmesinde tüm başvurularınız görüntülenir. Her başvurunun durumunu kolayca takip edebilirsiniz.",
  },
  {
    id: "3",
    question: "Hesabımı nasıl sıfırlayabilirim?",
    answer:
      "Profil > Kişisel Bilgiler menüsünden hesap ayarlarına erişebilirsiniz.",
  },
  {
    id: "4",
    question: "CV'yi nasıl dışa aktarabilirim?",
    answer:
      "CV sekmesinde başvurmak istediğiniz CV'yi seçin ve indir butonuna tıklayın. PDF olarak indirebilirsiniz.",
  },
  {
    id: "5",
    question: "Hesapımı nasıl silerim?",
    answer:
      "Profil > Ayarlar menüsünden hesap silme seçeneğini bulabilirsiniz. Lütfen dikkat edin ki bu işlem geri alınamaz.",
  },
];

export const Help = () => {
  const { top } = useSafeAreaInsets();
  const [expandedId, setExpandedId] = useState<string | null>(null);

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
        <View className="flex-row items-center mb-4">
          <TouchableOpacity onPress={() => router.back()}>
            <Icon icon="arrow-left" size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-2xl font-bold ml-3 flex-1">
            Yardım & Destek
          </Text>
        </View>
      </View>

      <View className="p-5">
        {/* Contact Support */}
        <TouchableOpacity className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 mb-6 border border-blue-200">
          <View className="flex-row items-center">
            <View className="bg-blue-500 rounded-full p-3 mr-4">
              <Icon icon="help-circle" size={24} color="white" />
            </View>
            <View className="flex-1">
              <Text className="text-blue-900 font-semibold">Destek Ekibine Ulaş</Text>
              <Text className="text-blue-700 text-sm mt-1">
                support@betterresume.com
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* FAQ Section */}
        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Sık Sorulan Sorular
          </Text>
          {FAQ_ITEMS.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <View
                key={item.id}
                className="mb-3 border border-gray-200 rounded-xl overflow-hidden bg-white"
              >
                {/* Trigger */}
                <TouchableOpacity
                  onPress={() =>
                    setExpandedId(isExpanded ? null : item.id)
                  }
                  activeOpacity={0.7}
                  className={`flex-row items-center justify-between p-4 ${
                    isExpanded ? "bg-blue-50" : "bg-white"
                  }`}
                >
                  <Text
                    className={`font-semibold text-base flex-1 ${
                      isExpanded ? "text-blue-600" : "text-gray-900"
                    }`}
                  >
                    {item.question}
                  </Text>
                  <Text
                    className="text-blue-600 text-xl ml-3"
                    style={{
                      transform: [{ rotate: isExpanded ? "180deg" : "0deg" }],
                    }}
                  >
                    ▼
                  </Text>
                </TouchableOpacity>

                {/* Content */}
                {isExpanded && (
                  <View className="px-4 py-4 bg-gray-50 border-t border-gray-200">
                    <Text className="text-gray-700 leading-6">
                      {item.answer}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Resources */}
        <View className="bg-gray-50 rounded-xl p-4 mb-6">
          <Text className="text-gray-900 font-semibold mb-3">Kaynaklar</Text>
          <TouchableOpacity className="flex-row items-center py-3 border-b border-gray-200">
            <Icon icon="book" size={20} color={colors.primary} />
            <Text className="text-gray-700 ml-3 flex-1">
              Kullanım Kılavuzu
            </Text>
            <Icon icon="chevron-right" size={20} color={colors.textLight} />
          </TouchableOpacity>
          <TouchableOpacity className="flex-row items-center py-3">
            <Icon icon="gavel" size={20} color={colors.primary} />
            <Text className="text-gray-700 ml-3 flex-1">
              Gizlilik Politikası
            </Text>
            <Icon icon="chevron-right" size={20} color={colors.textLight} />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};
