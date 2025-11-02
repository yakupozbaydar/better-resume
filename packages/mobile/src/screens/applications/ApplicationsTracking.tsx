import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { lightHaptic } from "@/utils/haptics";

export interface Application {
  id: string;
  jobTitle: string;
  company: string;
  status: "pending" | "reviewed" | "interviewed" | "offered" | "rejected";
  appliedDate: string;
  updatedDate: string;
  cvUsed?: string;
  matchScore?: number;
}

export interface ApplicationStats {
  total: number;
  pending: number;
  reviewed: number;
  interviewed: number;
  offered: number;
  rejected: number;
}

// Mock data
const MOCK_APPLICATIONS: Application[] = [
  {
    id: "1",
    jobTitle: "Senior React Native Developer",
    company: "TechCorp",
    status: "interviewed",
    appliedDate: new Date(Date.now() - 604800000).toISOString(),
    updatedDate: new Date(Date.now() - 86400000).toISOString(),
    cvUsed: "React Developer İçin CV",
    matchScore: 92,
  },
  {
    id: "2",
    jobTitle: "UI/UX Designer",
    company: "DesignHub",
    status: "reviewed",
    appliedDate: new Date(Date.now() - 432000000).toISOString(),
    updatedDate: new Date(Date.now() - 172800000).toISOString(),
    cvUsed: "Designer CV",
    matchScore: 78,
  },
  {
    id: "3",
    jobTitle: "Full Stack Developer",
    company: "StartupXYZ",
    status: "pending",
    appliedDate: new Date(Date.now() - 259200000).toISOString(),
    updatedDate: new Date(Date.now() - 259200000).toISOString(),
    cvUsed: "Full Stack CV",
    matchScore: 85,
  },
  {
    id: "4",
    jobTitle: "Backend Engineer",
    company: "CloudServices",
    status: "rejected",
    appliedDate: new Date(Date.now() - 1209600000).toISOString(),
    updatedDate: new Date(Date.now() - 604800000).toISOString(),
    cvUsed: "General CV",
    matchScore: 65,
  },
];

const STATS: ApplicationStats = {
  total: 4,
  pending: 1,
  reviewed: 1,
  interviewed: 1,
  offered: 0,
  rejected: 1,
};

function StatCard({
  label,
  count,
  icon,
  color,
}: {
  label: string;
  count: number;
  icon: string;
  color: string;
}) {
  return (
    <View className="flex-1 bg-white rounded-xl p-4 items-center border border-gray200">
      <View
        style={{ backgroundColor: color + "15" }}
        className="w-12 h-12 rounded-full items-center justify-center mb-3"
      >
        <Icon icon={icon} size={24} color={color} />
      </View>
      <Text className="font-bold text-lg text-textPrimary">{count}</Text>
      <Text className="text-textSecondary text-xs text-center mt-1">
        {label}
      </Text>
    </View>
  );
}

