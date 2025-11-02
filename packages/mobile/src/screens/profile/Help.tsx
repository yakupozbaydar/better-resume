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
import { TABBAR_PADDING } from "@/components/CustomTabBar";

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
    <ScrollView
      className="flex-1 bg-gray-50"
      contentContainerStyle={{ paddingBottom: TABBAR_PADDING }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        style={{
          paddingTop: top + 16,
          paddingHorizontal: 20,
          paddingBottom: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 12,
        }}
      >
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
          <Icon icon="arrow-left" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-gray-900 flex-1">
          Yardım & Destek
        </Text>
      </View>

      <View style={{ paddingHorizontal: 20, paddingVertical: 24 }}>
        {/* Contact Support Card */}
        <TouchableOpacity
          activeOpacity={0.7}
          className="bg-white rounded-2xl p-5 mb-8 shadow-sm"
          style={{
            borderWidth: 1,
            borderColor: colors.primary,
          }}
        >
          <View className="flex-row items-center">
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 12,
                backgroundColor: colors.primaryLight,
                alignItems: "center",
                justifyContent: "center",
                marginRight: 14,
              }}
            >
              <Icon icon="chat-bubble-left" size={24} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="font-bold text-gray-900">Destek Ekibine Ulaş</Text>
              <Text className="text-gray-600 text-sm mt-2">
                support@betterresume.com
              </Text>
            </View>
            <Icon icon="chevron-right" size={20} color={colors.primary} />
          </View>
        </TouchableOpacity>

        {/* FAQ Section */}
        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Sık Sorulan Sorular
          </Text>
          {FAQ_ITEMS.map((item, index) => {
            const isExpanded = expandedId === item.id;
            return (
              <View
                key={item.id}
                className="mb-3 bg-white rounded-2xl overflow-hidden shadow-sm"
                style={{
                  borderWidth: 1,
                  borderColor: isExpanded ? colors.primary : "#F0F0F0",
                }}
              >
                {/* Trigger */}
                <TouchableOpacity
                  onPress={() =>
                    setExpandedId(isExpanded ? null : item.id)
                  }
                  activeOpacity={0.7}
                  className="flex-row items-center justify-between p-4"
                  style={{
                    backgroundColor: isExpanded
                      ? "#F8F9FE"
                      : "transparent",
                  }}
                >
                  <View className="flex-1 flex-row items-center">
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        backgroundColor: isExpanded
                          ? colors.primaryLight
                          : "#F3F4F6",
                        alignItems: "center",
                        justifyContent: "center",
                        marginRight: 12,
                      }}
                    >
                      <Text
                        className="font-bold text-sm"
                        style={{
                          color: isExpanded ? colors.primary : "#9CA3AF",
                        }}
                      >
                        {index + 1}
                      </Text>
                    </View>
                    <Text
                      className="font-semibold flex-1"
                      style={{
                        color: isExpanded ? colors.primary : "#1F2937",
                        fontSize: 15,
                      }}
                    >
                      {item.question}
                    </Text>
                  </View>
                  <Icon
                    icon={isExpanded ? "chevron-up" : "chevron-down"}
                    size={20}
                    color={colors.primary}
                  />
                </TouchableOpacity>

                {/* Content */}
                {isExpanded && (
                  <View className="px-4 py-4 border-t" style={{ borderColor: colors.primaryLight }}>
                    <Text className="text-gray-700 leading-6 text-sm">
                      {item.answer}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Resources Section */}
        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-4">Kaynaklar</Text>
          <View className="bg-white rounded-2xl overflow-hidden shadow-sm" style={{ borderWidth: 1, borderColor: "#F0F0F0" }}>
            <TouchableOpacity
              activeOpacity={0.7}
              className="flex-row items-center justify-between p-4 border-b"
              style={{ borderColor: "#F3F4F6" }}
            >
              <View className="flex-row items-center flex-1">
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: colors.primaryLight,
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <Icon icon="book-open" size={20} color={colors.primary} />
                </View>
                <Text className="text-gray-900 font-semibold">
                  Kullanım Kılavuzu
                </Text>
              </View>
              <Icon icon="chevron-right" size={20} color={colors.textLight} />
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.7}
              className="flex-row items-center justify-between p-4"
            >
              <View className="flex-row items-center flex-1">
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: colors.primaryLight,
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <Icon icon="lock-closed" size={20} color={colors.primary} />
                </View>
                <Text className="text-gray-900 font-semibold">
                  Gizlilik Politikası
                </Text>
              </View>
              <Icon icon="chevron-right" size={20} color={colors.textLight} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};
