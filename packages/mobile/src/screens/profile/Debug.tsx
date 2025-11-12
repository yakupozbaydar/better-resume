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
import { useValue } from "@legendapp/state/react";
import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { lightHaptic } from "@/utils/haptics";
import { useAuth } from "@/hooks/useAuth";
import { httpClient } from "@/services";
import { getToken, authState$ } from "@/store/auth.state";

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

interface Template {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  preview?: string | null;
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

const SAMPLE_JOB_DESCRIPTION = `Senior React Native Developer 

We are looking for a Senior React Native Developer at HangiKredi, which is Turkey's leading platform in the banking products comparison and application category since 2006, constantly renewing itself with its dynamic and financial assistant vision, visited by three out of every four people who conduct online loan research every year.

QUALIFICATIONS

BA Degree in Software Engineer / Computer Programming / A related field or equivalent practical experience
3+ years experience with React Native
Firm grasp of the JavaScript (and TypeScript) language and its nuances, including ES6+ syntax
Strong knowledge of Custom Hooks
Strong knowledge of Bridge and Native Modules
Dependency management with NPM, YARN or other systems
At least 4 apps in production
General knowledge of design patterns
Experience releasing apps in Google Play Store, iOS App Store
Ability to write well-documented, clean and testable code
Familiarity with native build tools, like XCode, Gradle, Android Studio etc.
Core technical skills : JavaScript, React Native, OOP, RESTful API, Ability to write reusable modular and well-performing code
Working experience with Git
Sense of humour and curiosity are always appreciated

RESPONSIBILITIES

Developing mobile applications for iOS and Android platforms using React Native
Creating user-friendly and effective mobile application interfaces in accordance with UI/UX design
Analyzing business requirements and developing technical solutions
Designing efficient and sustainable code following best practices
Testing mobile applications, identifying and fixing errors
Analyzing and optimizing performance issues
Integrating data using web services and API
Collaborating with the backend team to ensure secure and effective data communication`;

export function Debug() {
  const { top } = useSafeAreaInsets();
  const { token } = useAuth();
  const user = useValue(authState$.user);
  const [response, setResponse] = useState<any>(null);
  const [useCustomData, setUseCustomData] = useState(false);
  const [customCVData, setCustomCVData] = useState<CVData>(SAMPLE_CV_DATA);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("modern");
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  // Fetch templates on mount
  React.useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setLoadingTemplates(true);
        const response = await httpClient.get<any>("/cv/templates");
        if (response.data && Array.isArray(response.data)) {
          setTemplates(response.data);
          // Set first template as default
          if (response.data.length > 0) {
            setSelectedTemplate(response.data[0].id);
          }
        }
      } catch (err) {
        console.error("Failed to load templates:", err);
      } finally {
        setLoadingTemplates(false);
      }
    };

    fetchTemplates();
  }, []);

  // Tanstack Query mutation for PDF generation
  const pdfMutation = useMutation({
    mutationFn: async (data: { cvData: CVData; templateId?: string }) => {
      const token = getToken();
      if (token) {
        httpClient.setToken(token);
      }

      console.log("🔍 Sending PDF request:", data);
      const result = await httpClient.post("/cv/generate-pdf", data);

      // httpClient now throws errors directly, result will only be here if success
      return result.data;
    },
    onSuccess: (data) => {
      console.log("✅ PDF generated:", data);
      setResponse({
        status: "success",
        message: "PDF başarıyla oluşturuldu!",
        timestamp: new Date().toISOString(),
        data,
      });
      Alert.alert("Başarılı", "PDF başarıyla oluşturuldu!");
    },
    onError: (error: any) => {
      console.error("❌ PDF Error:", error);
      const errorMsg = error?.message || "Bilinmeyen bir hata oluştu";
      Alert.alert("Hata", errorMsg);
      setResponse({
        status: "error",
        message: errorMsg,
        timestamp: new Date().toISOString(),
      });
    },
  });

  // Tanstack Query mutation for CV optimization
  const optimizeMutation = useMutation({
    mutationFn: async (data: { cvData: CVData; jobDescription: string; templateId?: string }) => {
      const token = getToken();
      if (token) {
        httpClient.setToken(token);
      }

      console.log("🤖 Optimizing CV for job...");
      const result = await httpClient.post("/cv/optimize-for-job", data);
      return result.data;
    },
    onSuccess: (data) => {
      console.log("✅ CV optimized:", data);
      setResponse({
        status: "success",
        message: "CV başarıyla optimize edildi ve PDF oluşturuldu!",
        timestamp: new Date().toISOString(),
        data,
      });
      Alert.alert(
        "Başarılı!",
        `CV optimize edildi!\n\n${data.optimizationSummary || ""}`,
        [
          {
            text: "PDF'i Aç",
            onPress: () => {
              if (data.pdf?.downloadUrl) {
                Share.share({
                  message: `CV PDF: ${data.pdf.downloadUrl}`,
                });
              }
            },
          },
          { text: "Tamam" },
        ]
      );
    },
    onError: (error: any) => {
      console.error("❌ CV Optimization Error:", error);
      const errorMsg = error?.message || "CV optimize edilemedi";
      Alert.alert("Hata", errorMsg);
      setResponse({
        status: "error",
        message: errorMsg,
        timestamp: new Date().toISOString(),
      });
    },
  });

  const handleGeneratePDF = () => {
    if (!useCustomData) {
      Alert.alert("Hata", "Lütfen 'Sample Data Doldur' butonuna basın");
      return;
    }
    pdfMutation.mutate({ cvData: customCVData, templateId: selectedTemplate });
  };

  const handleOptimizeCVForJob = () => {
    if (!useCustomData) {
      Alert.alert("Hata", "Lütfen 'Sample Data Doldur' butonuna basın");
      return;
    }
    optimizeMutation.mutate({
      cvData: customCVData,
      jobDescription: SAMPLE_JOB_DESCRIPTION,
      templateId: selectedTemplate,
    });
  };

  const handleGetCVVersions = async () => {
    try {
      setLoading(true);
      setError(null);

      // Set token if available (for testing without auth)
      const token = getToken();
      if (token) {
        httpClient.setToken(token);
      }

      const response = await httpClient.get<any>("/cv/versions?page=1&limit=10");

      console.log("✅ CV Versions:", response);
      setResponse(response);
    } catch (err: any) {
      const errorMsg =
        err?.error?.message ||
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

      // Set token if available (for testing without auth)
      const token = getToken();
      if (token) {
        httpClient.setToken(token);
      }

      const response = await httpClient.get<any>("/cv/my-cv");

      console.log("✅ My CV:", response);
      setResponse(response);
    } catch (err: any) {
      const errorMsg =
        err?.error?.message ||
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
            disabled={pdfMutation.isPending}
            className="bg-red-50 rounded-lg p-4 flex-row items-center"
            style={{
              borderWidth: 2,
              borderColor: colors.error,
              opacity: pdfMutation.isPending ? 0.6 : 1,
            }}
          >
            {pdfMutation.isPending ? (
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

          <TouchableOpacity
            onPress={handleOptimizeCVForJob}
            disabled={optimizeMutation.isPending}
            className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4 flex-row items-center"
            style={{
              borderWidth: 2,
              borderColor: "#6366f1",
              opacity: optimizeMutation.isPending ? 0.6 : 1,
            }}
          >
            {optimizeMutation.isPending ? (
              <ActivityIndicator color="#6366f1" className="mr-3" />
            ) : (
              <Icon icon="sparkles" size={20} color="#6366f1" className="mr-3" />
            )}
            <View className="flex-1">
              <Text className="font-bold text-gray-900">🤖 İş İlanına Göre Optimize Et</Text>
              <Text className="text-xs text-gray-500 mt-1">
                AI ile CV'yi iş ilanına göre optimize edip PDF oluştur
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

        {/* Template Selection */}
        <View className="bg-indigo-50 rounded-lg p-4 mb-6 border border-indigo-200">
          <Text className="font-semibold text-gray-900 mb-3">
            🎨 PDF Template Seç
          </Text>
          {loadingTemplates ? (
            <View className="flex-row items-center justify-center py-4">
              <ActivityIndicator color={colors.primary} size="small" />
              <Text className="text-gray-600 text-sm ml-2">Şablonlar yükleniyor...</Text>
            </View>
          ) : templates.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="gap-2"
              contentContainerStyle={{ gap: 8 }}
            >
              {templates.map((template) => (
                <TouchableOpacity
                  key={template.id}
                  onPress={() => setSelectedTemplate(template.id)}
                  className={`px-4 py-3 rounded-lg border-2 min-w-[120px] items-center justify-center ${
                    selectedTemplate === template.id
                      ? "bg-indigo-500 border-indigo-600"
                      : "bg-white border-gray-300"
                  }`}
                >
                  <Text
                    className={`font-semibold text-sm ${
                      selectedTemplate === template.id
                        ? "text-white"
                        : "text-gray-900"
                    }`}
                  >
                    {template.name}
                  </Text>
                  <Text
                    className={`text-xs mt-1 ${
                      selectedTemplate === template.id
                        ? "text-indigo-100"
                        : "text-gray-600"
                    }`}
                  >
                    {template.description?.substring(0, 20)}...
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : (
            <Text className="text-gray-600 text-sm">Şablon bulunamadı</Text>
          )}
          {selectedTemplate && (
            <View className="mt-3 pt-3 border-t border-indigo-200">
              <Text className="text-xs text-gray-700">
                <Text className="font-semibold">Seçili Şablon:</Text> {templates.find(t => t.id === selectedTemplate)?.name}
              </Text>
              {templates.find(t => t.id === selectedTemplate)?.description && (
                <Text className="text-xs text-gray-600 mt-1">
                  {templates.find(t => t.id === selectedTemplate)?.description}
                </Text>
              )}
            </View>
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

        {!response ? (
          <View className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <Text className="text-gray-500 text-center">
              Henüz hiçbir response yok
            </Text>
          </View>
        ) : null}

        {response?.status === "error" && (
          <View className="bg-red-50 rounded-lg p-4 border border-red-200 mb-3">
            <View className="flex-row items-start gap-3">
              <Icon icon="exclamation-circle" size={20} color={colors.error} />
              <View className="flex-1">
                <Text className="font-bold text-red-800">Hata</Text>
                <Text className="text-red-700 text-sm mt-1">{response.message}</Text>
              </View>
            </View>
          </View>
        )}

        {response?.status === "success" && (
          <View className="bg-green-50 rounded-lg p-4 border border-green-200">
            <View className="flex-row items-start gap-3 mb-3">
              <Icon icon="check-circle" size={20} color="#10B981" />
              <View className="flex-1">
                <Text className="font-bold text-green-800">
                  {response.message}
                </Text>
                {response.timestamp && (
                  <Text className="text-green-700 text-xs mt-1">
                    {new Date(response.timestamp).toLocaleString("tr-TR")}
                  </Text>
                )}
              </View>
            </View>

            {response.data && (
              <View className="bg-white rounded p-3 mt-3">
                <Text className="text-xs font-mono text-gray-600">
                  {JSON.stringify(response.data, null, 2)}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* API Info Section */}
      <View className="mx-5 mb-6 bg-blue-50 rounded-lg p-4 border border-blue-200">
        <Text className="font-bold text-blue-900 mb-2">ℹ️ API Bilgisi</Text>

        <Text className="text-blue-800 text-xs font-mono font-bold">
          GET /api/v1/cv/templates
        </Text>
        <Text className="text-blue-700 text-xs mt-1 mb-3">
          Kullanılabilir PDF şablonlarını getir (Modern, Classic, Minimal)
        </Text>

        <Text className="text-blue-800 text-xs font-mono font-bold">
          POST /api/v1/cv/generate-pdf
        </Text>
        <Text className="text-blue-700 text-xs mt-1 mb-3">
          Custom CV verisi ile PDF oluştur. Parametreler:
        </Text>
        <Text className="text-blue-700 text-xs font-mono ml-3 mb-3">
          {`{
  "cvData": {...},
  "templateId": "modern" // veya "classic", "minimal"
}`}
        </Text>

        <Text className="text-blue-800 text-xs font-mono font-bold">
          POST /api/v1/cv/optimize-for-job
        </Text>
        <Text className="text-blue-700 text-xs mt-1 mb-2">
          🤖 AI ile CV'yi iş ilanına göre optimize et ve PDF oluştur (Gemini API). Parametreler:
        </Text>
        <Text className="text-blue-700 text-xs font-mono ml-3">
          {`{
  "cvData": {...},
  "jobDescription": "...",
  "templateId": "modern" // optional
}`}
        </Text>
      </View>

      {/* Debug Info */}
      <View className="mx-5 mb-10 bg-gray-100 rounded-lg p-4 border border-gray-300">
        <Text className="font-bold text-gray-900 mb-2">🔧 Debug Bilgisi</Text>
        <Text className="text-gray-700 text-xs font-mono">
          Token: {token ? "✅ Aktif" : "❌ Yok"}
        </Text>
        {token && (
          <Text className="text-gray-600 text-xs font-mono mt-1 break-words">
            {token.substring(0, 30)}...
          </Text>
        )}
        <Text className="text-gray-700 text-xs font-mono mt-2">
          API: http://localhost:3001/api/v1
        </Text>
        <Text className="text-gray-700 text-xs font-mono mt-1">
          User: {user ? user.email || "Bilinmiyor" : "Login Değil"}
        </Text>
      </View>
    </ScrollView>
  );
}
