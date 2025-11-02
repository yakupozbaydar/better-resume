import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { lightHaptic } from "@/utils/haptics";

export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  jobType: "full-time" | "part-time" | "contract" | "temporary";
  workModel: "remote" | "on-site" | "hybrid";
  salaryRange?: string;
  status: "open" | "viewed" | "applied" | "closed";
  isAnalyzed: boolean;
  createdAt: string;
}

// Mock data - Backend'den gelecek
const MOCK_JOBS: JobListing[] = [
  {
    id: "1",
    title: "Senior React Native Developer",
    company: "TechCorp",
    location: "İstanbul, Türkiye",
    jobType: "full-time",
    workModel: "hybrid",
    salaryRange: "$80,000 - $120,000",
    status: "open",
    isAnalyzed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "UI/UX Designer",
    company: "DesignHub",
    location: "Remote",
    jobType: "full-time",
    workModel: "remote",
    salaryRange: "$60,000 - $90,000",
    status: "viewed",
    isAnalyzed: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "3",
    title: "Full Stack Developer",
    company: "StartupXYZ",
    location: "Ankara, Türkiye",
    jobType: "full-time",
    workModel: "on-site",
    salaryRange: "$50,000 - $80,000",
    status: "open",
    isAnalyzed: false,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

interface JobCardProps {
  job: JobListing;
  onPress: (id: string) => void;
}

function JobCard({ job, onPress }: JobCardProps) {
  const statusColors = {
    open: { bg: colors.success + "15", text: colors.success },
    viewed: { bg: colors.blue + "15", text: colors.blue },
    applied: { bg: colors.primary + "15", text: colors.primary },
    closed: { bg: colors.gray300, text: colors.gray700 },
  };

  const workModelIcon = {
    remote: "location-outline",
    "on-site": "business",
    hybrid: "layers-outline",
  };

  const jobTypeText = {
    "full-time": "Tam Zamanlı",
    "part-time": "Yarı Zamanlı",
    contract: "Kontrat",
    temporary: "Geçici",
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress(job.id)}
      className="bg-white rounded-2xl p-4 mb-3 shadow-sm"
    >
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <Text className="text-textPrimary font-bold text-base">
            {job.title}
          </Text>
          <Text className="text-textSecondary text-sm mt-1">{job.company}</Text>
        </View>
        <View
          style={{
            backgroundColor: statusColors[job.status].bg,
          }}
          className="px-3 py-1 rounded-full"
        >
          <Text
            style={{ color: statusColors[job.status].text }}
            className="text-xs font-semibold"
          >
            {job.status === "open"
              ? "Açık"
              : job.status === "viewed"
                ? "Görüldü"
                : job.status === "applied"
                  ? "Başvuruldu"
                  : "Kapandı"}
          </Text>
        </View>
      </View>

      <View className="flex-row flex-wrap gap-2 mb-3">
        <View className="flex-row items-center bg-gray100 rounded-full px-3 py-1">
          <Icon icon="briefcase" size={12} color={colors.gray700} />
          <Text className="text-xs text-gray700 ml-1">
            {jobTypeText[job.jobType]}
          </Text>
        </View>
        <View className="flex-row items-center bg-gray100 rounded-full px-3 py-1">
          <Icon
            icon={workModelIcon[job.workModel]}
            size={12}
            color={colors.gray700}
          />
          <Text className="text-xs text-gray700 ml-1">
            {job.workModel === "remote"
              ? "Uzaktan"
              : job.workModel === "on-site"
                ? "Ofiste"
                : "Hibrit"}
          </Text>
        </View>
      </View>

      <View className="flex-row justify-between items-end">
        <View>
          <Text className="text-gray600 text-xs mb-1">Konum</Text>
          <View className="flex-row items-center">
            <Icon icon="map-pin" size={14} color={colors.gray600} />
            <Text className="text-gray700 text-sm ml-1">{job.location}</Text>
          </View>
        </View>
        {job.salaryRange && (
          <View>
            <Text className="text-gray600 text-xs mb-1">Maaş</Text>
            <Text className="text-primary font-semibold text-sm">
              {job.salaryRange}
            </Text>
          </View>
        )}
      </View>

      {job.isAnalyzed && (
        <View className="mt-3 pt-3 border-t border-gray200 flex-row items-center">
          <Icon icon="checkmark-circle" size={14} color={colors.success} />
          <Text className="text-success text-xs ml-1 font-medium">
            Analiz Yapıldı
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export function JobsList() {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [jobs, setJobs] = useState<JobListing[]>(MOCK_JOBS);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "open" | "analyzed"
  >("all");

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase());

    if (selectedFilter === "open") {
      return matchesSearch && job.status === "open";
    } else if (selectedFilter === "analyzed") {
      return matchesSearch && job.isAnalyzed;
    }

    return matchesSearch;
  });

  const handleJobPress = (jobId: string) => {
    lightHaptic();
    router.push(`/(tabs)/jobs/${jobId}`);
  };

  const handleAddJob = () => {
    lightHaptic();
    router.push("/(tabs)/jobs/add-job");
  };

  return (
    <View className="flex-1 bg-gray50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-5 pt-4 pb-3 bg-gray50">
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="text-textPrimary text-2xl font-bold">
              İş İlanları
            </Text>
            <Text className="text-textSecondary text-sm mt-1">
              {jobs.length} iş ilanı
            </Text>
          </View>
          <TouchableOpacity
            className="bg-primary rounded-full w-10 h-10 items-center justify-center"
            onPress={handleAddJob}
          >
            <Icon icon="add" size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center">
          <View className="flex-1 bg-white rounded-xl px-4 py-3 flex-row items-center border border-gray200">
            <Icon icon="magnifying-glass" size={20} color={colors.gray600} />
            <TextInput
              className="flex-1 ml-3 text-textPrimary text-sm"
              placeholder="İş ve şirket ara..."
              placeholderTextColor={colors.textLight}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>
      </View>

      {/* Filters */}
      <View className="px-5 py-4 gap-3">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="bg-white"
          contentContainerStyle={{ gap: 8 }}
        >
          {[
            { id: "all", label: "Tümü" },
            { id: "open", label: "Açık" },
            { id: "analyzed", label: "Analiz Yapılanlar" },
          ].map((filter) => (
            <TouchableOpacity
              key={filter.id}
              onPress={() => {
                setSelectedFilter(filter.id as any);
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

      {/* Jobs List */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-textSecondary mt-4">Yükleniyor...</Text>
        </View>
      ) : filteredJobs.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Icon icon="briefcase" size={60} color={colors.gray300} />
          <Text className="text-textPrimary text-lg font-semibold mt-4">
            İş ilanı bulunamadı
          </Text>
          <Text className="text-textSecondary text-sm text-center mt-2">
            {searchQuery
              ? "Arama kriterlerinize uygun iş ilanı yok"
              : "Yeni bir iş ilanı ekleyerek başlayın"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredJobs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <JobCard job={item} onPress={handleJobPress} />
          )}
          contentContainerStyle={{
            padding: 20,
            paddingBottom: TABBAR_PADDING,
          }}
          scrollEnabled
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
