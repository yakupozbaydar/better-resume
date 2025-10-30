import BottomSheet, {
  BottomSheetProps,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { Portal, PortalHost, PortalProvider } from "@gorhom/portal";
import { batch } from "@legendapp/state";
import { observer } from "@legendapp/state/react";
import {
  createContext,
  forwardRef,
  PropsWithChildren,
  useCallback,
  useContext,
  RefObject,
  useRef,
} from "react";
import { View } from "react-native";

import { useGoBackHandler } from "@/utils/useGoBackHandler";
import { Backdrop } from "@/components/Backdrop";
import { modalState$ } from "@/store/modal";

type ModalOptions = Pick<
  BottomSheetProps,
  "enablePanDownToClose" | "handleComponent" | "backdropComponent"
> & {
  afterClose?: () => void | Promise<void> | undefined;
};

export const AppModalSheet = observer(
  forwardRef<BottomSheet>((_, bottomSheetRef) => {
    const snapPoints = modalState$.snapPoints.get();
    const modalOptions = modalState$.modalOptions.get();
    const { dismiss } = useAppModal();

    useGoBackHandler(() => {
      const id = modalState$.id.peek();
      if (id) {
        dismiss();
        return true;
      }
      return false;
    }, [dismiss]);

    const onClose = useCallback(() => {
      const options = modalState$.modalOptions.peek();
      if (options.afterClose) {
        void options.afterClose();
      }
      modalState$.reset();
    }, []);

    return (
      <BottomSheet
        ref={bottomSheetRef}
        snapPoints={snapPoints}
        onClose={onClose}
        index={-1}
        detached
        handleIndicatorStyle={{
          display: "none",
        }}
        enablePanDownToClose
        handleComponent={() => null}
        backdropComponent={(props) => <Backdrop {...props} onPress={dismiss} />}
        animationConfigs={{
          duration: 200,
        }}
        enableOverDrag={false}
        style={{
          overflow: "hidden",
        }}
        backgroundStyle={{
          backgroundColor: "transparent",
        }}
        {...modalOptions}
      >
        <BottomSheetView className="flex-1">
          <PortalHost name="app-modal" />
        </BottomSheetView>
      </BottomSheet>
    );
  }),
);

export type AppModalType = PropsWithChildren<{
  id: string;
}>;
export const AppModal = observer(({ id, children }: AppModalType) => {
  const modalId = modalState$.id.get();
  if (modalId !== id) return null;

  return (
    <Portal hostName="app-modal">
      <View className="flex-1">{children}</View>
    </Portal>
  );
});

type AppModalContextType = {
  modalRef: RefObject<BottomSheet>;
};
const AppModalContext = createContext<AppModalContextType | null>(null);

export const AppModalProvider = ({ children }: PropsWithChildren) => {
  const bottomSheetRef = useRef<BottomSheet>(null);

  return (
    <PortalProvider>
      <AppModalContext.Provider value={{ modalRef: bottomSheetRef }}>
        {children}
        <AppModalSheet ref={bottomSheetRef} />
      </AppModalContext.Provider>
    </PortalProvider>
  );
};

export const useAppModal = () => {
  const context = useContext(AppModalContext);
  if (!context) {
    throw new Error("useAppModal must be used within a AppModalProvider");
  }

  const { modalRef } = context;

  const open = useCallback(
    (id: string, snapPoints = [400], modalOptions?: ModalOptions) => {
      batch(() => {
        modalState$.id.set(id);
        modalState$.snapPoints.set(snapPoints);
        modalState$.modalOptions.set(modalOptions || {});
      });
      modalRef.current?.expand();
    },
    [modalRef],
  );

  const dismiss = useCallback(() => {
    modalRef.current?.close();
  }, [modalRef]);

  return { open, dismiss };
};
