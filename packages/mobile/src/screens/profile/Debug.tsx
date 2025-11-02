import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Share,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { lightHaptic } from "@/utils/haptics";
import { useAuth } from "@/hooks/useAuth";
import { apiClient } from "@/api/client";

interface CVData {
  personalInfo?: {
    full_name?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedin?: string;
  };
  summary?: string;
  experience?: Array<{
    title: string;
    company: string;
    location?: string;
    start_date?: string;
    end_date?: string | null;
    description?: string;
    achievements?: string[];
  }>;
  education?: Array<{
    degree: string;
    institution: string;
    location?: string;
    start_date?: string;
    end_date?: string;
  }>;
  skills?: Array<{
    name: string;
    category?: string;
  }>;
}

const SAMPLE_CV_DATA: CVData = {
  personalInfo: {
    full_name: "Ahmet Yılmaz",
    email: "ahmet@example.com",
    phone: "+90 (555) 123-4567",
    location: "İstanbul, Türkiye",
    linkedin: "linkedin.com/in/ahmetyilmaz",
  },
  summary:
    "5+ yıl deneyime sahip Full Stack Developer. Modern teknolojiler ve best practices'e odaklanmış yazılım geliştirme konusunda uzman.",
  experience: [
    {
      title: "Senior Full Stack Developer",
      company: "Tech Innovation Co.",
      location: "İstanbul",
      start_date: "2022-01-15",
      end_date: null,
      description: "Mobil ve web uygulamaları geliştirme",
      achievements: [
        "React ve React Native projelerinde liderlik",
        "Takımın teknik mimarısını yönetme",
      ],
    },
    {
      title: "Full Stack Developer",
      company: "Digital Solutions",
      location: "İstanbul",
      start_date: "2020-06-01",
      end_date: "2022-01-01",
      description: "E-commerce platformu geliştirme",
      achievements: [
        "Node.js backend API'leri oluşturma",
        "PostgreSQL veritabanı tasarımı",
      ],
    },
  ],
  education: [
    {
      degree: "Bilgisayar Mühendisliği (Lisans)",
      institution: "İstanbul Teknik Üniversitesi",
      location: "İstanbul",
      start_date: "2018-09-01",
      end_date: "2022-06-01",
    },
  ],
  skills: [
    { name: "JavaScript", category: "Programlama" },
    { name: "React", category: "Frontend" },
    { name: "React Native", category: "Frontend" },
    { name: "Node.js", category: "Backend" },
    { name: "TypeScript", category: "Programlama" },
    { name: "PostgreSQL", category: "Database" },
    { name: "Docker", category: "DevOps" },
  ],
};

