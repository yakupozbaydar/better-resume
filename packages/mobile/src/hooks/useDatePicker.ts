import { useCallback } from "react";
import { useAppModal } from "@/components/AppModal";
import {
  DATE_PICKER_MODAL_ID,
  DATE_PICKER_MODAL_HEIGHT,
  datePickerState$,
} from "@/components/modals/DatePickerModal";

interface DatePickerOptions {
  initialDate?: Date;
  minimumDate?: Date;
  maximumDate?: Date;
  title?: string;
  onConfirm: (date: Date) => void;
}

export const useDatePicker = () => {
  const { open } = useAppModal();

  const openDatePicker = useCallback(
    ({
      initialDate = new Date(),
      minimumDate,
      maximumDate,
      title = "Tarih Seçiniz",
      onConfirm,
    }: DatePickerOptions) => {
      // Ensure initialDate is a valid Date object
      const safeInitialDate = (initialDate && initialDate instanceof Date)
        ? initialDate
        : new Date();

      // Set the state before opening modal
      datePickerState$.selectedDate.set(safeInitialDate);
      datePickerState$.minimumDate.set(minimumDate || null);
      datePickerState$.maximumDate.set(maximumDate || null);
      datePickerState$.title.set(title);
      datePickerState$.onConfirm.set(onConfirm);

      // Open the modal
      open(DATE_PICKER_MODAL_ID, [DATE_PICKER_MODAL_HEIGHT]);
    },
    [open],
  );

  return { openDatePicker };
};
