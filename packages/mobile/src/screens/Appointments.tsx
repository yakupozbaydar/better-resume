import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { View, Text, ScrollView, TouchableOpacity, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { queryKeys, type Appointment } from "@/services";
import { Ionicons } from "@expo/vector-icons";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { AppointmentCardSkeleton } from "@/components/home/SkeletonCard";
import { colors } from "@/style/colors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// DUMMY DATA - Remove when backend is ready
const DUMMY_APPOINTMENTS: Appointment[] = [
  {
    id: "apt-001",
    userId: "user-001",
    clinicId: "clinic-001",
    doctorId: "doc-001",
    date: "2025-10-18",
    time: "14:30",
    scheduledAt: "2025-10-18T14:30:00.000Z",
    notes: "Diş temizliği",
    status: "confirmed",
    createdAt: "2025-10-10T10:00:00.000Z",
    clinic: {
      id: "clinic-001",
      name: "Dentaş Diş Kliniği",
      slug: "dentas-dis-klinigi",
      email: "info@dentas.com",
      phone: "+90 212 555 0001",
      address: "Nişantaşı, Teşvikiye Cad. No:15, Şişli/İstanbul",
      country: "Turkey",
      description: "Modern ekipman ve uzman kadroyla hizmet veren diş kliniği",
      Star: 4.8,
      status: "approved",
      createdAt: "2024-01-01T00:00:00.000Z",
    },
    doctor: {
      id: "doc-001",
      clinicId: "clinic-001",
      name: "Ayşe Yılmaz",
      specialty: "Genel Diş Hekimliği",
      isActive: true,
      createdAt: "2024-01-01T00:00:00.000Z",
    },
  },
  {
    id: "apt-002",
    userId: "user-001",
    clinicId: "clinic-002",
    doctorId: "doc-002",
    date: "2025-10-20",
    time: "10:00",
    scheduledAt: "2025-10-20T10:00:00.000Z",
    notes: "Kanal tedavisi kontrolü",
    status: "confirmed",
    createdAt: "2025-10-12T15:30:00.000Z",
    clinic: {
      id: "clinic-002",
      name: "Smile Estetik Diş",
      slug: "smile-estetik-dis",
      email: "info@smile.com",
      phone: "+90 216 555 0002",
      address: "Bağdat Cad. No:324, Kadıköy/İstanbul",
      country: "Turkey",
      description: "Estetik diş hekimliği ve protez uzmanı",
      Star: 4.6,
      status: "approved",
      createdAt: "2024-02-01T00:00:00.000Z",
    },
    doctor: {
      id: "doc-002",
      clinicId: "clinic-002",
      name: "Mehmet Demir",
      specialty: "Endodonti",
      isActive: true,
      createdAt: "2024-02-01T00:00:00.000Z",
    },
  },
  {
    id: "apt-003",
    userId: "user-001",
    clinicId: "clinic-003",
    date: "2025-10-25",
    time: "16:00",
    scheduledAt: "2025-10-25T16:00:00.000Z",
    notes: "Beyazlatma işlemi",
    status: "pending",
    createdAt: "2025-10-14T09:20:00.000Z",
    clinic: {
      id: "clinic-003",
      name: "Dental Care Center",
      slug: "dental-care-center",
      email: "info@dentalcare.com",
      phone: "+90 212 555 0003",
      address: "Levent, Büyükdere Cad. No:201, Şişli/İstanbul",
      country: "Turkey",
      description: "Tam donanımlı diş sağlığı merkezi",
      Star: 4.9,
      status: "approved",
      createdAt: "2024-03-01T00:00:00.000Z",
    },
  },
  {
    id: "apt-004",
    userId: "user-001",
    clinicId: "clinic-004",
    doctorId: "doc-004",
    date: "2025-09-15",
    time: "11:00",
    scheduledAt: "2025-09-15T11:00:00.000Z",
    notes: "Dolgu işlemi",
    status: "completed",
    createdAt: "2025-09-01T13:00:00.000Z",
    clinic: {
      id: "clinic-004",
      name: "Optimum Diş Sağlığı",
      slug: "optimum-dis-sagligi",
      email: "info@optimum.com",
      phone: "+90 216 555 0004",
      address: "Acıbadem, İçerenköy Yolu No:56, Üsküdar/İstanbul",
      country: "Turkey",
      description: "Aile diş hekimliği hizmetleri",
      Star: 4.7,
      status: "approved",
      createdAt: "2024-04-01T00:00:00.000Z",
    },
    doctor: {
      id: "doc-004",
      clinicId: "clinic-004",
      name: "Zeynep Kaya",
      specialty: "Restoratif Diş Hekimliği",
      isActive: true,
      createdAt: "2024-04-01T00:00:00.000Z",
    },
  },
  {
    id: "apt-005",
    userId: "user-001",
    clinicId: "clinic-005",
    doctorId: "doc-005",
    date: "2025-08-20",
    time: "09:30",
    scheduledAt: "2025-08-20T09:30:00.000Z",
    notes: "Yirmi yaş dişi çekimi",
    status: "completed",
    createdAt: "2025-08-10T10:45:00.000Z",
    clinic: {
      id: "clinic-005",
      name: "Diş Sağlığı Polikliniği",
      slug: "dis-sagligi-poliklinigi",
      email: "info@dissagligi.com",
      phone: "+90 212 555 0005",
      address: "Etiler, Nispetiye Cad. No:78, Beşiktaş/İstanbul",
      country: "Turkey",
      description: "Oral cerrahi ve implant merkezi",
      Star: 4.5,
      status: "approved",
      createdAt: "2024-05-01T00:00:00.000Z",
    },
    doctor: {
      id: "doc-005",
      clinicId: "clinic-005",
      name: "Ahmet Öztürk",
      specialty: "Ağız, Diş ve Çene Cerrahisi",
      isActive: true,
      createdAt: "2024-05-01T00:00:00.000Z",
    },
  },
  {
    id: "apt-006",
    userId: "user-001",
    clinicId: "clinic-001",
    doctorId: "doc-001",
    date: "2025-07-10",
    time: "15:00",
    scheduledAt: "2025-07-10T15:00:00.000Z",
    notes: "Genel kontrol",
    status: "completed",
    createdAt: "2025-07-01T12:00:00.000Z",
    clinic: {
      id: "clinic-001",
      name: "Dentaş Diş Kliniği",
      slug: "dentas-dis-klinigi",
      email: "info@dentas.com",
      phone: "+90 212 555 0001",
      address: "Nişantaşı, Teşvikiye Cad. No:15, Şişli/İstanbul",
      country: "Turkey",
      description: "Modern ekipman ve uzman kadroyla hizmet veren diş kliniği",
      Star: 4.8,
      status: "approved",
      createdAt: "2024-01-01T00:00:00.000Z",
    },
    doctor: {
      id: "doc-001",
      clinicId: "clinic-001",
      name: "Ayşe Yılmaz",
      specialty: "Genel Diş Hekimliği",
      isActive: true,
      createdAt: "2024-01-01T00:00:00.000Z",
    },
  },
];

type TabType = "upcoming" | "completed";

export function Appointments() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabType>("upcoming");
  const indicatorPosition = useSharedValue(0);
  const contentOpacity = useSharedValue(1);

  const { data: appointmentsData, isLoading } = useQuery({
    queryKey: queryKeys.appointment.all,
    queryFn: async () => {
      // TEMPORARY: Return dummy data for testing
      // TODO: Uncomment when backend is ready
      // const response = await appointmentService.getAll();
      // return response.data || [];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      return DUMMY_APPOINTMENTS;
    },
  });

  const appointments = appointmentsData || [];
  const upcomingAppointments = appointments.filter((apt: Appointment) => apt.status !== "completed" && apt.status !== "cancelled");
  const pastAppointments = appointments.filter((apt: Appointment) => apt.status === "completed");

  const handleTabChange = (tab: TabType) => {
    if (tab === activeTab) return;

    // Fade out content
    contentOpacity.value = withTiming(0, { duration: 150 }, (finished) => {
      if (finished) {
        runOnJS(setActiveTab)(tab);
      }
    });

    // Move indicator
    const tabWidth = (SCREEN_WIDTH - 48) / 2; // 48 = horizontal padding
    indicatorPosition.value = withTiming(tab === "upcoming" ? 0 : tabWidth, {
      duration: 150,
    });
  };

  // Fade in when activeTab changes
  React.useEffect(() => {
    contentOpacity.value = withTiming(1, { duration: 150 });
  }, [activeTab]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorPosition.value }],
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  const displayedAppointments = activeTab === "upcoming" ? upcomingAppointments : pastAppointments;

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "confirmed":
        return { bg: "bg-success/20", text: "text-success", label: "Onaylandı" };
      case "pending":
        return { bg: "bg-warning/20", text: "text-warning", label: "Beklemede" };
      case "completed":
        return { bg: "bg-info/20", text: "text-info", label: "Tamamlandı" };
      case "cancelled":
        return { bg: "bg-error/20", text: "text-error", label: "İptal Edildi" };
      default:
        return { bg: "bg-gray500/20", text: "text-gray500", label: status };
    }
  };

  const renderAppointment = (appointment: Appointment) => {
    const statusColor = getStatusColor(appointment.status);

    // Parse scheduledAt or date+time to date and time
    const scheduledDate = appointment.scheduledAt
      ? new Date(appointment.scheduledAt)
      : new Date(`${appointment.date}T${appointment.time}`);

    const dateStr = scheduledDate.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const timeStr = appointment.time || scheduledDate.toLocaleTimeString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit",
    });

    return (
      <TouchableOpacity key={appointment.id} className="bg-white p-5 rounded-2xl mb-3 shadow-sm">
        <View className="flex-row items-start justify-between">
          <View className="flex-1">
            <Text className="text-textPrimary font-bold text-lg">
              {appointment.clinic?.name || "Klinik"}
            </Text>
            {appointment.doctor?.name && (
              <Text className="text-textSecondary text-sm mt-1">
                Dr. {appointment.doctor.name}
              </Text>
            )}
            {appointment.doctor?.specialty && (
              <Text className="text-textLight text-xs mt-0.5">
                {appointment.doctor.specialty}
              </Text>
            )}
            {appointment.notes && (
              <View className="bg-primaryLight rounded-lg px-3 py-2 mt-2">
                <Text className="text-primary text-sm font-medium">{appointment.notes}</Text>
              </View>
            )}
            <View className="flex-row items-center mt-3">
              <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
              <Text className="text-textSecondary text-sm ml-2">{dateStr}</Text>
            </View>
            <View className="flex-row items-center mt-1">
              <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
              <Text className="text-textSecondary text-sm ml-2">{timeStr}</Text>
            </View>
          </View>
          <View className={`${statusColor.bg} px-3 py-1 rounded-full`}>
            <Text className={`${statusColor.text} text-xs font-semibold`}>
              {statusColor.label}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-6 py-4 bg-background">
        <Text className="text-textPrimary text-2xl font-bold">Randevularım</Text>
      </View>

      {/* Tab Bar */}
      <View className="px-6 mb-4">
        <View className="bg-white rounded-2xl p-1 shadow-sm">
          {/* Tab Buttons */}
          <View className="flex-row relative">
            {/* Animated Indicator */}
            <Animated.View
              style={[
                indicatorStyle,
                {
                  position: "absolute",
                  top: 0,
                  left: 0,
                  height: "100%",
                  width: `${100 / 2}%`,
                  backgroundColor: colors.primary,
                  borderRadius: 12,
                },
              ]}
            />

            {/* Upcoming Tab */}
            <TouchableOpacity
              onPress={() => handleTabChange("upcoming")}
              className="flex-1 py-3 items-center justify-center"
              activeOpacity={0.7}
            >
              <Text
                className={`font-semibold ${
                  activeTab === "upcoming" ? "text-white" : "text-textSecondary"
                }`}
              >
                Gelecek ({upcomingAppointments.length})
              </Text>
            </TouchableOpacity>

            {/* Completed Tab */}
            <TouchableOpacity
              onPress={() => handleTabChange("completed")}
              className="flex-1 py-3 items-center justify-center"
              activeOpacity={0.7}
            >
              <Text
                className={`font-semibold ${
                  activeTab === "completed" ? "text-white" : "text-textSecondary"
                }`}
              >
                Tamamlanan ({pastAppointments.length})
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Content */}
      <Animated.View style={[{ flex: 1 }, contentStyle]}>
        <ScrollView className="flex-1 px-6" contentContainerStyle={{ paddingBottom: TABBAR_PADDING }}>
          {isLoading ? (
            <View className="mt-4">
              <AppointmentCardSkeleton />
              <AppointmentCardSkeleton />
              <AppointmentCardSkeleton />
            </View>
          ) : displayedAppointments.length === 0 ? (
            <View className="flex-1 items-center justify-center py-20">
              <Ionicons name="calendar-outline" size={64} color={colors.gray300} />
              <Text className="text-textSecondary text-lg mt-4 font-semibold">
                {activeTab === "upcoming" ? "Yaklaşan randevu yok" : "Tamamlanan randevu yok"}
              </Text>
              <Text className="text-textLight text-sm mt-2 text-center px-6">
                {activeTab === "upcoming"
                  ? "Yeni bir randevu oluşturmak için kliniğe gidin"
                  : "Tamamlanan randevularınız burada görünecek"}
              </Text>
            </View>
          ) : (
            <View className="mt-2">
              {displayedAppointments.map(renderAppointment)}
            </View>
          )}
        </ScrollView>
      </Animated.View>
    </View>
  );
}
