import React, { useState, useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, Platform } from "react-native";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { AppModal, useAppModal } from "@/components/AppModal";
import { observable } from "@legendapp/state";
import { useValue } from "@legendapp/state/react";

export const DATE_PICKER_MODAL_ID = "date-picker-modal";
export const DATE_PICKER_MODAL_HEIGHT = Platform.OS === "ios" ? 450 : 600;

// State for date picker modal
export const datePickerState$ = observable({
  selectedDate: null as Date | null,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onConfirm: (date: Date) => {},
  minimumDate: null as Date | null,
  maximumDate: null as Date | null,
  title: "Tarih Seçiniz",
});

export const DatePickerModal = () => {
  const { dismiss } = useAppModal();
  const title = useValue(datePickerState$.title);
  const minimumDate = useValue(datePickerState$.minimumDate);
  const maximumDate = useValue(datePickerState$.maximumDate);

  // Use get() to always read the latest value when modal opens
  const initialDate = useValue(datePickerState$.selectedDate);
  const safeInitialDate = (initialDate && initialDate instanceof Date) ? initialDate : new Date();

  const [currentDate, setCurrentDate] = useState<Date>(safeInitialDate);
  const dateRef = useRef<Date>(safeInitialDate);

  // Update currentDate when modal opens with new initial date
  useEffect(() => {
    if (safeInitialDate) {
      setCurrentDate(safeInitialDate);
      dateRef.current = safeInitialDate;
    }
  }, [safeInitialDate]);

  const handleDateChange = (_event: DateTimePickerEvent, date?: Date) => {
    if (date && date instanceof Date) {
      setCurrentDate(date);
      dateRef.current = date;
      datePickerState$.selectedDate.set(date);
      // Android dismisses the picker after selection
      if (Platform.OS === "android") {
        dismiss();
      }
    } else if (Platform.OS === "android") {
      // User cancelled on Android
      dismiss();
    }
  };

  const handleConfirm = () => {
    const finalDate = dateRef.current;

    if (finalDate && finalDate instanceof Date) {
      datePickerState$.onConfirm(finalDate);
    }

    dismiss();
  };

  const handleCancel = () => {
    dismiss();
  };

  // Android shows native modal, so we don't need our custom modal
  if (Platform.OS === "android") {
    return (
      <AppModal id={DATE_PICKER_MODAL_ID}>
        <DateTimePicker
          value={currentDate}
          mode="date"
          display="default"
          onChange={handleDateChange}
          minimumDate={minimumDate || undefined}
          maximumDate={maximumDate || undefined}
        />
      </AppModal>
    );
  }

  // iOS shows custom modal with spinner
  return (
    <AppModal id={DATE_PICKER_MODAL_ID}>
      <View
        className="rounded-t-3xl flex-1 bg-background pb-6"
        style={{
          height: DATE_PICKER_MODAL_HEIGHT,
        }}
      >
        {/* Header */}
        <View className="px-6 pt-6 pb-4">
          <View className="flex-row items-center justify-between mb-2">
            <TouchableOpacity
              onPress={handleCancel}
              className="w-10 h-10 items-center justify-center rounded-full bg-gray100"
            >
              <Text className="text-gray700 text-lg font-semibold">✕</Text>
            </TouchableOpacity>
            <Text className="text-textPrimary text-xl font-bold flex-1 text-center">
              {title}
            </Text>
            <View className="w-10" />
          </View>

          {/* Selected Date Display - Large Card */}
          <View className="bg-primary rounded-2xl p-3 mt-2">
            <View className="flex-row items-center justify-center">
              <View className="items-center">
                <Text className="text-white/70 text-sm font-medium mb-2">
                  Seçilen Tarih
                </Text>
                <Text className="text-white text-xl font-bold">
                  {currentDate.toLocaleDateString("tr-TR", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </Text>
                <Text className="text-white/80 text-sm font-medium mt-1">
                  {currentDate.toLocaleDateString("tr-TR", {
                    weekday: "long",
                  })}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Date Picker */}
        <View className="flex-1 items-center justify-center px-6">
          <DateTimePicker
            value={currentDate}
            mode="date"
            display="spinner"
            onChange={handleDateChange}
            minimumDate={minimumDate || undefined}
            maximumDate={maximumDate || undefined}
            locale="tr-TR"
            style={{
              width: "100%",
            }}
          />
        </View>

        {/* Action Buttons */}
        <View className="flex-row gap-3 px-6 mt-4">
          <TouchableOpacity
            accessibilityRole="button"
            className="flex-1 items-center justify-center bg-white rounded-2xl py-4"
            onPress={handleCancel}
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.08,
              shadowRadius: 4,
              elevation: 2,
            }}
          >
            <Text className="text-textPrimary text-base font-semibold">İptal</Text>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            className="flex-1 items-center justify-center bg-primary rounded-2xl py-4"
            onPress={handleConfirm}
            style={{
              shadowColor: "#0066FF",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <Text className="text-white text-base font-semibold">Onayla</Text>
          </TouchableOpacity>
        </View>
      </View>
    </AppModal>
  );
};

DatePickerModal.id = DATE_PICKER_MODAL_ID;
DatePickerModal.snapPoints = [DATE_PICKER_MODAL_HEIGHT];
