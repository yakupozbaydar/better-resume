import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { lightHaptic } from "@/utils/haptics";
import { httpClient } from "@/services";
import { getToken } from "@/store/auth.state";

export interface CVData {
  id: string;
  personalInfo?: {
    email: string;
    phone: string;
    location: string;
  };
  summary?: string;
  experience?: Array<{
    company: string;
    position: string;
    duration: string;
  }>;
  education?: Array<{
    school: string;
    degree: string;
    year: string;
  }>;
  skills?: string[];
  completeness: number;
  lastUpdated: string;
}

export interface CVTemplate {
  id: string;
  name: string;
  description: string;
  preview?: string;
  isActive: boolean;
}

export interface CVVersion {
  id: string;
  title: string;
  jobTitle?: string;
  matchScore?: number;
  createdAt: string;
  isFinal: boolean;
}

// Mock data
const MOCK_CV: CVData = {
  id: "1",
  personalInfo: {
    email: "user@example.com",
    phone: "+90 555 123 4567",
    location: "İstanbul, Türkiye",
  },
  summary: "Deneyimli yazılım geliştirici...",
  experience: [
    {
      company: "TechCorp",
      position: "Senior Developer",
      duration: "2020 - Present",
    },
  ],
  education: [
    {
      school: "Istanbul University",
      degree: "Computer Science",
      year: "2018",
    },
  ],
  skills: ["React", "React Native", "TypeScript", "Node.js"],
  completeness: 75,
  lastUpdated: new Date().toISOString(),
};

const MOCK_TEMPLATES: CVTemplate[] = [
  {
    id: "1",
    name: "Modern",
    description: "Temiz ve modern tasarım",
    isActive: true,
  },
  {
    id: "2",
    name: "Klasik",
    description: "Geleneksel profesyonel tasarım",
    isActive: false,
  },
  {
    id: "3",
    name: "Creative",
    description: "Yaratıcı ve göz alıcı tasarım",
    isActive: false,
  },
];

const MOCK_VERSIONS: CVVersion[] = [
  {
    id: "1",
    title: "React Developer İçin CV",
    jobTitle: "Senior React Native Developer",
    matchScore: 92,
    createdAt: new Date().toISOString(),
    isFinal: false,
  },
  {
    id: "2",
    title: "Full Stack Developer İçin CV",
    jobTitle: "Full Stack Developer",
    matchScore: 85,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    isFinal: false,
  },
];

function ProgressBar({ percentage }: { percentage: number }) {
  return (
    <View className="flex-row items-center gap-2">
      <View className="flex-1 h-2 bg-gray200 rounded-full overflow-hidden">
        <View
          style={{
            width: `${percentage}%`,
            backgroundColor: percentage > 75 ? colors.success : colors.primary,
          }}
          className="h-full"
        />
      </View>
      <Text className="text-sm font-semibold text-gray700 w-10">{percentage}%</Text>
    </View>
  );
}

