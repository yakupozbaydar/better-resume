import { useQuery, useQueryClient } from "@tanstack/react-query";
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity, Alert } from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { userService, queryKeys, appointmentService, clinicService, clinicDoctorService } from "@/services";
import { Ionicons } from "@expo/vector-icons";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { lightHaptic } from "@/utils/haptics";
import { router } from "expo-router";
import { getProfileAvatar } from "@/utils/image";
import { useLogout } from "@/hooks/useAuth";
import { useState } from "react";

export function Profile() {
  const insets = useSafeAreaInsets();
  const logout = useLogout();
  const queryClient = useQueryClient();
  const [isCreatingData, setIsCreatingData] = useState(false);

  const { data: userData, isLoading } = useQuery({
    queryKey: queryKeys.user.current,
    queryFn: async () => {
      const response = await userService.getCurrent();
      return response.data || null;
    },
  });

  const user = userData || null;

  // Debug fonksiyonları - sadece development modunda
  const createDummyAppointment = async () => {
    try {
      setIsCreatingData(true);
      
      // Önce bir klinik bul veya oluştur
      const clinicsResponse = await clinicService.getAll();
      let clinicId = clinicsResponse.data?.[0]?.id;

      if (!clinicId) {
        // Klinik yoksa dummy klinik oluştur
        const newClinic = await clinicService.create({
          name: "Demo Diş Kliniği",
          slug: "demo-dis-klinigi",
          email: "demo@clinic.com",
          phone: "+90 555 123 4567",
          address: "İstanbul, Türkiye",
          country: "Türkiye",
          description: "Demo klinik",
          status: "approved",
          ConsultationPrice: 500,
          Star: 4.5,
        });
        clinicId = newClinic.data?.id;
      }

      if (clinicId) {
        // Dummy randevu oluştur
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);

        await appointmentService.create({
          clinicId,
          date: tomorrow.toISOString().split('T')[0], // "2025-10-17"
          time: "14:00",
          status: "confirmed",
          notes: "Genel Muayene (Demo)",
        } as any);

        // Cache'i yenile
        queryClient.invalidateQueries({ queryKey: queryKeys.appointment.all });
        queryClient.invalidateQueries({ queryKey: ["clinics"] });
        
        Alert.alert("Başarılı ✅", "Dummy randevu oluşturuldu! Home sayfasını kontrol edin.");
      }
    } catch (error: any) {
      console.error("[Debug] Create appointment error:", error);
      const is429 = error?.response?.status === 429;
      Alert.alert(
        "Hata", 
        is429 
          ? "Rate limit! Lütfen birkaç saniye bekleyip tekrar deneyin." 
          : "Randevu oluşturulurken hata oluştu"
      );
    } finally {
      setIsCreatingData(false);
    }
  };

  const createDummyClinic = async () => {
    try {
      setIsCreatingData(true);
      
      const randomNum = Math.floor(Math.random() * 1000);
      await clinicService.create({
        name: `Demo Klinik ${randomNum}`,
        slug: `demo-klinik-${randomNum}`,
        email: `demo${randomNum}@clinic.com`,
        phone: `+90 555 ${randomNum} 0000`,
        address: "İstanbul, Kadıköy",
        country: "Türkiye",
        description: "Demo amaçlı oluşturulmuş klinik",
        status: "approved",
        ConsultationPrice: Math.floor(Math.random() * 500) + 300,
        Star: Math.random() * 2 + 3, // 3-5 arası
      });

      // Cache'i yenile
      queryClient.invalidateQueries({ queryKey: ["clinics"] });
      
      Alert.alert("Başarılı ✅", "Dummy klinik oluşturuldu! Home sayfasını kontrol edin.");
    } catch (error: any) {
      console.error("[Debug] Create clinic error:", error);
      const is429 = error?.response?.status === 429;
      Alert.alert(
        "Hata", 
        is429 
          ? "Rate limit! Lütfen birkaç saniye bekleyip tekrar deneyin." 
          : "Klinik oluşturulurken hata oluştu"
      );
    } finally {
      setIsCreatingData(false);
    }
  };

  const createDummyDoctor = async () => {
    try {
      setIsCreatingData(true);
      
      // Önce bir klinik bul
      const clinicsResponse = await clinicService.getAll();
      const clinicId = clinicsResponse.data?.[0]?.id;

      if (!clinicId) {
        Alert.alert("Hata ⚠️", "Önce bir klinik oluşturun!");
        setIsCreatingData(false);
        return;
      }

      const randomNum = Math.floor(Math.random() * 1000);
      const names = ["Ahmet", "Mehmet", "Ayşe", "Fatma", "Ali"];
      const surnames = ["Yılmaz", "Kaya", "Demir", "Şahin", "Çelik"];
      const specialties = ["Ortodonti", "İmplant", "Estetik Diş Hekimliği", "Endodonti", "Pedodonti"];

      await clinicDoctorService.create({
        clinicId,
        name: `Dr. ${names[randomNum % names.length]} ${surnames[randomNum % surnames.length]}`,
        specialty: specialties[randomNum % specialties.length],
        isActive: true,
        description: "Deneyimli diş hekimi",
      });

      // Cache'i yenile
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
      
      Alert.alert("Başarılı ✅", "Dummy doktor oluşturuldu! Home sayfasını kontrol edin.");
    } catch (error: any) {
      console.error("[Debug] Create doctor error:", error);
      const is429 = error?.response?.status === 429;
      Alert.alert(
        "Hata", 
        is429 
          ? "Rate limit! Lütfen birkaç saniye bekleyip tekrar deneyin." 
          : "Doktor oluşturulurken hata oluştu"
      );
    } finally {
      setIsCreatingData(false);
    }
  };

  const createBulkDummyData = async () => {
    Alert.alert(
      "Toplu Veri Oluştur",
      "Bu işlem 2 klinik, 3 doktor ve 2 randevu oluşturacak. Rate limiting nedeniyle ~20 saniye sürebilir.",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Oluştur",
          onPress: async () => {
            setIsCreatingData(true);
            try {
              // 2 Klinik oluştur (yavaş)
              await createDummyClinic();
              await new Promise((resolve) => setTimeout(resolve, 2000));
              await createDummyClinic();
              
              // 3 Doktor oluştur (yavaş)
              await new Promise((resolve) => setTimeout(resolve, 2000));
              await createDummyDoctor();
              await new Promise((resolve) => setTimeout(resolve, 2000));
              await createDummyDoctor();
              await new Promise((resolve) => setTimeout(resolve, 2000));
              await createDummyDoctor();
              
              // 2 Randevu oluştur (yavaş)
              await new Promise((resolve) => setTimeout(resolve, 2000));
              await createDummyAppointment();
              await new Promise((resolve) => setTimeout(resolve, 2000));
              await createDummyAppointment();

              // Tüm cache'leri temizle
              queryClient.invalidateQueries();
              
              Alert.alert("Tamamlandı! 🎉", "Tüm dummy veriler başarıyla oluşturuldu. Home sayfasını kontrol edin!");
            } catch (error: any) {
              console.error("[Debug] Bulk create error:", error);
              const errorMsg = error?.response?.data || error?.message || "Bilinmeyen hata";
              Alert.alert(
                "Hata", 
                `Bazı veriler oluşturulurken hata oluştu: ${errorMsg}\n\nRate limit hatası alıyorsanız birkaç saniye bekleyip tekrar deneyin.`
              );
            } finally {
              setIsCreatingData(false);
            }
          },
        },
      ]
    );
  };

  const menuItems = [
    {
      icon: "person-outline",
      title: "Kişisel Bilgiler",
      subtitle: "Ad, soyad, e-posta bilgilerinizi düzenleyin",
      route: "/personal-info",
    },
    {
      icon: "shield-checkmark-outline",
      title: "Sigorta Bilgileri",
      subtitle: "Sigorta bilgilerinizi yönetin",
      route: null,
    },
    {
      icon: "people-outline",
      title: "Bağımlılar",
      subtitle: "Aile üyelerinizi ekleyin ve yönetin",
      route: null,
    },
    {
      icon: "heart-outline",
      title: "Favoriler",
      subtitle: "Favori klinik ve doktorlarınız",
      route: null,
    },
    {
      icon: "notifications-outline",
      title: "Bildirimler",
      subtitle: "Bildirim tercihlerinizi ayarlayın",
      route: "/notifications",
    },
    {
      icon: "settings-outline",
      title: "Ayarlar",
      subtitle: "Uygulama ayarlarını düzenleyin",
      route: null,
    },
    {
      icon: "help-circle-outline",
      title: "Yardım & Destek",
      subtitle: "SSS ve destek talepleri",
      route: null,
    },
  ];

  return (
    <View className="flex-1 bg-gray50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-6 py-4 bg-gray50">
        <Text className="text-textPrimary text-2xl font-bold">Profil</Text>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: TABBAR_PADDING }}>
        {/* User Info Card */}
        {isLoading ? (
          <View className="mx-6 mt-6 bg-white rounded-2xl p-6 items-center shadow-sm">
            <ActivityIndicator size="large" color={colors.primary} />
            <Text className="text-textSecondary mt-4">Profil yükleniyor...</Text>
          </View>
        ) : (
          <View className="mx-6 mt-6 bg-primary rounded-2xl p-6 mb-6 shadow-md">
            <View className="items-center"> 
              <View className="rounded-full w-24 h-24 overflow-hidden bg-white/20 mb-4">
                <Image
                  source={{ uri: getProfileAvatar(user?.id || "") }}
                  style={{ width: "100%", height: "100%" }}
                  contentFit="cover"
                  transition={200}
                />
              </View>
              <Text className="text-white text-2xl font-bold">
                {user?.fullName || ""}
              </Text>
              <Text className="text-white/80 text-base mt-1">{user?.email || ""}</Text>
              {user?.phone && (
                <View className="flex-row items-center mt-2">
                  <Icon icon="phone" size={14} color="white" />
                  <Text className="text-white/80 text-sm ml-2">{user.phone}</Text>
                </View>
              )}

              <TouchableOpacity
                className="bg-white/20 px-6 py-2 rounded-full mt-4"
                onPress={() => {
                  lightHaptic();
                }}
                activeOpacity={0.7}
              >
                <Text className="text-white font-semibold">Profili Düzenle</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Menu Items */}
        <View className="px-6 pb-6">
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              className="bg-white rounded-2xl p-4 mb-3 flex-row items-center shadow-sm"
              onPress={() => {
                lightHaptic();
                if (item.route) {
                  router.push(item.route as any);
                }
              }}
              activeOpacity={0.7}
            >
              <View className="bg-primaryLight rounded-full w-12 h-12 items-center justify-center">
                <Ionicons name={item.icon as any} size={24} color={colors.primary} />
              </View>
              <View className="flex-1 ml-4">
                <Text className="text-textPrimary font-semibold text-base">{item.title}</Text>
                <Text className="text-textSecondary text-sm mt-1">{item.subtitle}</Text>
              </View>
              <Icon icon="chevron-right" size={20} color={colors.gray400} />
            </TouchableOpacity>
          ))}

          {/* Debug Panel - Sadece Development Modunda */}
          {__DEV__ && (
            <View className="mt-6 mb-4">
              <View className="bg-yellow-500/10 rounded-2xl p-4 mb-3 border-2 border-yellow-500/30">
                <View className="flex-row items-center mb-3">
                  <Ionicons name="bug-outline" size={24} color="#EAB308" />
                  <Text className="text-yellow-600 font-bold text-lg ml-2">
                    Debug Panel (Sadece Development)
                  </Text>
                </View>
                <Text className="text-yellow-700 text-sm mb-2">
                  Test için dummy veri oluşturun
                </Text>
                <Text className="text-yellow-600 text-xs mb-4 italic">
                  ⚠️ Backend rate limit var, istekler arasında 2sn bekleyin
                </Text>

                {/* Toplu Veri Oluştur */}
                <TouchableOpacity
                  className="bg-yellow-500 rounded-xl p-3 mb-3 flex-row items-center justify-center"
                  onPress={createBulkDummyData}
                  disabled={isCreatingData}
                  activeOpacity={0.7}
                >
                  <Ionicons name="flash" size={20} color="white" />
                  <Text className="text-white font-semibold ml-2">
                    {isCreatingData ? "Oluşturuluyor... ⏳" : "Toplu Veri Oluştur"}
                  </Text>
                </TouchableOpacity>

                {/* Tek Tek Butonlar */}
                <View className="flex-row gap-2 mb-2">
                  <TouchableOpacity
                    className="flex-1 bg-blue-500 rounded-xl p-3 items-center"
                    onPress={createDummyAppointment}
                    disabled={isCreatingData}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="calendar" size={18} color="white" />
                    <Text className="text-white font-medium text-xs mt-1">Randevu</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    className="flex-1 bg-green-500 rounded-xl p-3 items-center"
                    onPress={createDummyClinic}
                    disabled={isCreatingData}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="business" size={18} color="white" />
                    <Text className="text-white font-medium text-xs mt-1">Klinik</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    className="flex-1 bg-purple-500 rounded-xl p-3 items-center"
                    onPress={createDummyDoctor}
                    disabled={isCreatingData}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="person" size={18} color="white" />
                    <Text className="text-white font-medium text-xs mt-1">Doktor</Text>
                  </TouchableOpacity>
                </View>

                <Text className="text-yellow-600 text-xs text-center mt-2">
                  Bu panel sadece geliştirme ortamında görünür
                </Text>
              </View>
            </View>
          )}

          {/* Logout Button */}
          <TouchableOpacity
            className="bg-error/10 rounded-2xl p-4 mt-4 flex-row items-center justify-center shadow-sm"
            onPress={() => {
              lightHaptic();
              logout();
            }}
            activeOpacity={0.7}
          >
            <Icon icon="log-out" size={24} color={colors.error} />
            <Text className="text-error font-semibold text-base ml-3">Çıkış Yap</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
