import { BottomSheetProps } from "@gorhom/bottom-sheet";
import { observable } from "@legendapp/state";

type ModalOptions = Pick<
  BottomSheetProps,
  "enablePanDownToClose" | "handleComponent" | "backdropComponent"
> & {
  afterClose?: () => void | Promise<void> | undefined;
};

export const modalState$ = observable({
  id: null as string | null,
  snapPoints: [400] as number[],
  modalOptions: {} as ModalOptions,

  reset: () => {
    modalState$.id.set(null);
    modalState$.snapPoints.set([400]);
    modalState$.modalOptions.set({});
  },
});
