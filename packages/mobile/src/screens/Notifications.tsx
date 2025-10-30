import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";

interface Notification {
  id: string;
  type: "application" | "job" | "message" | "system";
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
  icon: string;
  color: string;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    type: "application",
    title: "Başvurunuz Kabul Edildi!",
    description: "Acme Corp - Senior Developer pozisyonuna başvurunuz kabul edildi.",
    timestamp: "2 saat önce",
    isRead: false,
    icon: "check-circle",
    color: colors.success,
  },
  {
    id: "2",
    type: "job",
    title: "Yeni İş İlanı",
    description: "React Developer - İstanbul, Full-time",
    timestamp: "4 saat önce",
    isRead: false,
    icon: "briefcase",
    color: colors.primary,
  },
  {
    id: "3",
    type: "message",
    title: "İK Takımından Mesaj",
    description: "Röportaj için randevu bulunmuş durumda",
    timestamp: "1 gün önce",
    isRead: true,
    icon: "message",
    color: "#3B82F6",
  },
  {
    id: "4",
    type: "system",
    title: "CV Güncellemesi",
    description: "CV'niz başarıyla güncellenmiştir",
    timestamp: "2 gün önce",
    isRead: true,
    icon: "document",
    color: "#8B5CF6",
  },
];

export const Notifications = () => {
  const { top } = useSafeAreaInsets();
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const renderNotification = ({ item }: { item: Notification }) => (
    <TouchableOpacity
      onPress={() => markAsRead(item.id)}
      activeOpacity={0.7}
      className="flex-row items-center mx-5 mb-3 p-4 bg-white rounded-xl border border-gray-200"
      style={{
        backgroundColor: item.isRead ? "white" : "#F8F9FE",
        borderColor: item.isRead ? "#E5E7EB" : colors.primaryLight,
      }}
    >
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 12,
          backgroundColor: `${item.color}20`,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 12,
        }}
      >
        <Icon icon={item.icon} size={24} color={item.color} />
      </View>

      <View className="flex-1">
        <Text className="font-semibold text-gray-900" numberOfLines={1}>
          {item.title}
        </Text>
        <Text className="text-sm text-gray-600 mt-1" numberOfLines={2}>
          {item.description}
        </Text>
        <Text className="text-xs text-gray-400 mt-2">{item.timestamp}</Text>
      </View>

      {!item.isRead && (
        <View className="w-2 h-2 rounded-full bg-blue-500 mr-3" />
      )}

      <TouchableOpacity
        onPress={() => deleteNotification(item.id)}
        className="ml-2"
      >
        <Icon icon="close" size={20} color={colors.textLight} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View
      className="flex-1 bg-gray-50"
      style={{ paddingTop: top }}
    >
      {/* Header */}
      <View className="bg-white px-5 py-4 border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-gray-900">
              Bildirimler
            </Text>
            {unreadCount > 0 && (
              <Text className="text-sm text-gray-600 mt-1">
                {unreadCount} okunmamış bildiri
              </Text>
            )}
          </View>
          {unreadCount > 0 && (
            <TouchableOpacity
              onPress={markAllAsRead}
              className="bg-blue-50 px-3 py-2 rounded-lg"
            >
              <Text className="text-blue-600 text-sm font-semibold">
                Hepsini Okundu İşaretle
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Notifications List */}
      {notifications.length > 0 ? (
        <FlatList
          data={notifications}
          renderItem={renderNotification}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingTop: 16,
            paddingBottom: TABBAR_PADDING,
          }}
          scrollEnabled={true}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Icon icon="bell-off" size={48} color={colors.textLight} />
          <Text className="text-gray-600 text-lg font-semibold mt-4">
            Bildirim yok
          </Text>
          <Text className="text-gray-400 text-sm mt-2">
            Yeni bildirimler burada görüntülenecek
          </Text>
        </View>
      )}
    </View>
  );
};