export function Debug() {
  const { top } = useSafeAreaInsets();
  const { accessToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [useCustomData, setUseCustomData] = useState(false);
  const [customCVData, setCustomCVData] = useState<CVData>(SAMPLE_CV_DATA);

  const handleGeneratePDF = async () => {
    try {
      setLoading(true);
      setError(null);
      setResponse(null);

      const payload = useCustomData
        ? { cvData: customCVData }
        : {};

      console.log("🔍 PDF Generation Request:", payload);

      const response = await apiClient.post(
        "/cv/generate-pdf",
        payload
      );

      console.log("✅ PDF Generated successfully");
      setResponse({
        status: "success",
        message: "PDF başarıyla oluşturuldu!",
        timestamp: new Date().toISOString(),
      });

      Alert.alert(
        "Başarılı",
        "PDF başarıyla oluşturuldu ve indirilmeye hazır!"
      );
    } catch (err: any) {
      console.error("❌ PDF Generation Error:", err);
      const errorMsg =
        err.response?.data?.message ||
        err.message ||
        "Bilinmeyen bir hata oluştu";
      setError(errorMsg);
      Alert.alert("Hata", errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGetCVVersions = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.get("/cv/versions?page=1&limit=10");

      console.log("✅ CV Versions:", response.data);
      setResponse(response.data);
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message ||
        err.message ||
        "Bilinmeyen bir hata oluştu";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGetMyCV = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.get("/cv/my-cv");

      console.log("✅ My CV:", response.data);
      setResponse(response.data);
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message ||
        err.message ||
        "Bilinmeyen bir hata oluştu";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleFillSampleData = () => {
    setUseCustomData(true);
    setCustomCVData(SAMPLE_CV_DATA);
    lightHaptic();
    Alert.alert("Başarılı", "Sample veriler dolduruldu!");
  };

  const handleClearResponse = () => {
    setResponse(null);
    setError(null);
  };

  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{ paddingBottom: TABBAR_PADDING }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        style={{
          paddingTop: top + 20,
          paddingHorizontal: 20,
          paddingBottom: 20,
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          className="mb-4"
          style={{ width: 40 }}
        >
          <Icon icon="chevron-left" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-gray-900">🐛 Debug & Test</Text>
        <Text className="text-gray-500 font-medium mt-2">
          Feature test ve API debugging
        </Text>
      </View>

      {/* CV/PDF Test Section */}
      <View className="mx-5 mt-6">
        <Text className="text-lg font-bold text-gray-900 mb-4">
          📄 CV & PDF Generation
        </Text>

        {/* Test Buttons */}
        <View className="gap-3 mb-6">
          <TouchableOpacity
            onPress={handleGetMyCV}
            disabled={loading}
            className="bg-blue-50 rounded-lg p-4 flex-row items-center"
            style={{
              borderWidth: 1,
              borderColor: colors.primary,
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? (
              <ActivityIndicator color={colors.primary} className="mr-3" />
            ) : (
              <Icon icon="document" size={20} color={colors.primary} className="mr-3" />
            )}
            <View className="flex-1">
              <Text className="font-semibold text-gray-900">My CV Getir</Text>
              <Text className="text-xs text-gray-500 mt-1">
                Kullanıcının mevcut CV verilerini al
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleGetCVVersions}
            disabled={loading}
            className="bg-green-50 rounded-lg p-4 flex-row items-center"
            style={{
              borderWidth: 1,
              borderColor: "#10B981",
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? (
              <ActivityIndicator color="#10B981" className="mr-3" />
            ) : (
              <Icon icon="collection" size={20} color="#10B981" className="mr-3" />
            )}
            <View className="flex-1">
              <Text className="font-semibold text-gray-900">CV Versions Getir</Text>
              <Text className="text-xs text-gray-500 mt-1">
                Tüm CV versiyonlarını listele
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleFillSampleData}
            className="bg-purple-50 rounded-lg p-4 flex-row items-center"
            style={{ borderWidth: 1, borderColor: "#A855F7" }}
          >
            <Icon icon="star" size={20} color="#A855F7" className="mr-3" />
            <View className="flex-1">
              <Text className="font-semibold text-gray-900">Sample Data Doldur</Text>
              <Text className="text-xs text-gray-500 mt-1">
                Test için örnek CV verilerini kullan
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleGeneratePDF}
            disabled={loading}
            className="bg-red-50 rounded-lg p-4 flex-row items-center"
            style={{
              borderWidth: 2,
              borderColor: colors.error,
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? (
              <ActivityIndicator color={colors.error} className="mr-3" />
            ) : (
              <Icon icon="document-arrow-down" size={20} color={colors.error} className="mr-3" />
            )}
            <View className="flex-1">
              <Text className="font-bold text-gray-900">PDF Oluştur</Text>
              <Text className="text-xs text-gray-500 mt-1">
                CV'den PDF dosyası oluştur (İndir)
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Custom Data Option */}
        <View className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-200">
          <Text className="font-semibold text-gray-900 mb-3">
            📝 Özel Veri Kullan
          </Text>
          <View className="flex-row items-center gap-2 mb-3">
            <TouchableOpacity
              onPress={() => setUseCustomData(!useCustomData)}
              className={`w-6 h-6 rounded border-2 items-center justify-center ${
                useCustomData ? "bg-blue-500 border-blue-500" : "border-gray-300"
              }`}
            >
              {useCustomData && (
                <Icon icon="check" size={14} color="white" />
              )}
            </TouchableOpacity>
            <Text className="text-gray-700 font-medium">
              Özel CV verisi ile PDF oluştur
            </Text>
          </View>
          {useCustomData && (
            <TextInput
              multiline
              value={JSON.stringify(customCVData, null, 2)}
              onChangeText={(text) => {
                try {
                  setCustomCVData(JSON.parse(text));
                } catch (e) {
                  // Invalid JSON, ignore
                }
              }}
              className="bg-white rounded p-3 text-xs font-mono border border-gray-300 h-32"
              editable
              scrollEnabled
            />
          )}
        </View>
      </View>

      {/* Response Section */}
      <View className="mx-5 mb-6">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-lg font-bold text-gray-900">📊 Response</Text>
          {(response || error) && (
            <TouchableOpacity onPress={handleClearResponse}>
              <Text className="text-blue-500 font-semibold text-sm">Temizle</Text>
            </TouchableOpacity>
          )}
        </View>

        {!response && !error ? (
          <View className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <Text className="text-gray-500 text-center">
              Henüz hiçbir response yok
            </Text>
          </View>
        ) : null}

        {error && (
          <View className="bg-red-50 rounded-lg p-4 border border-red-200 mb-3">
            <View className="flex-row items-start gap-3">
              <Icon icon="exclamation-circle" size={20} color={colors.error} />
              <View className="flex-1">
                <Text className="font-bold text-red-800">Hata</Text>
                <Text className="text-red-700 text-sm mt-1">{error}</Text>
              </View>
            </View>
          </View>
        )}

        {response && (
          <View className="bg-green-50 rounded-lg p-4 border border-green-200">
            <View className="flex-row items-start gap-3 mb-3">
              <Icon icon="check-circle" size={20} color="#10B981" />
              <View className="flex-1">
                <Text className="font-bold text-green-800">
                  {response.message || "Başarılı"}
                </Text>
                {response.timestamp && (
                  <Text className="text-green-700 text-xs mt-1">
                    {new Date(response.timestamp).toLocaleString("tr-TR")}
                  </Text>
                )}
              </View>
            </View>

            {Object.keys(response).length > 2 && (
              <View className="bg-white rounded p-3 mt-3">
                <Text className="text-xs font-mono text-gray-600">
                  {JSON.stringify(response, null, 2)}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* API Info Section */}
      <View className="mx-5 mb-6 bg-blue-50 rounded-lg p-4 border border-blue-200">
        <Text className="font-bold text-blue-900 mb-2">ℹ️ API Bilgisi</Text>
        <Text className="text-blue-800 text-xs font-mono">
          POST /api/v1/cv/generate-pdf
        </Text>
        <Text className="text-blue-700 text-xs mt-2">
          Custom CV verisi ile PDF oluştur veya mevcut CV'den direkt PDF indir.
        </Text>
      </View>

      {/* Debug Info */}
      <View className="mx-5 mb-10 bg-gray-100 rounded-lg p-4 border border-gray-300">
        <Text className="font-bold text-gray-900 mb-2">🔧 Debug Bilgisi</Text>
        <Text className="text-gray-700 text-xs font-mono">
          Token: {accessToken ? "✅ Aktif" : "❌ Yok"}
        </Text>
        <Text className="text-gray-700 text-xs font-mono mt-1">
          API: http://localhost:5000/api/v1
        </Text>
      </View>
    </ScrollView>
  );
}
