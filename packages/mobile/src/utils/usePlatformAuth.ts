import { useMemo } from "react";

type PlatformItem = {
  icon: string;
  onPress: () => void;
};

export const usePlatformAuth = () => {
  // TODO: Implement platform auth
  // const { signInWithApple, signInWithGoogle, signInWithFacebook } = useAuth();

  const plaftormItems: PlatformItem[] = useMemo(() => {
    return [
      {
        icon: "apple",
        onPress: () => {
          return;
        },
      },
      {
        icon: "google",
        onPress: () => {
          return;
        },
      },
      {
        icon: "facebook",
        onPress: () => {
          return;
        },
      },
    ];
  }, []);

  return {
    plaftormItems,
  };
};