function ApplicationCard({
  app,
  onPress,
}: {
  app: Application;
  onPress: (id: string) => void;
}) {
  const statusConfig = {
    pending: {
      label: "Bekleniyor",
      bg: colors.primaryLight + "15",
      text: colors.primaryLight,
    },
    reviewed: { label: "İncelendi", bg: colors.blue + "15", text: colors.blue },
    interviewed: {
      label: "Görüşüldü",
      bg: colors.primary + "15",
      text: colors.primary,
    },
    offered: {
      label: "Teklif",
      bg: colors.success + "15",
      text: colors.success,
    },
    rejected: {
      label: "Reddedildi",
      bg: colors.error + "15",
      text: colors.error,
    },
  };

  const config = statusConfig[app.status];
  const daysAgo = Math.floor(
    (new Date().getTime() - new Date(app.appliedDate).getTime()) /
      (1000 * 60 * 60 * 24)
  );

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress(app.id)}
      className="bg-white rounded-2xl p-4 mb-3 shadow-sm"
    >
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1">
          <Text className="text-textPrimary font-bold text-base">
            {app.jobTitle}
          </Text>
          <Text className="text-textSecondary text-sm mt-1">{app.company}</Text>
        </View>
        <View
          style={{ backgroundColor: config.bg }}
          className="px-3 py-1 rounded-full"
        >
          <Text
            style={{ color: config.text }}
            className="text-xs font-semibold"
          >
            {config.label}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray200">
        <View className="flex-row items-center gap-1">
          <Icon icon="calendar" size={14} color={colors.gray600} />
          <Text className="text-gray600 text-xs">
            {daysAgo === 0 ? "Bugün" : `${daysAgo} gün önce`}
          </Text>
        </View>
        {app.matchScore && (
          <View className="flex-row items-center gap-1">
            <Icon icon="star" size={14} color={colors.primary} />
            <Text className="text-primary font-semibold text-sm">
              {app.matchScore}%
            </Text>
          </View>
        )}
      </View>

      {app.cvUsed && (
        <View className="flex-row items-center gap-2">
          <Icon icon="document" size={14} color={colors.gray600} />
          <Text className="text-gray600 text-xs flex-1">{app.cvUsed}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

type FilterType =
  | "all"
  | "pending"
  | "reviewed"
  | "interviewed"
  | "offered"
  | "rejected";

export function ApplicationsTracking() {
  const insets = useSafeAreaInsets();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<FilterType>("all");

  const filteredApps =
    selectedFilter === "all"
      ? MOCK_APPLICATIONS
      : MOCK_APPLICATIONS.filter((app) => app.status === selectedFilter);

  const handleAppPress = (appId: string) => {
    lightHaptic();
    router.push(`/applications/${appId}`);
  };

  const handleAddApplication = () => {
    lightHaptic();
    router.push("/applications/add");
  };

  return (
    <View className="flex-1 bg-gray50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-5 pt-4 pb-3 bg-gray50">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-textPrimary text-2xl font-bold">
              Başvurular
            </Text>
            <Text className="text-textSecondary text-sm mt-1">
              {STATS.total} toplam başvuru
            </Text>
          </View>
          <TouchableOpacity
            className="bg-primary rounded-full w-10 h-10 items-center justify-center"
            onPress={handleAddApplication}
          >
            <Icon icon="add" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Stats Grid */}
          <View className="px-5 py-4 gap-3">
            <View className="flex-row gap-3">
              <StatCard
                label="Toplam"
                count={STATS.total}
                icon="briefcase"
                color={colors.primary}
              />
              <StatCard
                label="Bekleniyor"
                count={STATS.pending}
                icon="clock"
                color={colors.primaryLight}
              />
              <StatCard
                label="İncelendi"
                count={STATS.reviewed}
                icon="eye"
                color={colors.blue}
              />
            </View>
            <View className="flex-row gap-3">
              <StatCard
                label="Görüşüldü"
                count={STATS.interviewed}
                icon="people"
                color={colors.primary}
              />
              <StatCard
                label="Teklif"
                count={STATS.offered}
                icon="heart"
                color={colors.success}
              />
              <StatCard
                label="Reddedildi"
                count={STATS.rejected}
                icon="close-circle"
                color={colors.error}
              />
            </View>
          </View>

          <View className="px-5 py-4 gap-3">
            {/* Filters */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="px-5 py-3"
              contentContainerStyle={{ gap: 8 }}
            >
              {[
                { id: "all", label: "Tümü" },
                { id: "pending", label: "Bekleniyor" },
                { id: "reviewed", label: "İncelendi" },
                { id: "interviewed", label: "Görüşüldü" },
                { id: "offered", label: "Teklif" },
                { id: "rejected", label: "Reddedildi" },
              ].map((filter) => (
                <TouchableOpacity
                  key={filter.id}
                  onPress={() => {
                    setSelectedFilter(filter.id as FilterType);
                    lightHaptic();
                  }}
                  className={`px-4 py-2 rounded-full border ${
                    selectedFilter === filter.id
                      ? "bg-primary border-primary"
                      : "bg-white border-gray200"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      selectedFilter === filter.id
                        ? "text-white"
                        : "text-textPrimary"
                    }`}
                  >
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Applications List */}
          <View className="px-5 pb-20">
            {filteredApps.length === 0 ? (
              <View className="items-center py-12">
                <Icon icon="briefcase" size={60} color={colors.gray300} />
                <Text className="text-textPrimary text-lg font-semibold mt-4">
                  Başvuru bulunamadı
                </Text>
                <Text className="text-textSecondary text-sm text-center mt-2">
                  Henüz bu kategoride başvuru yok
                </Text>
              </View>
            ) : (
              filteredApps.map((app) => (
                <ApplicationCard
                  key={app.id}
                  app={app}
                  onPress={handleAppPress}
                />
              ))
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
