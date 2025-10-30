import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import * as Clipboard from "expo-clipboard";
import { Icon } from "@/components/Icon";
import { Button } from "@/components/Button";
import { colors } from "@/style/colors";
import { TOP_PADDING } from "@/style/constants";

// Dummy assessment data based on PDF structure
const DUMMY_ASSESSMENT = {
  reportId: "b661b3a5-f1c4-4756-bfba-0edd2222cd8b",
  generatedAt: "16 Ekim 2025, 15:42",
  patientInfo: {
    name: "Ahmet Yılmaz",
    age: 28,
    gender: "Erkek",
    medicalConditions: "Yok",
    currentMedications: "Yok",
    allergies: "Yok",
  },
  chiefComplaints: [
    "Diş ağrısı",
    "Şişlik",
  ],
  visualFindings: "Görüntüde hastanın alt dişleri görülmektedir. Alt sağ bölge sorunlu alan olarak gözükmektedir. Alt dişler çevresindeki dişeti dokularında, özellikle hastanın sağ tarafında görünür bir iltihaplanma var. Çoğu dişin varlığı ve kısmen sürmüş veya gömülü bir alt sağ yirmi yaş dişi (diş 32) görülmektedir. Dişler genel olarak iyi durumdadır, bu açıdan belirgin çürükler veya büyük dolgular görülmemektedir.",
  affectedTeeth: ["Diş #32 (Alt sağ yirmi yaş dişi)"],
  riskAssessment: {
    level: "Orta",
    levelColor: colors.warning,
    description: "Hasta şişlik, kötü tat ve sıcak-soğuk uyaranlara karşı semptomların tetiklenmesi gibi belirtiler yaşıyor. Son 1-3 gün içinde başlayan ve şiddeti 5 olan semptomlar, gömülü yirmi yaş dişi ile ilgili aktif iltihaplanma ve potansiyel enfeksiyonu göstermektedir.",
  },
  urgency: {
    text: "24-48 saat içinde",
    color: colors.warning,
  },
  possibleConditions: [
    {
      name: "Gömülü alt sağ yirmi yaş dişi ile ilişkili perikoronit",
      confidence: 85,
    },
    {
      name: "Gömülü alt sağ yirmi yaş dişi",
      confidence: 95,
    },
  ],
  recommendedActions: [
    "Alt sağ bölgenin kapsamlı klinik muayenesi, palpasyon ve sondlama dahil",
    "Gömülü yirmi yaş dişinin pozisyonunu ve angülasyonunu değerlendirmek için radyografik inceleme (Panoramik röntgen veya CBCT)",
    "Enfeksiyon olasılığını değerlendirin ve antibiyotik tedavisi gerekliliğine karar verin",
    "Çekim karmaşıksa oral cerraha sevk düşünün",
  ],
  possibleTreatments: [
    "Gömülü yirmi yaş dişinin çekimi",
    "Diş kısmen sürmüşse ve perikoronit operkulumla sınırlıysa operkulektomi",
    "Enfeksiyonu yönetmek için antibiyotik tedavisi",
    "Analjeziklerle (NSAİİ veya parasetamol) ağrı yönetimi",
  ],
  preventiveMeasures: [
    "Yirmi yaş dişi bölgesi dahil mükemmel ağız hijyeni sürdürün",
    "Bakteri yükünü azaltmak için düzenli klorheksidin gargara kullanımı",
    "Tekrarlayan perikoronit oluşursa yirmi yaş dişi çekimini düşünün",
  ],
  educationalInfo: "Gömülü yirmi yaş dişi, ağza tam olarak sürmesi engellenen bir diştir. Perikoronit, kısmen sürmüş bir dişin etrafındaki yumuşak dokuların iltihaplanmasıdır ve genellikle gömülü yirmi yaş dişleriyle ilişkilidir. Semptomlar ağrı, şişlik, kötü tat ve ağzı açmada zorluk içerebilir. Tedavi edilmeyen enfeksiyonlar yüzün ve boynun diğer bölgelerine yayılabilir.",
  warningSymptoms: [
    "Yutma veya nefes almada zorluk (ciddi enfeksiyon belirtileri)",
    "Yüksek ateş",
    "Şiddetli trismus (ağzı açmada zorluk)",
    "Görme değişiklikleri",
  ],
};

