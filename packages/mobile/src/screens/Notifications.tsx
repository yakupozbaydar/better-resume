import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { lightHaptic } from "@/utils/haptics";

interface Notification {
  id: string;
  type: "appointment" | "reminder" | "system" | "info";
  title: string;
  message: string;
  time: string;
  isRead: boolean;
  icon: string;
}

const mockNotifications: Notification[] = [
  {
    id: "1",
    type: "appointment",
    title: "Appointment Confirmed",
    message: "Your appointment with Dr. Jane Cooper has been confirmed for tomorrow at 10:00 AM",
    time: "2 hours ago",
    isRead: false,
    icon: "calendar",
  },
  {
    id: "2",
    type: "reminder",
    title: "Appointment Reminder",
    message: "Don't forget your dental checkup with Dr. Robert Fox today at 2:00 PM",
    time: "5 hours ago",
    isRead: false,
    icon: "clock",
  },
  {
    id: "3",
    type: "system",
    title: "Profile Updated",
    message: "Your profile information has been successfully updated",
    time: "1 day ago",
    isRead: true,
    icon: "check-circle",
  },
  {
    id: "4",
    type: "info",
    title: "New Doctor Available",
    message: "Dr. Sarah Miller has joined our network. Book an appointment now!",
    time: "2 days ago",
    isRead: true,
    icon: "info",
  },
  {
    id: "5",
    type: "appointment",
    title: "Appointment Cancelled",
    message: "Your appointment scheduled for Jan 25 has been cancelled by the clinic",
    time: "3 days ago",
    isRead: true,
    icon: "x-circle",
  },
];

export function Notifications() {
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState(mockNotifications);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getNotificationColor = (type: Notification["type"]) => {
    switch (type) {
      case "appointment":
        return { bg: "bg-primaryLight", icon: colors.primary };
      case "reminder":
        return { bg: "bg-warning/10", icon: colors.warning };
      case "system":
        return { bg: "bg-success/10", icon: colors.success };
      case "info":
        return { bg: "bg-info/10", icon: colors.info };
      default:
        return { bg: "bg-gray100", icon: colors.gray500 };
    }
  };

  const handleMarkAsRead = (id: string) => {
    lightHaptic();
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllAsRead = () => {
    lightHaptic();
    setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
  };

  const handleClearAll = () => {
    lightHaptic();
    setNotifications([]);
  };

  return (
    <View className="flex-1 bg-gray50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-6 py-4 bg-gray50">
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center">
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
              Notifications
            </Text>
            {unreadCount > 0 && (
              <View className="bg-primary rounded-full w-6 h-6 items-center justify-center ml-2">
                <Text className="text-white text-xs font-bold">
                  {unreadCount}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Action Buttons */}
        {notifications.length > 0 && (
          <View className="flex-row gap-2 mt-4">
            {unreadCount > 0 && (
              <TouchableOpacity
                onPress={handleMarkAllAsRead}
                className="flex-1 bg-primaryLight rounded-xl py-2.5 items-center"
                activeOpacity={0.7}
              >
                <Text className="text-primary text-sm font-semibold">
                  Mark All Read
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={handleClearAll}
              className="flex-1 bg-gray100 rounded-xl py-2.5 items-center"
              activeOpacity={0.7}
            >
              <Text className="text-gray700 text-sm font-semibold">
                Clear All
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: TABBAR_PADDING }}
      >
        {notifications.length === 0 ? (
          <View className="flex-1 items-center justify-center py-20">
            <View className="w-20 h-20 rounded-full bg-gray100 items-center justify-center mb-4">
              <Icon icon="bell" size={40} color={colors.gray400} />
            </View>
            <Text className="text-textPrimary text-lg font-bold mb-2">
              No Notifications
            </Text>
            <Text className="text-textSecondary text-sm text-center">
              You're all caught up! Check back later for new notifications.
            </Text>
          </View>
        ) : (
          <View className="py-2">
            {notifications.map((notification) => {
              const colorScheme = getNotificationColor(notification.type);

              return (
                <TouchableOpacity
                  key={notification.id}
                  onPress={() => handleMarkAsRead(notification.id)}
                  activeOpacity={0.7}
                  className={`
                    rounded-2xl p-4 mb-3 flex-row
                    ${notification.isRead ? "bg-white" : "bg-white"}
                  `}
                  style={{
                    shadowColor: colors.gray900,
                    shadowOffset: {
                      width: 0,
                      height: notification.isRead ? 1 : 2,
                    },
                    shadowOpacity: notification.isRead ? 0.05 : 0.08,
                    shadowRadius: notification.isRead ? 2 : 4,
                    elevation: notification.isRead ? 1 : 2,
                  }}
                >
                  {/* Icon */}
                  <View
                    className={`w-12 h-12 rounded-full ${colorScheme.bg} items-center justify-center mr-4`}
                  >
                    <Icon
                      icon={notification.icon as any}
                      size={24}
                      color={colorScheme.icon}
                    />
                  </View>

                  {/* Content */}
                  <View className="flex-1">
                    <View className="flex-row items-start justify-between mb-1">
                      <Text
                        className={`
                          text-base font-bold flex-1
                          ${notification.isRead ? "text-textSecondary" : "text-textPrimary"}
                        `}
                      >
                        {notification.title}
                      </Text>
                      {!notification.isRead && (
                        <View className="w-2 h-2 rounded-full bg-primary ml-2 mt-1.5" />
                      )}
                    </View>

                    <Text
                      className={`
                        text-sm mb-2
                        ${notification.isRead ? "text-textLight" : "text-textSecondary"}
                      `}
                      numberOfLines={2}
                    >
                      {notification.message}
                    </Text>

                    <View className="flex-row items-center">
                      <Icon
                        icon="clock"
                        size={12}
                        color={colors.gray400}
                      />
                      <Text className="text-textLight text-xs ml-1">
                        {notification.time}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
