import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { lightHaptic } from "@/utils/haptics";
import { useAuth } from "@/hooks/useAuth";

interface DashboardStats {
  totalJobs: number;
  analyzedJobs: number;
  applications: number;
  cvVersion: number;
}

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  action: () => void;
}

interface RecentJob {
  id: string;
  title: string;
  company: string;
  isNew: boolean;
  isAnalyzed: boolean;
}

// Mock data
const MOCK_STATS: DashboardStats = {
  totalJobs: 8,
  analyzedJobs: 5,
  applications: 3,
  cvVersion: 2,
};

const RECENT_JOBS: RecentJob[] = [
  {
    id: "1",
    title: "Senior React Developer",
    company: "TechCorp",
    isNew: true,
    isAnalyzed: false,
  },
  {
    id: "2",
    title: "Full Stack Engineer",
    company: "StartupXYZ",
    isNew: false,
    isAnalyzed: true,
  },
  {
    id: "3",
    title: "Mobile Developer",
    company: "AppStudio",
    isNew: true,
    isAnalyzed: false,
  },
];

function StatBox({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray200">
      <View
        style={{ backgroundColor: color + "15" }}
        className="w-10 h-10 rounded-full items-center justify-center mb-3"
      >
        <Icon icon={icon} size={20} color={color} />
      </View>
      <Text className="text-gray600 text-xs font-medium mb-1">{label}</Text>
      <Text className="text-textPrimary text-2xl font-bold">{value}</Text>
    </View>
  );
}

function QuickActionCard({
  action,
}: {
  action: QuickAction;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={action.action}
      className="flex-1 rounded-2xl p-4 items-center justify-center mx-1"
      style={{ backgroundColor: action.color + "15" }}
    >
      <View
        style={{ backgroundColor: action.color + "25" }}
        className="w-12 h-12 rounded-full items-center justify-center mb-2"
      >
        <Icon icon={action.icon} size={20} color={action.color} />
      </View>
      <Text
        className="text-xs font-semibold text-center"
        style={{ color: action.color }}
      >
        {action.title}
      </Text>
    </TouchableOpacity>
  );
}

function RecentJobCard({ job, onPress }: { job: RecentJob; onPress: (id: string) => void }) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress(job.id)}
      className="bg-white rounded-xl p-3 mb-2 flex-row items-center justify-between border border-gray200"
    >
      <View className="flex-1">
        <View className="flex-row items-center gap-2 mb-1">
          <Text className="text-textPrimary font-semibold text-sm">{job.title}</Text>
          {job.isNew && (
            <View className="bg-blue-500 rounded-full px-2 py-0.5">
              <Text className="text-white text-xs font-bold">YENİ</Text>
            </View>
          )}
        </View>
        <Text className="text-textSecondary text-xs">{job.company}</Text>
      </View>
      {job.isAnalyzed && (
        <View className="flex-row items-center gap-1">
          <Icon icon="checkmark-circle" size={16} color={colors.success} />
        </View>
      )}
      <Icon icon="chevron-right" size={16} color={colors.gray400} />
    </TouchableOpacity>
  );
}

export function Dashboard() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const quickActions: QuickAction[] = [
    {
      id: "1",
      title: "İş Ekle",
      description: "Yeni iş ilanı ekle",
      icon: "add-circle",
      color: colors.primary,
      action: () => {
        lightHaptic();
        router.push("/(tabs)/jobs/add-job");
      },
    },
    {
      id: "2",
      title: "CV Düzenle",
      description: "CV'nizi güncelle",
      icon: "edit",
      color: colors.blue,
      action: () => {
        lightHaptic();
        router.push("/(tabs)/cv/edit-cv");
      },
    },
    {
      id: "3",
      title: "Analiz Et",
      description: "İş ilanını analiz et",
      icon: "lightning",
      color: colors.yellow,
      action: () => {
        lightHaptic();
        router.push("/(tabs)/jobs");
      },
    },
    {
      id: "4",
      title: "Başvuruları Gör",
      description: "Başvuru durumunu kontrol et",
      icon: "briefcase",
      color: colors.success,
      action: () => {
        lightHaptic();
        router.push("/(tabs)/applications");
      },
    },
  ];

  const handleJobPress = (jobId: string) => {
    lightHaptic();
    router.push(`/(tabs)/jobs/${jobId}`);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <View className="flex-1 bg-gray50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-5 pt-4 pb-4 bg-white border-b border-gray200">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-textSecondary text-sm">Hoş geldiniz,</Text>
            <Text className="text-textPrimary text-2xl font-bold mt-1">
              {user?.fullName?.split(" ")[0] || "Kullanıcı"}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              lightHaptic();
              router.push("/notifications");
            }}
            className="relative"
          >
            <View className="bg-gray100 rounded-full w-10 h-10 items-center justify-center">
              <Icon icon="bell" size={20} color={colors.gray700} />
            </View>
            <View className="absolute top-0 right-0 bg-error rounded-full w-2 h-2" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: TABBAR_PADDING,
        }}
        onScroll={({ nativeEvent }) => {
          // Pull to refresh logic can be added here
        }}
      >
        {/* Stats Grid */}
        <View className="px-5 pt-4 pb-4">
          <View className="gap-3">
            <View className="flex-row gap-3">
              <StatBox
                icon="briefcase"
                label="İş İlanları"
                value={MOCK_STATS.totalJobs}
                color={colors.primary}
              />
              <StatBox
                icon="lightning"
                label="Analiz Yapılan"
                value={MOCK_STATS.analyzedJobs}
                color={colors.yellow}
              />
            </View>
            <View className="flex-row gap-3">
              <StatBox
                icon="checkbox-marked"
                label="Başvurular"
                value={MOCK_STATS.applications}
                color={colors.success}
              />
              <StatBox
                icon="document"
                label="CV Sürümleri"
                value={MOCK_STATS.cvVersion}
                color={colors.blue}
              />
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View className="px-2 py-4">
          <Text className="text-textPrimary font-bold text-base px-3 mb-3">
            Hızlı İşlemler
          </Text>
          <View className="flex-row">
            {quickActions.map((action) => (
              <QuickActionCard key={action.id} action={action} />
            ))}
          </View>
        </View>

        {/* Recent Jobs Section */}
        <View className="px-5 py-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-textPrimary font-bold text-base">Son İş İlanları</Text>
            <TouchableOpacity
              onPress={() => {
                lightHaptic();
                router.push("/(tabs)/jobs");
              }}
            >
              <Text className="text-primary text-sm font-medium">Tümünü Gör</Text>
            </TouchableOpacity>
          </View>
          {RECENT_JOBS.map((job) => (
            <RecentJobCard key={job.id} job={job} onPress={handleJobPress} />
          ))}
        </View>

        {/* Recommendations Section */}
        <View className="px-5 py-4 bg-white mx-5 rounded-2xl mb-4">
          <View className="flex-row items-center gap-3 mb-3">
            <View className="bg-primaryLight rounded-full w-10 h-10 items-center justify-center">
              <Icon icon="lightbulb" size={20} color={colors.primary} />
            </View>
            <View>
              <Text className="text-textPrimary font-bold">Öneriler</Text>
              <Text className="text-textSecondary text-xs">
                CV'nizi 2 iş için optimize edebilirsiniz
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/cv/create-cv")}
            className="bg-primary rounded-xl py-2 items-center"
          >
            <Text className="text-white font-semibold text-sm">CV Optimizasyon Önerisini Gör</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