export const DummyAssessmentResults = () => {
  const { top, bottom } = useSafeAreaInsets();

  const handleBookAppointment = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/(tabs)/clinics");
  };

  const handleGoHome = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.replace("/(tabs)");
  };

  const handleCopyReportId = async () => {
    try {
      await Clipboard.setStringAsync(DUMMY_ASSESSMENT.reportId);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Kopyalandı", "Rapor numarası panoya kopyalandı");
    } catch (error) {
      console.error("Copy failed:", error);
      Alert.alert("Hata", "Rapor numarası kopyalanamadı");
    }
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header with gradient */}
      <LinearGradient
        colors={["#5B23CB", "#7C3AED"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingTop: top + TOP_PADDING, paddingBottom: 24 }}
      >
        <View className="px-6">
          <View className="flex-row items-center justify-between mb-4">
            <TouchableOpacity
              onPress={() => router.replace("/")}
              className="w-10 h-10 rounded-full bg-white/20 items-center justify-center"
            >
              <Icon icon="chevron-left" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-white text-xl font-bold">Değerlendirme Raporu</Text>
            <View className="w-10" />
          </View>

          {/* Report Info */}
          <View className="bg-white/10 rounded-2xl p-4 backdrop-blur-xl">
            <Text className="text-white/80 text-xs mb-1">Rapor Tarihi</Text>
            <Text className="text-white text-sm font-semibold mb-3">
              {DUMMY_ASSESSMENT.generatedAt}
            </Text>
            <Text className="text-white/80 text-xs mb-1">Rapor No</Text>
            <View className="flex-row items-center justify-between">
              <Text className="text-white text-xs font-mono flex-1 mr-2">
                {DUMMY_ASSESSMENT.reportId}
              </Text>
              <TouchableOpacity
                onPress={handleCopyReportId}
                className="w-8 h-8 rounded-full bg-white/20 items-center justify-center"
                activeOpacity={0.7}
              >
                <Icon icon="copy" size={16} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 24,
          paddingBottom: bottom + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Patient Information */}
        <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
          <View className="flex-row items-center mb-4">
            <View className="w-10 h-10 rounded-full bg-primaryLight items-center justify-center mr-3">
              <Icon icon="information-circle" size={20} color={colors.primary} />
            </View>
            <Text className="text-textPrimary text-lg font-bold flex-1">
              Hasta Bilgileri
            </Text>
          </View>
          <View className="space-y-2">
            <InfoRow label="İsim" value={DUMMY_ASSESSMENT.patientInfo.name} />
            <InfoRow label="Yaş" value={DUMMY_ASSESSMENT.patientInfo.age.toString()} />
            <InfoRow label="Cinsiyet" value={DUMMY_ASSESSMENT.patientInfo.gender} />
            <InfoRow label="Tıbbi Durumlar" value={DUMMY_ASSESSMENT.patientInfo.medicalConditions} />
            <InfoRow label="İlaçlar" value={DUMMY_ASSESSMENT.patientInfo.currentMedications} />
            <InfoRow label="Alerjiler" value={DUMMY_ASSESSMENT.patientInfo.allergies} />
          </View>
        </View>

        {/* Chief Complaints */}
        <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
          <View className="flex-row items-center mb-3">
            <View className="w-10 h-10 rounded-full bg-error/10 items-center justify-center mr-3">
              <Icon icon="finger-print" size={20} color={colors.error} />
            </View>
            <Text className="text-textPrimary text-lg font-bold flex-1">
              Ana Şikayetler
            </Text>
          </View>
          <View className="flex-row flex-wrap gap-2">
            {DUMMY_ASSESSMENT.chiefComplaints.map((complaint, index) => (
              <View key={index} className="bg-error/10 rounded-full px-3 py-2">
                <Text className="text-error text-sm font-medium">{complaint}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Visual Findings */}
        <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
          <View className="flex-row items-center mb-3">
            <View className="w-10 h-10 rounded-full bg-primaryLight items-center justify-center mr-3">
              <Icon icon="eye" size={20} color={colors.primary} />
            </View>
            <Text className="text-textPrimary text-lg font-bold flex-1">
              Görsel Bulgular
            </Text>
          </View>
          <Text className="text-textSecondary text-base leading-6">
            {DUMMY_ASSESSMENT.visualFindings}
          </Text>
        </View>

        {/* Affected Teeth */}
        <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
          <View className="flex-row items-center mb-3">
            <View className="w-10 h-10 rounded-full bg-warning/10 items-center justify-center mr-3">
              <Icon icon="eye" size={20} color={colors.warning} />
            </View>
            <Text className="text-textPrimary text-lg font-bold flex-1">
              Etkilenen Dişler
            </Text>
          </View>
          {DUMMY_ASSESSMENT.affectedTeeth.map((tooth, index) => (
            <View key={index} className="flex-row items-center mb-2 last:mb-0">
              <View className="w-2 h-2 rounded-full bg-warning mr-3" />
              <Text className="text-textPrimary text-base">{tooth}</Text>
            </View>
          ))}
        </View>

        {/* Risk Assessment */}
        <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center flex-1">
              <View className="w-10 h-10 rounded-full bg-warning/10 items-center justify-center mr-3">
                <Icon icon="beaker" size={20} color={colors.warning} />
              </View>
              <Text className="text-textPrimary text-lg font-bold">
                Risk Değerlendirmesi
              </Text>
            </View>
            <View
              className="px-4 py-2 rounded-full"
              style={{ backgroundColor: DUMMY_ASSESSMENT.riskAssessment.levelColor }}
            >
              <Text className="text-white font-semibold">
                {DUMMY_ASSESSMENT.riskAssessment.level}
              </Text>
            </View>
          </View>
          <Text className="text-textSecondary text-base leading-6">
            {DUMMY_ASSESSMENT.riskAssessment.description}
          </Text>
        </View>

        {/* Urgency */}
        <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1">
              <View className="w-10 h-10 rounded-full bg-error/10 items-center justify-center mr-3">
                <Icon icon="clock" size={20} color={colors.error} />
              </View>
              <Text className="text-textPrimary text-lg font-bold">
                Aciliyet
              </Text>
            </View>
            <View
              className="px-4 py-2 rounded-full"
              style={{ backgroundColor: DUMMY_ASSESSMENT.urgency.color }}
            >
              <Text className="text-white font-semibold">
                {DUMMY_ASSESSMENT.urgency.text}
              </Text>
            </View>
          </View>
        </View>

        {/* Possible Conditions */}
        <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
          <View className="flex-row items-center mb-3">
            <View className="w-10 h-10 rounded-full bg-info/10 items-center justify-center mr-3">
              <Icon icon="percent-badge" size={20} color={colors.info} />
            </View>
            <Text className="text-textPrimary text-lg font-bold flex-1">
              Olası Durumlar
            </Text>
          </View>
          {DUMMY_ASSESSMENT.possibleConditions.map((condition, index) => (
            <View key={index} className="mb-3 last:mb-0">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-textPrimary text-base flex-1 mr-3">
                  {condition.name}
                </Text>
                <Text className="text-primary font-semibold">
                  %{condition.confidence}
                </Text>
              </View>
              <View className="h-2 bg-gray200 rounded-full overflow-hidden">
                <View
                  className="h-full bg-primary"
                  style={{ width: `${condition.confidence}%` }}
                />
              </View>
            </View>
          ))}
        </View>

        {/* Recommended Actions */}
        <SectionWithList
          icon="heart"
          title="Önerilen İşlemler"
          items={DUMMY_ASSESSMENT.recommendedActions}
          iconColor={colors.success}
          iconBg="bg-success/10"
        />

        {/* Possible Treatments */}
        <SectionWithList
          icon="heart"
          title="Olası Tedaviler"
          items={DUMMY_ASSESSMENT.possibleTreatments}
          iconColor={colors.primary}
          iconBg="bg-primaryLight"
        />

        {/* Preventive Measures */}
        <SectionWithList
          icon="heart"
          title="Koruyucu Önlemler"
          items={DUMMY_ASSESSMENT.preventiveMeasures}
          iconColor={colors.success}
          iconBg="bg-success/10"
        />

        {/* Educational Information */}
        <View className="bg-info/10 border border-info rounded-2xl p-5 mb-4">
          <View className="flex-row items-center mb-3">
            <Icon icon="book-open" size={20} color={colors.info} style={{ marginRight: 12 }} />
            <Text className="text-info text-lg font-bold">Bilgilendirme</Text>
          </View>
          <Text className="text-textSecondary text-base leading-6">
            {DUMMY_ASSESSMENT.educationalInfo}
          </Text>
        </View>

        {/* Warning Symptoms */}
        <View className="bg-error/10 border border-error rounded-2xl p-5 mb-4">
          <View className="flex-row items-center mb-3">
            <Icon
              icon="alert-octagon"
              size={20}
              color={colors.error}
              style={{ marginRight: 12 }}
            />
            <Text className="text-error text-lg font-bold">Uyarı Belirtileri</Text>
          </View>
          <Text className="text-error font-semibold mb-3">
            Aşağıdaki belirtilerden herhangi birini yaşıyorsanız DERHAL tıbbi yardım alın:
          </Text>
          {DUMMY_ASSESSMENT.warningSymptoms.map((symptom, index) => (
            <View key={index} className="flex-row items-start mb-2 last:mb-0">
              <View className="w-2 h-2 rounded-full bg-error mr-3 mt-2" />
              <Text className="text-error text-base flex-1">{symptom}</Text>
            </View>
          ))}
        </View>

        {/* Important Notice */}
        <View className="bg-warning/10 border border-warning rounded-2xl p-5 mb-6">
          <View className="flex-row items-start">
            <Icon
              icon="info"
              size={20}
              color={colors.warning}
              style={{ marginRight: 12, marginTop: 2 }}
            />
            <View className="flex-1">
              <Text className="text-warning font-bold mb-2">Önemli Uyarı</Text>
              <Text className="text-textSecondary text-sm leading-5">
                Bu yapay zeka tarafından oluşturulan rapor yalnızca bilgilendirme amaçlıdır ve tıbbi
                teşhis teşkil etmez. Profesyonel diş hekimi muayenesi ve tedavisinin yerine geçmez.
                Doğru teşhis ve uygun tedavi için her zaman kalifiye bir diş hekimine danışın. Şiddetli
                ağrı, şişlik veya diğer acil semptomlar yaşıyorsanız, derhal diş hekimi veya tıbbi
                bakım alın.
              </Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="gap-3 mb-4">
          <Button
            title="Randevu Oluştur"
            variant="primary"
            onPress={handleBookAppointment}
          />
          <TouchableOpacity
            onPress={handleGoHome}
            className="py-4 items-center"
            activeOpacity={0.7}
          >
            <Text className="text-primary font-semibold">Ana Sayfaya Dön</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

// Helper Components
const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <View className="flex-row py-2 border-b border-gray200 last:border-b-0">
    <Text className="text-textSecondary text-sm w-32">{label}:</Text>
    <Text className="text-textPrimary text-sm font-medium flex-1">{value}</Text>
  </View>
);

const SectionWithList = ({
  icon,
  title,
  items,
  iconColor,
  iconBg,
}: {
  icon: string;
  title: string;
  items: string[];
  iconColor: string;
  iconBg: string;
}) => (
  <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
    <View className="flex-row items-center mb-3">
      <View className={`w-10 h-10 rounded-full ${iconBg} items-center justify-center mr-3`}>
        <Icon icon={icon} size={20} color={iconColor} />
      </View>
      <Text className="text-textPrimary text-lg font-bold flex-1">{title}</Text>
    </View>
    {items.map((item, index) => (
      <View key={index} className="flex-row items-start mb-3 last:mb-0">
        <View
          className="w-6 h-6 rounded-full items-center justify-center mr-3 mt-0.5"
          style={{ backgroundColor: iconColor }}
        >
          <Text className="text-white text-xs font-bold">{index + 1}</Text>
        </View>
        <Text className="text-textSecondary text-base leading-6 flex-1">{item}</Text>
      </View>
    ))}
  </View>
);