function CVCard({ cv, onPress }: { cv: CVData; onPress: () => void }) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      className="bg-white rounded-2xl p-5 mb-4 shadow-sm"
    >
      <View className="flex-row items-start justify-between mb-4">
        <View>
          <Text className="text-textPrimary font-bold text-lg">Benim CV'lerim</Text>
          <Text className="text-textSecondary text-sm mt-1">
            Son güncelleme: {new Date(cv.lastUpdated).toLocaleDateString("tr-TR")}
          </Text>
        </View>
        <Icon icon="document" size={24} color={colors.primary} />
      </View>

      <View className="mb-4">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-textPrimary font-semibold">Profil Tamamlanması</Text>
          <Text className="text-primary font-bold">{cv.completeness}%</Text>
        </View>
        <ProgressBar percentage={cv.completeness} />
      </View>

      <View className="grid grid-cols-3 gap-3">
        <View className="bg-primaryLight rounded-xl p-3 items-center">
          <Icon icon="briefcase" size={20} color={colors.primary} />
          <Text className="text-xs text-textSecondary mt-2 text-center">
            {cv.experience?.length || 0} İş
          </Text>
        </View>
        <View className="bg-primaryLight rounded-xl p-3 items-center">
          <Icon icon="school" size={20} color={colors.primary} />
          <Text className="text-xs text-textSecondary mt-2 text-center">
            {cv.education?.length || 0} Eğitim
          </Text>
        </View>
        <View className="bg-primaryLight rounded-xl p-3 items-center">
          <Icon icon="star" size={20} color={colors.primary} />
          <Text className="text-xs text-textSecondary mt-2 text-center">
            {cv.skills?.length || 0} Beceri
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function TemplateCard({ template, onSelect }: { template: CVTemplate; onSelect: () => void }) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onSelect}
      className="bg-white rounded-2xl p-4 mb-3 border-2"
      style={{
        borderColor: template.isActive ? colors.primary : colors.gray200,
      }}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-textPrimary font-bold">{template.name}</Text>
          <Text className="text-textSecondary text-sm mt-1">{template.description}</Text>
        </View>
        {template.isActive && (
          <View className="bg-primary rounded-full w-6 h-6 items-center justify-center ml-2">
            <Icon icon="checkmark" size={16} color="white" />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

function VersionCard({ version, onPress }: { version: CVVersion; onPress: () => void }) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      className="bg-white rounded-2xl p-4 mb-3 shadow-sm"
    >
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1">
          <Text className="text-textPrimary font-bold">{version.title}</Text>
          {version.jobTitle && (
            <Text className="text-textSecondary text-sm mt-1">📋 {version.jobTitle}</Text>
          )}
        </View>
        {version.isFinal && (
          <View className="bg-success/15 px-3 py-1 rounded-full">
            <Text className="text-success text-xs font-semibold">Final</Text>
          </View>
        )}
      </View>
      <View className="flex-row items-center justify-between">
        <Text className="text-textSecondary text-xs">
          {new Date(version.createdAt).toLocaleDateString("tr-TR")}
        </Text>
        {version.matchScore && (
          <View className="flex-row items-center gap-1">
            <Icon icon="star" size={14} color={colors.primary} />
            <Text className="text-primary font-semibold text-sm">{version.matchScore}%</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

type TabType = "myCV" | "templates" | "versions";

export function CVManagement() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabType>("myCV");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("modern");

  // Fetch My CV
  const { data: myCV, isLoading: isLoadingCV, refetch: refetchCV } = useQuery({
    queryKey: ["myCV"],
    queryFn: async () => {
      const token = getToken();
      if (token) httpClient.setToken(token);
      const response = await httpClient.get<any>("/cv/my-cv");
      return response.data;
    },
    enabled: activeTab === "myCV",
  });

  // Fetch Templates
  const { data: templates, isLoading: isLoadingTemplates } = useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      const token = getToken();
      if (token) httpClient.setToken(token);
      const response = await httpClient.get<any>("/cv/templates");
      return response.data || [];
    },
    enabled: activeTab === "templates",
  });

  // Fetch CV Versions
  const { data: versionsData, isLoading: isLoadingVersions, refetch: refetchVersions } = useQuery({
    queryKey: ["cvVersions"],
    queryFn: async () => {
      const token = getToken();
      if (token) httpClient.setToken(token);
      const response = await httpClient.get<any>("/cv/versions?page=1&limit=20");
      return response.data;
    },
    enabled: activeTab === "versions",
  });

  const handleEditCV = () => {
    lightHaptic();
    router.push("/(tabs)/cv/edit-cv");
  };

  const handleSelectTemplate = (templateId: string) => {
    lightHaptic();
    setSelectedTemplate(templateId);
    Alert.alert("Başarılı", `${templateId} şablonu seçildi!`);
  };

  const handleGenerateCV = () => {
    lightHaptic();
    router.push("/(tabs)/cv/create-cv");
  };

  const handleViewVersion = (versionId: string) => {
    lightHaptic();
    Alert.alert("CV Versiyonu", `Versiyon ${versionId} görüntüleniyor...`);
  };

  return (
    <View className="flex-1 bg-gray50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
        <Text className="text-2xl font-bold text-gray-900">CV Yönetimi</Text>
      </View>

      {/* Tabs */}
      <View className="flex-row bg-white border-b border-gray200">
        {[
          { id: "myCV", label: "CV'lerim" },
          { id: "templates", label: "Şablonlar" },
          { id: "versions", label: "Sürümler" },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.id}
            onPress={() => {
              setActiveTab(tab.id as TabType);
              lightHaptic();
            }}
            className={`flex-1 py-4 border-b-2 items-center ${
              activeTab === tab.id
                ? "border-primary"
                : "border-transparent"
            }`}
          >
            <Text
              className={`font-semibold ${
                activeTab === tab.id
                  ? "text-primary"
                  : "text-textSecondary"
              }`}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      {(isLoadingCV || isLoadingTemplates || isLoadingVersions) ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-textSecondary mt-3">Yükleniyor...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{
            padding: 20,
            paddingBottom: TABBAR_PADDING,
          }}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === "myCV" && (
            <View>
              {myCV ? (
                <CVCard cv={{
                  ...MOCK_CV,
                  ...myCV,
                  id: myCV.id || "1",
                  completeness: Math.round((myCV.experience?.length || 0) * 20 + (myCV.education?.length || 0) * 20 + (myCV.skills?.length || 0) * 5),
                  lastUpdated: myCV.updatedAt || myCV.createdAt || new Date().toISOString(),
                }} onPress={handleEditCV} />
              ) : (
                <View className="bg-yellow-50 rounded-2xl p-5 mb-4 border border-yellow-200">
                  <Text className="text-yellow-800 font-semibold">Henüz CV oluşturmadınız</Text>
                  <Text className="text-yellow-700 text-sm mt-2">
                    Başlamak için aşağıdaki butonları kullanın
                  </Text>
                </View>
              )}
              <TouchableOpacity
                onPress={handleEditCV}
                className="bg-primary rounded-xl py-3 mb-3 items-center flex-row justify-center"
              >
                <Icon icon="edit" size={20} color="white" />
                <Text className="text-white font-semibold ml-2">CV'mi Düzenle</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleGenerateCV}
                className="bg-blue-500 rounded-xl py-3 items-center flex-row justify-center"
              >
                <Icon icon="lightning" size={20} color="white" />
                <Text className="text-white font-semibold ml-2">İş için CV Oluştur</Text>
              </TouchableOpacity>
            </View>
          )}

          {activeTab === "templates" && (
            <View>
              <Text className="text-textPrimary font-semibold text-lg mb-2">
                CV Şablonlarını Seçin
              </Text>
              <Text className="text-textSecondary text-sm mb-4">
                PDF oluşturulurken kullanılacak şablonu seçin
              </Text>
              {templates && templates.length > 0 ? (
                templates.map((template: any) => (
                  <TemplateCard
                    key={template.id}
                    template={{
                      ...template,
                      isActive: template.id === selectedTemplate
                    }}
                    onSelect={() => handleSelectTemplate(template.id)}
                  />
                ))
              ) : (
                <View className="items-center py-12">
                  <Icon icon="document" size={48} color={colors.gray300} />
                  <Text className="text-textSecondary text-sm mt-4">
                    Şablon bulunamadı
                  </Text>
                </View>
              )}
            </View>
          )}

          {activeTab === "versions" && (
            <View>
              <Text className="text-textPrimary font-semibold text-lg mb-2">
                CV Sürümleri
              </Text>
              <Text className="text-textSecondary text-sm mb-4">
                Farklı iş ilanları için oluşturduğunuz CV versiyonları
              </Text>
              {versionsData?.cvVersions && versionsData.cvVersions.length > 0 ? (
                versionsData.cvVersions.map((version: any) => (
                  <VersionCard
                    key={version.id}
                    version={{
                      id: version.id,
                      title: version.title,
                      jobTitle: version.jobListing?.title,
                      matchScore: version.matchScore,
                      createdAt: version.createdAt,
                      isFinal: false,
                    }}
                    onPress={() => handleViewVersion(version.id)}
                  />
                ))
              ) : (
                <View className="items-center py-12 bg-white rounded-2xl">
                  <Icon icon="document" size={48} color={colors.gray300} />
                  <Text className="text-textSecondary text-sm mt-4">
                    Henüz CV sürümü yok
                  </Text>
                  <Text className="text-textSecondary text-xs mt-2 text-center px-8">
                    İş ilanı için CV oluşturduğunuzda burada görünecek
                  </Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}
