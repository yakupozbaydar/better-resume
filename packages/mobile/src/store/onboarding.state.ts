import { observable } from "@legendapp/state";
import { syncObservable } from "@legendapp/state/sync";
import { ObservablePersistMMKV } from "@legendapp/state/persist-plugins/mmkv";
import { z } from "zod";

export type FieldType = "text" | "email" | "phone" | "date" | "select" | "multiselect" | "number" | "image-picker";

export interface SelectOption {
  label: string;
  value: string;
  icon?: string;
}

export interface OnboardingField {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  options?: SelectOption[];
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    min?: number;
    max?: number;
  };
}

export interface OnboardingStep {
  id: string;
  title: string;
  description?: string;
  fields: OnboardingField[];
}

export interface OnboardingState {
  currentStep: number;
  steps: OnboardingStep[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formData: Record<string, any>;
  isLoading: boolean;
  totalSteps: number;
  reset: () => void;
}

// Onboarding form data
const dummySteps: OnboardingStep[] = [
  {
    id: "patient-info",
    title: "Hasta Bilgileri",
    description: "Lütfen kişisel ve tıbbi bilgilerinizi giriniz.",
    fields: [
      {
        name: "name",
        label: "İsim",
        type: "text",
        placeholder: "İsminizi giriniz",
        required: false
      },
      {
        name: "age",
        label: "Yaş",
        type: "number",
        placeholder: "Yaşınız",
        required: true,
        validation: { min: 1, max: 120 }
      },
      {
        name: "gender",
        label: "Cinsiyet",
        type: "select",
        required: true,
        options: [
          { label: "Erkek", value: "male" },
          { label: "Kadın", value: "female" },
          { label: "Diğer", value: "other" },
          { label: "Belirtmek istemiyorum", value: "prefer_not_to_say" }
        ]
      },
      {
        name: "location",
        label: "Konum",
        type: "text",
        placeholder: "Konum giriniz",
        required: false
      },
      {
        name: "city",
        label: "Şehir/İlçe veya Posta Kodu",
        type: "text",
        placeholder: "Şehir, ilçe veya posta kodu",
        required: false
      },
      {
        name: "medicalHistory",
        label: "Tıbbi Geçmiş",
        type: "multiselect",
        required: false,
        options: [
          { label: "Diyabet", value: "diabetes" },
          { label: "Kalp hastalığı", value: "heart_disease" },
          { label: "Bağışıklık sistemi zayıflığı", value: "immunosuppression" },
          { label: "Kanama bozukluğu / Kan sulandırıcı kullanımı", value: "bleeding_disorder" },
          { label: "Bifosfonat kullanımı", value: "bisphosphonate" },
          { label: "Yakın zamanda kemoterapi/radyoterapi", value: "chemo_radiotherapy" },
          { label: "Yukarıdakilerin hiçbiri", value: "none" }
        ]
      },
      {
        name: "medications",
        label: "Düzenli Kullanılan İlaçlar",
        type: "text",
        placeholder: "İlaçlarınızı giriniz",
        required: false
      },
      {
        name: "allergies",
        label: "Alerjiler",
        type: "text",
        placeholder: "Örn: penisilin, lateks, lokal anestezi",
        required: false
      },
      {
        name: "hasRegularDentist",
        label: "Düzenli gittiğiniz bir diş hekiminiz var mı?",
        type: "select",
        required: false,
        options: [
          { label: "Hayır", value: "no" },
          { label: "Evet", value: "yes" }
        ]
      },
      {
        name: "lastCheckup",
        label: "Son kontrol tarihi",
        type: "date",
        placeholder: "gg.aa.yyyy",
        required: false
      },
      {
        name: "orthodonticTreatment",
        label: "Geçmiş ortodontik tedavi",
        type: "multiselect",
        required: false,
        options: [
          { label: "Yok", value: "none" },
          { label: "Braket", value: "braces" },
          { label: "Şeffaf plak", value: "aligner" },
          { label: "Pekiştirici (Retainer)", value: "retainer" }
        ]
      }
    ]
  },
  {
    id: "main-concerns",
    title: "Ne için geldiniz?",
    description: "Mevcut şikayetinize uyan en fazla 3 konu seçin:",
    fields: [
      {
        name: "concerns",
        label: "Şikayetleriniz",
        type: "multiselect",
        required: true,
        options: [
          { label: "Diş ağrısı", value: "toothache" },
          { label: "Şişlik", value: "swelling" },
          { label: "Kırık diş", value: "broken_tooth" },
          { label: "Diş aşınması/kırılması", value: "tooth_chipping" },
          { label: "Eksik diş/dişler", value: "missing_tooth" },
          { label: "Görünüm (Kozmetik)", value: "cosmetic" },
          { label: "Diş eti sorunları", value: "gum_problems" },
          { label: "20 yaş dişi sorunları", value: "wisdom_tooth" },
          { label: "Kontrol/Temizlik", value: "checkup" },
          { label: "Daha düz dişler", value: "straighter_teeth" },
          { label: "Dolgu/kron kaybı", value: "lost_filling" },
          { label: "Kırık protez", value: "broken_denture" }
        ],
        validation: { max: 3 }
      }
    ]
  },
  {
    id: "photo-upload",
    title: "Fotoğraf Yükleme",
    description: "Lütfen şikayetinizi en iyi gösteren net fotoğraflar yükleyin. İyi aydınlatma ve keskin odak, yapay zekanın daha yararlı bir rapor üretmesine yardımcı olur.",
    fields: [
      {
        name: "photos",
        label: "Fotoğraflar",
        type: "image-picker",
        placeholder: "Fotoğraf yüklemek için tıklayın",
        required: false,
        validation: { max: 5 }
      }
    ]
  },
];

// Concern-specific question templates
const concernQuestions: Record<string, OnboardingField[]> = {
  swelling: [
    {
      name: "swellingStart",
      label: "Ne zaman başladı?",
      type: "select",
      required: true,
      options: [
        { label: "Bugün", value: "today" },
        { label: "1-3 gün önce", value: "1-3_days" },
        { label: "4-7 gün önce", value: "4-7_days" },
        { label: "1 haftadan uzun", value: "longer_1_week" }
      ]
    },
    {
      name: "swellingCause",
      label: "Nedeni ne olabilir?",
      type: "select",
      required: true,
      options: [
        { label: "Enfeksiyon", value: "infection" },
        { label: "Travma", value: "trauma" },
        { label: "Tedavi sonrası", value: "post_treatment" },
        { label: "Emin değilim", value: "not_sure" }
      ]
    },
    {
      name: "swellingLocation",
      label: "Konum",
      type: "select",
      required: true,
      options: [
        { label: "Genel", value: "generalised" },
        { label: "Belirli bir bölge", value: "localized" }
      ]
    },
    {
      name: "swellingFeeling",
      label: "Nasıl hissediyorsunuz?",
      type: "multiselect",
      required: false,
      options: [
        { label: "Ağrılı", value: "painful" },
        { label: "Basınç", value: "pressure" },
        { label: "Rahatsızlık", value: "discomfort" },
        { label: "Uyuşma", value: "numbness" }
      ]
    },
    {
      name: "swellingSeverity",
      label: "Şiddet/Boyut (1-10)",
      type: "number",
      placeholder: "1-10 arası değer",
      required: false,
      validation: { min: 1, max: 10 }
    },
    {
      name: "swellingImpact",
      label: "Etkilediği alanlar",
      type: "multiselect",
      required: false,
      options: [
        { label: "Yemek yeme", value: "eating" },
        { label: "Konuşma", value: "speaking" },
        { label: "Nefes alma", value: "breathing" },
        { label: "Diğer", value: "other" }
      ]
    },
    {
      name: "swellingTriggers",
      label: "Tetikleyiciler",
      type: "multiselect",
      required: false,
      options: [
        { label: "Hareket", value: "movement" },
        { label: "Basınç", value: "pressure" }
      ]
    },
    {
      name: "swellingRelief",
      label: "Rahatlatıcı faktörler",
      type: "multiselect",
      required: false,
      options: [
        { label: "İlaç", value: "medication" },
        { label: "Drenaj", value: "drainage" },
        { label: "Soğuk/Sıcak kompres", value: "compress" }
      ]
    },
    {
      name: "swellingAssociated",
      label: "Eşlik eden belirtiler",
      type: "multiselect",
      required: false,
      options: [
        { label: "Ateş", value: "fever" },
        { label: "Ağız açmada zorluk", value: "trismus" },
        { label: "Kötü tat", value: "bad_taste" },
        { label: "Büyümüş lenf bezleri", value: "lymph_nodes" },
        { label: "Hiçbiri", value: "none" }
      ]
    },
    {
      name: "swellingPreviousTreatment",
      label: "Aynı bölgede daha önce sorun/tedavi oldu mu?",
      type: "multiselect",
      required: false,
      options: [
        { label: "Drenaj", value: "drainage" },
        { label: "Antibiyotik", value: "antibiotics" },
        { label: "Cerrahi", value: "surgery" },
        { label: "Yok", value: "none" }
      ]
    }
  ],
  toothache: [
    {
      name: "toothacheStart",
      label: "Ne zaman başladı?",
      type: "select",
      required: true,
      options: [
        { label: "Bugün", value: "today" },
        { label: "1-3 gün önce", value: "1-3_days" },
        { label: "4-7 gün önce", value: "4-7_days" },
        { label: "1 haftadan uzun", value: "longer_1_week" }
      ]
    },
    {
      name: "toothacheSeverity",
      label: "Ağrı şiddeti (1-10)",
      type: "number",
      placeholder: "1-10 arası değer",
      required: true,
      validation: { min: 1, max: 10 }
    },
    {
      name: "toothacheType",
      label: "Ağrı türü",
      type: "multiselect",
      required: false,
      options: [
        { label: "Keskin", value: "sharp" },
        { label: "Zonklayıcı", value: "throbbing" },
        { label: "Sürekli", value: "constant" },
        { label: "Aralıklı", value: "intermittent" }
      ]
    },
    {
      name: "toothacheTriggers",
      label: "Tetikleyiciler",
      type: "multiselect",
      required: false,
      options: [
        { label: "Sıcak", value: "hot" },
        { label: "Soğuk", value: "cold" },
        { label: "Tatlı", value: "sweet" },
        { label: "Çiğneme", value: "chewing" },
        { label: "Hiçbiri", value: "none" }
      ]
    },
    {
      name: "toothacheLocation",
      label: "Hangi diş/dişler?",
      type: "text",
      placeholder: "Örn: sağ üst arka diş",
      required: false
    },
    {
      name: "toothacheRelief",
      label: "Rahatlatıcı faktörler",
      type: "multiselect",
      required: false,
      options: [
        { label: "Ağrı kesici", value: "painkiller" },
        { label: "Soğuk kompres", value: "cold_compress" },
        { label: "Sıcak kompres", value: "hot_compress" },
        { label: "Hiçbiri", value: "none" }
      ]
    }
  ],
  broken_tooth: [
    {
      name: "brokenToothWhen",
      label: "Ne zaman kırıldı?",
      type: "select",
      required: true,
      options: [
        { label: "Bugün", value: "today" },
        { label: "1-3 gün önce", value: "1-3_days" },
        { label: "4-7 gün önce", value: "4-7_days" },
        { label: "1 haftadan uzun", value: "longer_1_week" }
      ]
    },
    {
      name: "brokenToothCause",
      label: "Nedeni ne?",
      type: "select",
      required: true,
      options: [
        { label: "Travma/Çarpma", value: "trauma" },
        { label: "Sert yiyecek çiğneme", value: "hard_food" },
        { label: "Çürük zayıflattı", value: "decay" },
        { label: "Bilmiyorum", value: "unknown" }
      ]
    },
    {
      name: "brokenToothExtent",
      label: "Kırık boyutu",
      type: "select",
      required: true,
      options: [
        { label: "Küçük parça", value: "small_chip" },
        { label: "Büyük parça", value: "large_chip" },
        { label: "Yarı kırık", value: "half_broken" },
        { label: "Tamamen kırık", value: "fully_broken" }
      ]
    },
    {
      name: "brokenToothPain",
      label: "Ağrı var mı?",
      type: "select",
      required: false,
      options: [
        { label: "Hayır", value: "no" },
        { label: "Hafif", value: "mild" },
        { label: "Orta", value: "moderate" },
        { label: "Şiddetli", value: "severe" }
      ]
    },
    {
      name: "brokenToothSharp",
      label: "Keskin kenarlar dile/yanağa batıyor mu?",
      type: "select",
      required: false,
      options: [
        { label: "Evet", value: "yes" },
        { label: "Hayır", value: "no" }
      ]
    },
    {
      name: "brokenToothSensitivity",
      label: "Hassasiyet",
      type: "multiselect",
      required: false,
      options: [
        { label: "Sıcağa", value: "hot" },
        { label: "Soğuğa", value: "cold" },
        { label: "Tatlıya", value: "sweet" },
        { label: "Yok", value: "none" }
      ]
    }
  ],
  tooth_chipping: [
    {
      name: "chippingWhen",
      label: "Ne zaman fark ettiniz?",
      type: "select",
      required: true,
      options: [
        { label: "Bugün", value: "today" },
        { label: "1-3 gün önce", value: "1-3_days" },
        { label: "Bu hafta", value: "this_week" },
        { label: "Daha uzun süredir", value: "longer" }
      ]
    },
    {
      name: "chippingCause",
      label: "Nedeni nedir?",
      type: "multiselect",
      required: false,
      options: [
        { label: "Diş gıcırdatma", value: "grinding" },
        { label: "Sert cisim ısırma", value: "hard_bite" },
        { label: "Çürük/Aşınma", value: "decay_wear" },
        { label: "Bilinmiyor", value: "unknown" }
      ]
    },
    {
      name: "chippingLocation",
      label: "Hangi dişlerde?",
      type: "multiselect",
      required: false,
      options: [
        { label: "Ön dişler", value: "front" },
        { label: "Yan dişler", value: "side" },
        { label: "Arka dişler", value: "back" },
        { label: "Çoklu diş", value: "multiple" }
      ]
    },
    {
      name: "chippingSeverity",
      label: "Aşınma derecesi (1-10)",
      type: "number",
      placeholder: "1-10 arası",
      required: false,
      validation: { min: 1, max: 10 }
    },
    {
      name: "chippingImpact",
      label: "Etkilediği durumlar",
      type: "multiselect",
      required: false,
      options: [
        { label: "Görünüm", value: "appearance" },
        { label: "Çiğneme", value: "chewing" },
        { label: "Hassasiyet", value: "sensitivity" },
        { label: "Hiçbiri", value: "none" }
      ]
    }
  ],
  missing_tooth: [
    {
      name: "missingWhen",
      label: "Ne zaman kaybettiniz?",
      type: "select",
      required: true,
      options: [
        { label: "Son 1 ay", value: "last_month" },
        { label: "1-6 ay önce", value: "1-6_months" },
        { label: "6-12 ay önce", value: "6-12_months" },
        { label: "1 yıldan uzun", value: "over_year" }
      ]
    },
    {
      name: "missingCause",
      label: "Kaybetme nedeni",
      type: "select",
      required: true,
      options: [
        { label: "Çekim", value: "extraction" },
        { label: "Travma/Kaza", value: "trauma" },
        { label: "Çürük", value: "decay" },
        { label: "Diş eti hastalığı", value: "gum_disease" },
        { label: "Doğuştan eksik", value: "congenital" }
      ]
    },
    {
      name: "missingCount",
      label: "Kaç diş eksik?",
      type: "select",
      required: true,
      options: [
        { label: "1 diş", value: "1" },
        { label: "2-3 diş", value: "2-3" },
        { label: "4-6 diş", value: "4-6" },
        { label: "7+ diş", value: "7+" }
      ]
    },
    {
      name: "missingLocation",
      label: "Hangi bölgede?",
      type: "multiselect",
      required: false,
      options: [
        { label: "Ön bölge", value: "front" },
        { label: "Yan bölge", value: "side" },
        { label: "Arka bölge", value: "back" },
        { label: "Birden fazla bölge", value: "multiple" }
      ]
    },
    {
      name: "missingImpact",
      label: "Günlük yaşama etkisi",
      type: "multiselect",
      required: false,
      options: [
        { label: "Çiğneme zorluğu", value: "chewing" },
        { label: "Konuşma zorluğu", value: "speaking" },
        { label: "Görünüm endişesi", value: "appearance" },
        { label: "Özgüven kaybı", value: "confidence" },
        { label: "Hiçbiri", value: "none" }
      ]
    },
    {
      name: "missingTreatmentInterest",
      label: "İlgilendiğiniz tedavi",
      type: "multiselect",
      required: false,
      options: [
        { label: "İmplant", value: "implant" },
        { label: "Köprü", value: "bridge" },
        { label: "Protez", value: "denture" },
        { label: "Emin değilim", value: "unsure" }
      ]
    }
  ],
  cosmetic: [
    {
      name: "cosmeticConcern",
      label: "Estetik kaygınız nedir?",
      type: "multiselect",
      required: true,
      options: [
        { label: "Diş rengi/beyazlatma", value: "whitening" },
        { label: "Diş şekli/boyutu", value: "shape_size" },
        { label: "Diş dizilimi", value: "alignment" },
        { label: "Diş eti görünümü", value: "gum_appearance" },
        { label: "Aralıklar/boşluklar", value: "gaps" },
        { label: "Lekeler/renklenme", value: "stains" }
      ]
    },
    {
      name: "cosmeticPriority",
      label: "Önceliğiniz (1-10)",
      type: "number",
      placeholder: "1-10 arası",
      required: false,
      validation: { min: 1, max: 10 }
    },
    {
      name: "cosmeticImpact",
      label: "Yaşamınıza etkisi",
      type: "multiselect",
      required: false,
      options: [
        { label: "Gülümseme çekingenliği", value: "smile_confidence" },
        { label: "Sosyal çekingenlik", value: "social" },
        { label: "Fotoğraf çekingenliği", value: "photos" },
        { label: "Minimal etki", value: "minimal" }
      ]
    },
    {
      name: "cosmeticTreatmentInterest",
      label: "İlgilendiğiniz tedaviler",
      type: "multiselect",
      required: false,
      options: [
        { label: "Beyazlatma", value: "whitening" },
        { label: "Veneer/Lamina", value: "veneer" },
        { label: "Bonding", value: "bonding" },
        { label: "Diş eti şekillendirme", value: "gum_contouring" },
        { label: "Ortodonti", value: "orthodontics" },
        { label: "Emin değilim", value: "unsure" }
      ]
    }
  ],
  gum_problems: [
    {
      name: "gumWhen",
      label: "Ne zaman başladı?",
      type: "select",
      required: true,
      options: [
        { label: "Bugün", value: "today" },
        { label: "1-3 gün önce", value: "1-3_days" },
        { label: "Bu hafta", value: "this_week" },
        { label: "Daha uzun süredir", value: "longer" }
      ]
    },
    {
      name: "gumSymptoms",
      label: "Belirtileriniz",
      type: "multiselect",
      required: true,
      options: [
        { label: "Kanama", value: "bleeding" },
        { label: "Şişlik", value: "swelling" },
        { label: "Ağrı", value: "pain" },
        { label: "Kızarıklık", value: "redness" },
        { label: "Diş eti çekilmesi", value: "recession" },
        { label: "Kötü nefes", value: "bad_breath" }
      ]
    },
    {
      name: "gumBleeding",
      label: "Kanama ne zaman oluyor?",
      type: "multiselect",
      required: false,
      options: [
        { label: "Fırçalarken", value: "brushing" },
        { label: "Diş ipi kullanırken", value: "flossing" },
        { label: "Çiğnerken", value: "eating" },
        { label: "Kendiliğinden", value: "spontaneous" },
        { label: "Yok", value: "none" }
      ]
    },
    {
      name: "gumPain",
      label: "Ağrı şiddeti (1-10)",
      type: "number",
      placeholder: "1-10 arası",
      required: false,
      validation: { min: 1, max: 10 }
    },
    {
      name: "gumLocation",
      label: "Hangi bölgede?",
      type: "multiselect",
      required: false,
      options: [
        { label: "Yaygın", value: "widespread" },
        { label: "Ön dişler", value: "front" },
        { label: "Arka dişler", value: "back" },
        { label: "Belirli bir diş", value: "specific" }
      ]
    },
    {
      name: "gumHygiene",
      label: "Diş temizlik alışkanlığınız",
      type: "select",
      required: false,
      options: [
        { label: "Günde 2+ kez", value: "twice_daily" },
        { label: "Günde 1 kez", value: "once_daily" },
        { label: "Düzensiz", value: "irregular" }
      ]
    }
  ],
  wisdom_tooth: [
    {
      name: "wisdomWhen",
      label: "Ne zaman başladı?",
      type: "select",
      required: true,
      options: [
        { label: "Bugün", value: "today" },
        { label: "1-3 gün önce", value: "1-3_days" },
        { label: "4-7 gün önce", value: "4-7_days" },
        { label: "Daha uzun", value: "longer" }
      ]
    },
    {
      name: "wisdomSymptoms",
      label: "Belirtileriniz",
      type: "multiselect",
      required: true,
      options: [
        { label: "Ağrı", value: "pain" },
        { label: "Şişlik", value: "swelling" },
        { label: "Ağız açmada zorluk", value: "jaw_stiffness" },
        { label: "Kötü tat/koku", value: "bad_taste" },
        { label: "Diş eti iltihabı", value: "gum_infection" }
      ]
    },
    {
      name: "wisdomPain",
      label: "Ağrı şiddeti (1-10)",
      type: "number",
      placeholder: "1-10 arası",
      required: false,
      validation: { min: 1, max: 10 }
    },
    {
      name: "wisdomLocation",
      label: "Hangi bölge?",
      type: "multiselect",
      required: false,
      options: [
        { label: "Sağ üst", value: "upper_right" },
        { label: "Sol üst", value: "upper_left" },
        { label: "Sağ alt", value: "lower_right" },
        { label: "Sol alt", value: "lower_left" }
      ]
    },
    {
      name: "wisdomErupted",
      label: "Diş çıkmış mı?",
      type: "select",
      required: false,
      options: [
        { label: "Tamamen çıkmış", value: "fully_erupted" },
        { label: "Kısmen çıkmış", value: "partially_erupted" },
        { label: "Henüz çıkmamış", value: "not_erupted" },
        { label: "Bilmiyorum", value: "unknown" }
      ]
    },
    {
      name: "wisdomImpact",
      label: "Etkilediği durumlar",
      type: "multiselect",
      required: false,
      options: [
        { label: "Yemek yeme", value: "eating" },
        { label: "Ağız açma", value: "mouth_opening" },
        { label: "Uyku", value: "sleeping" },
        { label: "Hiçbiri", value: "none" }
      ]
    }
  ],
  checkup: [
    {
      name: "checkupReason",
      label: "Kontrol nedeni",
      type: "multiselect",
      required: true,
      options: [
        { label: "Rutin kontrol", value: "routine" },
        { label: "Uzun zamandır gitmedim", value: "overdue" },
        { label: "Diş temizliği", value: "cleaning" },
        { label: "Genel değerlendirme", value: "evaluation" },
        { label: "Koruyucu bakım", value: "preventive" }
      ]
    },
    {
      name: "checkupLastVisit",
      label: "Son diş hekimi ziyareti",
      type: "select",
      required: false,
      options: [
        { label: "6 ay içinde", value: "within_6_months" },
        { label: "6-12 ay önce", value: "6-12_months" },
        { label: "1-2 yıl önce", value: "1-2_years" },
        { label: "2+ yıl önce", value: "over_2_years" },
        { label: "Hiç gitmedim", value: "never" }
      ]
    },
    {
      name: "checkupConcerns",
      label: "Spesifik endişeleriniz var mı?",
      type: "multiselect",
      required: false,
      options: [
        { label: "Çürük kontrolü", value: "cavity_check" },
        { label: "Diş eti sağlığı", value: "gum_health" },
        { label: "Diş taşı temizliği", value: "calculus" },
        { label: "Renk değişikliği", value: "discoloration" },
        { label: "Yok, sadece kontrol", value: "none" }
      ]
    },
    {
      name: "checkupSymptoms",
      label: "Herhangi bir belirti var mı?",
      type: "multiselect",
      required: false,
      options: [
        { label: "Hassasiyet", value: "sensitivity" },
        { label: "Hafif ağrı", value: "mild_pain" },
        { label: "Kanama", value: "bleeding" },
        { label: "Kötü nefes", value: "bad_breath" },
        { label: "Hiçbiri", value: "none" }
      ]
    }
  ],
  straighter_teeth: [
    {
      name: "straighterConcern",
      label: "Dizilim sorununuz",
      type: "multiselect",
      required: true,
      options: [
        { label: "Çapraşık dişler", value: "crowding" },
        { label: "Aralıklar", value: "spacing" },
        { label: "Ön dişlerde çıkıntı", value: "protrusion" },
        { label: "Çapraz kapanış", value: "crossbite" },
        { label: "Açık kapanış", value: "open_bite" },
        { label: "Alt çene önde", value: "underbite" }
      ]
    },
    {
      name: "straighterPriority",
      label: "Öncelik derecesi (1-10)",
      type: "number",
      placeholder: "1-10 arası",
      required: false,
      validation: { min: 1, max: 10 }
    },
    {
      name: "straighterAge",
      label: "Yaş aralığı",
      type: "select",
      required: false,
      options: [
        { label: "12-18", value: "teen" },
        { label: "19-30", value: "young_adult" },
        { label: "31-50", value: "adult" },
        { label: "50+", value: "senior" }
      ]
    },
    {
      name: "straighterTreatmentInterest",
      label: "İlgilendiğiniz tedavi",
      type: "multiselect",
      required: false,
      options: [
        { label: "Geleneksel braket", value: "traditional_braces" },
        { label: "Şeffaf braket", value: "clear_braces" },
        { label: "Şeffaf plak", value: "clear_aligners" },
        { label: "Lingual braket", value: "lingual_braces" },
        { label: "Emin değilim", value: "unsure" }
      ]
    },
    {
      name: "straighterDuration",
      label: "Tedavi süresine ilişkin beklenti",
      type: "select",
      required: false,
      options: [
        { label: "Hızlı çözüm istiyorum", value: "fast" },
        { label: "Süre önemli değil", value: "no_rush" },
        { label: "Emin değilim", value: "unsure" }
      ]
    }
  ],
  lost_filling: [
    {
      name: "fillingWhen",
      label: "Ne zaman düştü?",
      type: "select",
      required: true,
      options: [
        { label: "Bugün", value: "today" },
        { label: "1-3 gün önce", value: "1-3_days" },
        { label: "Bu hafta", value: "this_week" },
        { label: "Daha uzun", value: "longer" }
      ]
    },
    {
      name: "fillingType",
      label: "Düşen şey",
      type: "select",
      required: true,
      options: [
        { label: "Dolgu", value: "filling" },
        { label: "Kuron/Kaplama", value: "crown" },
        { label: "İnlay/Onlay", value: "inlay_onlay" },
        { label: "Emin değilim", value: "unsure" }
      ]
    },
    {
      name: "fillingPain",
      label: "Ağrı var mı?",
      type: "select",
      required: false,
      options: [
        { label: "Hayır", value: "no" },
        { label: "Hafif hassasiyet", value: "sensitivity" },
        { label: "Orta ağrı", value: "moderate" },
        { label: "Şiddetli ağrı", value: "severe" }
      ]
    },
    {
      name: "fillingCavity",
      label: "Boşluk/çukur hissediyor musunuz?",
      type: "select",
      required: false,
      options: [
        { label: "Evet, büyük boşluk", value: "large_cavity" },
        { label: "Evet, küçük boşluk", value: "small_cavity" },
        { label: "Hayır", value: "no" },
        { label: "Emin değilim", value: "unsure" }
      ]
    },
    {
      name: "fillingSharp",
      label: "Keskin kenarlar var mı?",
      type: "select",
      required: false,
      options: [
        { label: "Evet", value: "yes" },
        { label: "Hayır", value: "no" }
      ]
    }
  ],
  broken_denture: [
    {
      name: "dentureWhen",
      label: "Ne zaman kırıldı?",
      type: "select",
      required: true,
      options: [
        { label: "Bugün", value: "today" },
        { label: "1-3 gün önce", value: "1-3_days" },
        { label: "Bu hafta", value: "this_week" },
        { label: "Daha uzun", value: "longer" }
      ]
    },
    {
      name: "dentureType",
      label: "Protez tipi",
      type: "select",
      required: true,
      options: [
        { label: "Tam protez (üst)", value: "full_upper" },
        { label: "Tam protez (alt)", value: "full_lower" },
        { label: "Kısmi protez", value: "partial" },
        { label: "İmplant destekli", value: "implant_supported" }
      ]
    },
    {
      name: "dentureDamage",
      label: "Hasar türü",
      type: "multiselect",
      required: true,
      options: [
        { label: "Kırık/Çatlak", value: "crack" },
        { label: "Diş koptu", value: "tooth_lost" },
        { label: "Klips kırıldı", value: "clasp_broken" },
        { label: "Uyumsuzluk", value: "fit_problem" }
      ]
    },
    {
      name: "dentureAge",
      label: "Protezin yaşı",
      type: "select",
      required: false,
      options: [
        { label: "1 yıldan az", value: "less_1_year" },
        { label: "1-3 yıl", value: "1-3_years" },
        { label: "3-5 yıl", value: "3-5_years" },
        { label: "5+ yıl", value: "over_5_years" }
      ]
    },
    {
      name: "dentureUsable",
      label: "Hala kullanılabilir mi?",
      type: "select",
      required: false,
      options: [
        { label: "Evet, rahatsızlıkla", value: "yes_uncomfortable" },
        { label: "Kısmen", value: "partially" },
        { label: "Hayır", value: "no" }
      ]
    },
    {
      name: "denturePreviousTreatment",
      label: "Daha önce tedavi edildi mi?",
      type: "select",
      required: false,
      options: [
        { label: "Evet", value: "yes" },
        { label: "Hayır", value: "no" }
      ]
    }
  ]
};

// Concern label mapping
const concernLabels: Record<string, string> = {
  toothache: "Diş Ağrısı",
  swelling: "Şişlik",
  broken_tooth: "Kırık Diş",
  tooth_chipping: "Diş Aşınması",
  missing_tooth: "Eksik Diş",
  cosmetic: "Görünüm",
  gum_problems: "Diş Eti Sorunları",
  wisdom_tooth: "20 Yaş Dişi",
  checkup: "Kontrol",
  straighter_teeth: "Düz Dişler",
  lost_filling: "Dolgu Kaybı",
  broken_denture: "Kırık Protez"
};

export const onboardingState$ = observable<OnboardingState>({
  currentStep: 0,
  steps: dummySteps,
  formData: {},
  isLoading: false,
  totalSteps: dummySteps.length,

  reset: () => {
    onboardingState$.currentStep.set(0);
    onboardingState$.steps.set([...dummySteps]);
    onboardingState$.totalSteps.set(dummySteps.length);
    onboardingState$.formData.set({});
    onboardingState$.isLoading.set(false);
  },
});

// Persist the onboarding state
syncObservable(onboardingState$, {
  persist: {
    name: "__onboarding_state",
    plugin: ObservablePersistMMKV,
  },
});

// Helper functions
export const nextStep = () => {
  const current = onboardingState$.currentStep.peek();
  const total = onboardingState$.totalSteps.peek();
  if (current < total - 1) {
    onboardingState$.currentStep.set(current + 1);
  }
};

export const previousStep = () => {
  const current = onboardingState$.currentStep.peek();
  if (current > 0) {
    onboardingState$.currentStep.set(current - 1);
  }
};

export const goToStep = (step: number) => {
  const total = onboardingState$.totalSteps.peek();
  if (step >= 0 && step < total) {
    onboardingState$.currentStep.set(step);
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const updateFormData = (fieldName: string, value: any) => {
  onboardingState$.formData[fieldName].set(value);
};

export const setLoading = (loading: boolean) => {
  onboardingState$.isLoading.set(loading);
};

export const resetOnboarding = () => {
  console.log("[OnboardingState] Resetting onboarding state");

  // Then reset observable state to base values
  // This will trigger a new persist save with base values
  onboardingState$.currentStep.set(0);
  onboardingState$.steps.set([...dummySteps]); // Create new array to ensure reactivity
  onboardingState$.totalSteps.set(dummySteps.length);
  onboardingState$.formData.set({});
  onboardingState$.isLoading.set(false);

  console.log("[OnboardingState] Onboarding state reset to base steps");
};

// Begin a fresh assessment - call this when user starts onboarding
export const beginAssessment = () => {
  console.log("[OnboardingState] 🚀 Beginning fresh assessment");

  // Reset to fresh state
  onboardingState$.currentStep.set(0);
  onboardingState$.steps.set([...dummySteps]);
  onboardingState$.totalSteps.set(dummySteps.length);
  onboardingState$.formData.set({});
  onboardingState$.isLoading.set(false);

  console.log("[OnboardingState] ✅ Fresh assessment started - Base steps only:", dummySteps.map(s => s.id));
};

export const getProgressPercent = () => {
  const current = onboardingState$.currentStep.peek();
  const total = onboardingState$.totalSteps.peek();
  return ((current + 1) / total) * 100;
};

export const isFirstStep = () => {
  return onboardingState$.currentStep.peek() === 0;
};

export const isLastStep = () => {
  const current = onboardingState$.currentStep.peek();
  const total = onboardingState$.totalSteps.peek();
  return current === total - 1;
};

export const getCurrentStep = () => {
  const current = onboardingState$.currentStep.peek();
  const steps = onboardingState$.steps.peek();
  return steps[current];
};

// Create Zod schema from OnboardingStep
export const createStepSchema = (step: OnboardingStep) => {
  const schemaFields: Record<string, z.ZodTypeAny> = {};

  step.fields.forEach((field) => {
    let fieldSchema: z.ZodTypeAny;

    switch (field.type) {
      case "email": {
        if (field.required) {
          let emailSchema = z
            .string()
            .min(1, `${field.label} alanı zorunludur`)
            .email("Geçerli bir e-posta adresi giriniz");

          if (field.validation?.maxLength) {
            emailSchema = emailSchema.max(
              field.validation.maxLength,
              `${field.label} en fazla ${field.validation.maxLength} karakter olmalıdır`
            );
          }
          fieldSchema = emailSchema;
        } else {
          fieldSchema = z
            .string()
            .email("Geçerli bir e-posta adresi giriniz")
            .optional()
            .or(z.literal(""));
        }
        break;
      }

      case "number": {
        if (field.required) {
          let numberSchema = z.coerce.number();

          if (field.validation?.min !== undefined) {
            numberSchema = numberSchema.min(
              field.validation.min,
              `${field.label} en az ${field.validation.min} olmalıdır`
            );
          }
          if (field.validation?.max !== undefined) {
            numberSchema = numberSchema.max(
              field.validation.max,
              `${field.label} en fazla ${field.validation.max} olmalıdır`
            );
          }
          fieldSchema = numberSchema;
        } else {
          fieldSchema = z.coerce.number().optional();
        }
        break;
      }

      case "date":
        if (field.required) {
          fieldSchema = z.string().min(1, `${field.label} alanı zorunludur`);
        } else {
          fieldSchema = z.string().optional().or(z.literal(""));
        }
        break;

      case "multiselect": {
        let arraySchema = z.array(z.string());
        
        if (field.required) {
          arraySchema = arraySchema.min(1, `${field.label} alanı zorunludur`);
        }
        
        if (field.validation?.max) {
          arraySchema = arraySchema.max(
            field.validation.max,
            `En fazla ${field.validation.max} seçenek seçebilirsiniz`
          );
        }
        
        fieldSchema = field.required ? arraySchema : arraySchema.optional();
        break;
      }

      case "select":
        if (field.required) {
          fieldSchema = z.string().min(1, `${field.label} alanı zorunludur`);
        } else {
          fieldSchema = z.string().optional().or(z.literal(""));
        }
        break;

      case "image-picker": {
        let imageArraySchema = z.array(z.string());
        
        if (field.validation?.max) {
          imageArraySchema = imageArraySchema.max(
            field.validation.max,
            `En fazla ${field.validation.max} fotoğraf yükleyebilirsiniz`
          );
        }
        
        fieldSchema = field.required 
          ? imageArraySchema.min(1, `${field.label} alanı zorunludur`)
          : imageArraySchema.optional();
        break;
      }

      case "text":
      case "phone":
      default: {
        if (field.required) {
          let stringSchema = z.string().min(1, `${field.label} alanı zorunludur`);

          if (field.validation?.minLength) {
            stringSchema = stringSchema.min(
              field.validation.minLength,
              `${field.label} en az ${field.validation.minLength} karakter olmalıdır`
            );
          }
          if (field.validation?.maxLength) {
            stringSchema = stringSchema.max(
              field.validation.maxLength,
              `${field.label} en fazla ${field.validation.maxLength} karakter olmalıdır`
            );
          }
          if (field.validation?.pattern) {
            stringSchema = stringSchema.regex(
              new RegExp(field.validation.pattern),
              `${field.label} geçersiz format`
            );
          }
          fieldSchema = stringSchema;
        } else {
          let optionalSchema = z.string();

          if (field.validation?.minLength) {
            optionalSchema = optionalSchema.min(
              field.validation.minLength,
              `${field.label} en az ${field.validation.minLength} karakter olmalıdır`
            );
          }
          if (field.validation?.maxLength) {
            optionalSchema = optionalSchema.max(
              field.validation.maxLength,
              `${field.label} en fazla ${field.validation.maxLength} karakter olmalıdır`
            );
          }
          if (field.validation?.pattern) {
            optionalSchema = optionalSchema.regex(
              new RegExp(field.validation.pattern),
              `${field.label} geçersiz format`
            );
          }

          fieldSchema = optionalSchema.optional().or(z.literal(""));
        }
        break;
      }
    }

    schemaFields[field.name] = fieldSchema;
  });

  return z.object(schemaFields);
};

export const validateCurrentStep = () => {
  const currentStep = getCurrentStep();
  const formData = onboardingState$.formData.peek();

  if (!currentStep) return false;

  try {
    const schema = createStepSchema(currentStep);
    schema.parse(formData);
    return true;
  } catch {
    return false;
  }
};

// Generate dynamic steps based on selected concerns
export const generateDynamicSteps = (concerns: string[]) => {
  console.log("[OnboardingState] 📋 Generating dynamic steps for concerns:", concerns);

  // IMPORTANT: Always start from base steps to avoid duplicates
  const baseSteps = [...dummySteps];
  const dynamicSteps: OnboardingStep[] = [];

  console.log("[OnboardingState] 📌 Starting with base steps:", baseSteps.map(s => s.id));

  // Add concern-specific steps
  concerns.forEach((concern) => {
    console.log(`[OnboardingState] 🔍 Processing concern: ${concern}`);
    const concernFields = concernQuestions[concern];
    if (concernFields) {
      const concernLabel = concernLabels[concern] || concern;
      const newStep = {
        id: `${concern}-details`,
        title: `${concernLabel} Detayları`,
        description: `${concernLabel} ile ilgili ayrıntılı bilgi verin`,
        fields: concernFields,
      };
      console.log(`[OnboardingState] ✅ Created dynamic step: ${newStep.id}`);
      dynamicSteps.push(newStep);
    } else {
      console.log(`[OnboardingState] ⚠️ No questions found for concern: ${concern}`);
    }
  });

  console.log("[OnboardingState] 📝 Dynamic steps created:", dynamicSteps.map(s => s.id));

  // Insert dynamic steps after photo-upload (index 2)
  const photoUploadIndex = baseSteps.findIndex((step) => step.id === "photo-upload");
  if (photoUploadIndex !== -1) {
    console.log(`[OnboardingState] 📍 Inserting ${dynamicSteps.length} dynamic steps after photo-upload (index ${photoUploadIndex})`);
    baseSteps.splice(photoUploadIndex + 1, 0, ...dynamicSteps);
  } else {
    console.log("[OnboardingState] ⚠️ Photo-upload not found, appending to end");
    baseSteps.push(...dynamicSteps);
  }

  console.log("[OnboardingState] 🎯 Final steps array:", baseSteps.map(s => s.id));
  console.log("[OnboardingState] 📊 Total steps:", baseSteps.length);

  // Update state
  onboardingState$.steps.set(baseSteps);
  onboardingState$.totalSteps.set(baseSteps.length);
};

// Reset to base steps
export const resetToBaseSteps = () => {
  console.log("[OnboardingState] Resetting to base steps");
  onboardingState$.steps.set(dummySteps);
  onboardingState$.totalSteps.set(dummySteps.length);
};