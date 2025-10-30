/* eslint-disable no-console */
import { useMutation } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { Alert } from "react-native";
import { GenerationResult } from "@hexa-ai/shared";
import { apiService } from "@/services/api";
import { STYLES, generate$ } from "@/store/generate.state";

// Sabitler
const CHECK_INTERVAL = 1000; // ms cinsinden kontrol aralığı
const MAX_GENERATE_QUEUE_SIZE = 3; // Maksimum eşzamanlı üretim adedi

export const useGenerateImage = () => {
  // Önceki kuyruk durumunu saklayacağımız bir ref
  const prevQueueRef = useRef<GenerationResult[]>([]);

  const generateQueue = generate$.queue.get();

  // Logo üretim isteği için mutation hook'u
  const { mutate, isPending } = useMutation({
    mutationFn: () => {
      const selectedStyle =
        STYLES.find((style) => style.id === generate$.selectedStyle.get())
          ?.name ?? "none";

      // API'ye istek gönder
      return apiService.generateLogo({
        prompt: generate$.prompt.get(),
        style: selectedStyle,
      });
    },
    onSuccess: (data) => {
      console.log("Yeni üretim başladı, ID:", data.generationId);

      // Yeni üretimi kuyruğa ekle
      const newQueueItem: GenerationResult = {
        generationId: data.generationId,
        status: "processing",
        input: {
          prompt: generate$.prompt.get(),
          style:
            STYLES.find((style) => style.id === generate$.selectedStyle.get())
              ?.name ?? "none",
        },
        createdAt: data.createdAt,
      };

      // Tüm mevcut öğeleri koru ve yeni öğeyi ekle
      const updatedQueue = [...generate$.queue.get(), newQueueItem];
      prevQueueRef.current = updatedQueue; // Ref'i güncelle
      generate$.queue.set(updatedQueue);
      generate$.prompt.set("");
    },
    onError: (error) => {
      console.error("Logo üretimi hatası:", error);
    },
  });

  /**
   * Yeni bir logo üretimi başlatır
   */
  const generateImage = useCallback(() => {
    // Sadece "processing" durumundaki öğeleri say
    const processingItems = generateQueue.filter(
      (item) => item.status === "processing",
    );

    // Kuyruk kapasitesi kontrolü (sadece processing olanları say)
    if (processingItems.length >= MAX_GENERATE_QUEUE_SIZE) {
      Alert.alert(
        "Limit Aşıldı",
        `Aynı anda en fazla ${MAX_GENERATE_QUEUE_SIZE} logo üretilebilir. Lütfen mevcut üretimlerin tamamlanmasını bekleyin.`,
      );
      return;
    }

    mutate();
  }, [generateQueue, mutate]);

  /**
   * Kuyrukta işlenmekte olan bir öğenin durumunu günceller
   * @param queueItem Güncellenecek kuyruk öğesi
   * @returns Güncellenmiş kuyruk öğesi
   */
  const updateQueueItemStatus = async (
    queueItem: GenerationResult,
  ): Promise<GenerationResult> => {
    try {
      // Eğer öğe zaten tamamlanmış veya hatalıysa güncelleme yapmaya gerek yok
      if (queueItem.status !== "processing") {
        return queueItem;
      }

      // Üretim durumunu API'den kontrol et
      const statusResponse = await apiService.getGenerationStatus(
        queueItem.generationId,
      );

      // Tamamlanmış durum kontrolü
      if (statusResponse.status === "done" && statusResponse.result) {
        // Logo başarıyla üretildi, status'u güncelle
        const updatedItem: GenerationResult = {
          generationId: queueItem.generationId,
          status: "done",
          result: {
            imageUrl: statusResponse.result.imageUrl,
          },
          input: queueItem.input,
          createdAt: statusResponse.createdAt,
        };
        return updatedItem;
      }

      // Hata durumu kontrolü
      if (statusResponse.status === "error") {
        const errorItem: GenerationResult = {
          generationId: queueItem.generationId,
          status: "error",
          input: queueItem.input,
          createdAt: queueItem.createdAt,
        };
        return errorItem;
      }

      // Diğer durumlar için mevcut durumu koru
      return queueItem;
    } catch (error) {
      console.error(
        `Üretim durumu kontrol hatası (ID: ${queueItem.generationId}):`,
        error,
      );

      // Hata durumunda status'u error olarak güncelle
      const errorItem: GenerationResult = {
        generationId: queueItem.generationId,
        status: "error",
        input: queueItem.input,
        createdAt: queueItem.createdAt,
      };
      return errorItem;
    }
  };

  // Periyodik olarak logo üretim durumlarını kontrol et
  useEffect(() => {
    let latestQueue: GenerationResult[] = []; // Son durumu burada saklayacağız

    const interval = setInterval(async () => {
      try {
        // Mevcut kuyruğu al
        const currentQueue = generate$.queue.get();
        latestQueue = [...currentQueue]; // Son durumu güncel tut

        // Boş ise daha fazla işlem yapma
        if (currentQueue.length === 0) return;

        // "processing" durumunda öğeler var mı kontrol et
        const processingItems = currentQueue.filter(
          (item) => item.status === "processing",
        );
        if (processingItems.length === 0) return; // Güncelleme gerekmiyor

        // Dizi içindeki öğeleri doğrudan güncellemek için indeks bazlı çalışıyoruz
        let hasChanges = false;
        for (const processingItem of processingItems) {
          // İşlem durumundaki her öğeyi güncelle
          const updatedItem = await updateQueueItemStatus(processingItem);

          // Değişiklik kontrolü
          if (JSON.stringify(processingItem) !== JSON.stringify(updatedItem)) {
            // Öğenin indeksini bul
            const itemIndex = latestQueue.findIndex(
              (item) => item.generationId === processingItem.generationId,
            );

            if (itemIndex !== -1) {
              // Öğeyi güncelle (indeksi koruyarak)
              latestQueue[itemIndex] = updatedItem;
              hasChanges = true;

              console.log(
                `Öğe güncellendi: ${processingItem.generationId}, Yeni durum: ${updatedItem.status}`,
              );
            }
          }
        }

        // Değişiklik olduysa state'i güncelle
        if (hasChanges) {
          console.log(
            "GÜNCELLENMİŞ KUYRUK:",
            latestQueue.map((item) => `${item.generationId}: ${item.status}`),
          );

          // Güvenlik kontrolü: tüm öğelerin korunduğundan emin ol
          if (latestQueue.length !== currentQueue.length) {
            console.error(
              "UYARI: Öğe sayısı değişti!",
              `Önce: ${currentQueue.length}, Sonra: ${latestQueue.length}`,
            );
          }

          // State'i güncelle
          generate$.queue.set(latestQueue);
        }
      } catch (error) {
        console.error("Kuyruk güncellenirken hata:", error);

        // Son düzgün çalışan kuyruğu geri yükle
        if (latestQueue.length > 0) {
          console.log("Güvenlik: Önceki kuyruk geri yükleniyor");
          generate$.queue.set(latestQueue);
        }
      }
    }, CHECK_INTERVAL);

    // Component unmount olduğunda interval'i temizle
    return () => clearInterval(interval);
  }, []);

  return { generateImage, isPending };
};
