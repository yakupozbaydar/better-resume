# 📱 JobMatch Mobile App - Roadmap & Development Plan

## 🎯 Uygulama Özeti / App Overview

JobMatch mobil uygulaması, kullanıcılara iş ilanlarını parse etmeye, CV'lerini optimize etmeye ve başvurularını takip etmeye yardımcı olan bir React Native/Expo uygulamasıdır.

**Tech Stack:**
- React Native + Expo
- TypeScript
- React Router (expo-router)
- TanStack Query (veri yönetimi)
- React Hook Form + Zod (form validation)
- Tailwind CSS (NativeWind)
- legendstae (state management)

---

## 📋 Uygulama Akışı / App Flow

```
┌─────────────────────────────────────────────────────────────┐
│                         SPLASH SCREEN                       │
└────────────────┬────────────────────────────────────────────┘
                 │
         ┌───────▼────────┐
         │   LOGGED IN?   │
         └───┬────────┬───┘
             │        │
          YES│        │NO
             │        │
    ┌────────▼───┐  ┌─┴──────────────┐
    │    HOME    │  │   AUTH STACK   │
    │  (Tabs)    │  │   (Onboarding) │
    └────────────┘  └────────────────┘
             │             │
             └─────┬───────┘
                   │
              ┌────▼─────────────────┐
              │   Backend API Call   │
              │   (http://localhost) │
              └──────────────────────┘
```

---

## 🔐 Authentication Flow

### 1. Welcome / Onboarding
- **File:** `src/app/auth/welcome.tsx`
- **Purpose:** İlk giriş ekranı, sign up ve login butonları
- **Features:**
  - App tanıtımı
  - Login / Register navigasyonu
  - Splash animasyonları

### 2. Register (Kayıt)
- **File:** `src/app/auth/register.tsx`
- **Current State:** Var ama backend ile entegre değil
- **Needs Update:**
  - Email + Password validation
  - Backend `/api/v1/auth/register` call
  - Error handling
  - Loading states
  - Success → Verify Email screen

### 3. Email Verification
- **File:** `src/app/auth/verify-email.tsx`
- **Purpose:** Email doğrulama kodu gönder/kontrol et
- **Features:**
  - OTP input
  - Resend email
  - Error handling

### 4. Login (Giriş)
- **File:** `src/app/auth/login.tsx`
- **Current State:** Partially implemented
- **Needs Update:**
  - Form validation (✅ Done with Zod)
  - Backend `/api/v1/auth/login` call (❌ Need to implement)
  - Token storage (AsyncStorage)
  - Error handling
  - Remember me (optional)

### 5. Forgot Password
- **File:** `src/app/auth/forgot-password.tsx`
- **Purpose:** Şifremi unuttum akışı
- **Features:**
  - Email input
  - Reset link gönder
  - Password create screen

### 6. Create Password
- **File:** `src/app/auth/create-password.tsx`
- **Purpose:** Yeni şifre oluştur
- **Features:**
  - Password confirmation
  - Strength indicator
  - Backend `/api/v1/auth/reset-password` call

---

## 🏠 Home / Dashboard Screens

### 1. Home (Tab - Ana Ekran)
- **File:** `src/app/(tabs)/index.tsx`
- **Current State:** Template ekran
- **Needs:**
  - Dashboard card'ları:
    - İş sayısı
    - Başvuru sayısı
    - Match score özeti
  - Recent jobs list
  - Quick actions
  - Stats widget

**Layout:**
```
┌─────────────────────┐
│   Dashboard Stats   │ (Cards)
├─────────────────────┤
│  Recent Job Posts   │ (Horizontal scroll)
├─────────────────────┤
│  Quick Actions      │ (Buttons)
│ - Add Job URL       │
│ - View Applications │
│ - Edit CV           │
├─────────────────────┤
│   Bottom Tab Bar    │
└─────────────────────┘
```

---

## 💼 Job Listing Screens

### 1. Jobs List Screen
- **New File:** `src/app/(tabs)/jobs.tsx`
- **Purpose:** Tüm job listings göster
- **Features:**
  - List view with pagination
  - Filter by status (saved, applied, etc)
  - Filter by platform (LinkedIn, Indeed, etc)
  - Search functionality
  - Pull-to-refresh

### 2. Add Job URL Screen
- **New File:** `src/app/jobs/add-job.tsx`
- **Purpose:** Job URL ekle ve parse et
- **Features:**
  - URL input
  - Auto-detect platform
  - Job preview
  - Save/Cancel buttons
  - Background job analysis

### 3. Job Detail Screen
- **New File:** `src/app/jobs/[id].tsx`
- **Purpose:** Job detaylarını göster
- **Features:**
  - Job info (title, company, salary)
  - Requirements list
  - Responsibilities
  - Skills required
  - Match score (CV ile karşılaştırma)
  - Analysis result (AI)
  - Apply button
  - Notes field

### 4. Job Analysis Screen
- **New File:** `src/app/jobs/[id]/analysis.tsx`
- **Purpose:** AI analysis sonuçlarını göster
- **Features:**
  - Requirements breakdown
  - Required vs available skills
  - Missing skills
  - Improvement suggestions
  - CV generation option

---

## 📄 CV Management Screens

### 1. My CV Screen (Tab)
- **New File:** `src/app/(tabs)/cv.tsx`
- **Purpose:** Base CV'yi yönet
- **Features:**
  - CV preview
  - Edit CV sections
  - CV templates selector
  - CV versions list
  - Download/Export option

### 2. Edit CV Screen
- **New File:** `src/app/cv/edit.tsx`
- **Purpose:** CV bilgilerini düzenle
- **Sections:**
  - Personal Info
  - Summary
  - Experience
  - Education
  - Skills
  - Languages
  - Certifications
  - Projects
  - etc.

### 3. CV Templates Screen
- **File:** Update `src/app/(tabs)/cv.tsx`
- **Purpose:** CV şablonlarını seç
- **Features:**
  - Template cards (grid view)
  - Template preview
  - Template details
  - Select template button

### 4. CV Versions Screen
- **New File:** `src/app/cv/versions.tsx`
- **Purpose:** İş-spesifik CV'ler
- **Features:**
  - Versions list (created for which job)
  - Match score
  - Created date
  - View/Download
  - Delete option

### 5. Generate CV Screen
- **New File:** `src/app/cv/generate.tsx`
- **Purpose:** Belirli bir job için CV oluştur
- **Features:**
  - Select job listing
  - Select template
  - Preview optimized CV
  - Match score display
  - Suggestions
  - Generate/Save button

---

## 📝 Application Tracking Screens

### 1. Applications Tab
- **File:** Update `src/app/(tabs)/appointments.tsx` → `applications.tsx`
- **Purpose:** Başvuruları takip et
- **Features:**
  - Applications list
  - Filter by status (pending, applied, interviewing, rejected, offered)
  - Sort by applied date, priority
  - Pull-to-refresh

### 2. Application Detail Screen
- **New File:** `src/app/applications/[id].tsx`
- **Purpose:** Başvuru detayları
- **Features:**
  - Job info
  - Application date
  - Current status
  - Interview dates
  - Contact person info
  - Notes
  - Activity timeline
  - Update status button

### 3. Add Application Screen
- **New File:** `src/app/applications/add.tsx`
- **Purpose:** Yeni başvuru ekle
- **Features:**
  - Select job from list
  - Applied date picker
  - Status selector
  - CV version selector
  - Contact info
  - Notes
  - Save button

### 4. Application Stats Screen
- **New File:** `src/app/applications/stats.tsx`
- **Purpose:** Başvuru istatistikleri
- **Features:**
  - Total applications
  - By status breakdown (pie chart)
  - Success rate
  - Average time to response
  - Monthly trend

---

## 👤 Profile & Settings Screens

### 1. Profile Tab
- **File:** Update `src/app/(tabs)/profile.tsx`
- **Purpose:** Kullanıcı profili ve ayarlar
- **Features:**
  - User info (name, email, phone)
  - Avatar
  - Edit profile button
  - My CV link
  - Preferences
  - About app
  - Logout button

### 2. Edit Profile Screen
- **New File:** `src/app/profile/edit.tsx`
- **Purpose:** Profil bilgilerini düzenle
- **Features:**
  - Full name
  - Email
  - Phone
  - Avatar upload
  - Bio/Summary
  - Social links

### 3. Settings Screen
- **New File:** `src/app/profile/settings.tsx`
- **Purpose:** Uygulama ayarları
- **Features:**
  - Language selection
  - Notification preferences
  - Theme (light/dark)
  - API settings (dev)

### 4. About Screen
- **New File:** `src/app/profile/about.tsx`
- **Purpose:** Hakkında bilgisi
- **Features:**
  - App version
  - Build info
  - Terms of service
  - Privacy policy
  - Contact us

---

## 🔌 API Integration Points

### Authentication Endpoints
```
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
GET  /api/v1/auth/profile
PUT  /api/v1/auth/profile
```

### Job Endpoints
```
POST /api/v1/jobs/parse
GET  /api/v1/jobs
GET  /api/v1/jobs/:id
POST /api/v1/jobs/:id/analyze
PUT  /api/v1/jobs/:id
DELETE /api/v1/jobs/:id
```

### CV Endpoints
```
GET  /api/v1/cv/my-cv
PUT  /api/v1/cv/my-cv
GET  /api/v1/cv/templates
POST /api/v1/cv/generate
GET  /api/v1/cv/versions
GET  /api/v1/cv/versions/:id
GET  /api/v1/cv/export/:id
```

### Application Endpoints
```
POST /api/v1/applications
GET  /api/v1/applications
GET  /api/v1/applications/stats
GET  /api/v1/applications/:id
PUT  /api/v1/applications/:id
DELETE /api/v1/applications/:id
```

---

## 🛠️ Development Checklist

### Phase 1: Authentication (High Priority)
- [ ] Update Register screen with backend
- [ ] Update Login screen with backend
- [ ] Implement token storage (AsyncStorage)
- [ ] Implement token refresh logic
- [ ] Setup API client with interceptors
- [ ] Update auth navigation guard
- [ ] Test login/register flow

### Phase 2: Home & Dashboard (High Priority)
- [ ] Create home dashboard layout
- [ ] Fetch and display stats
- [ ] Display recent jobs
- [ ] Add quick action buttons
- [ ] Setup refresh mechanism

### Phase 3: Job Management (High Priority)
- [ ] Create jobs list screen
- [ ] Implement job filtering/search
- [ ] Create job detail screen
- [ ] Create add job screen
- [ ] Setup background analysis job
- [ ] Job analysis results screen

### Phase 4: CV Management (Medium Priority)
- [ ] Create CV edit screen
- [ ] Implement CV sections
- [ ] Create CV templates screen
- [ ] Create CV versions screen
- [ ] Generate optimized CV screen
- [ ] CV export/download

### Phase 5: Application Tracking (Medium Priority)
- [ ] Create applications list screen
- [ ] Create application detail screen
- [ ] Create add application screen
- [ ] Application statistics screen
- [ ] Status update functionality

### Phase 6: Profile & Settings (Low Priority)
- [ ] Update profile screen
- [ ] Create edit profile screen
- [ ] Settings screen
- [ ] About screen

---

## 📁 Folder Structure (Target)

```
src/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx                 (Home/Dashboard)
│   │   ├── jobs.tsx                  (NEW)
│   │   ├── cv.tsx                    (NEW)
│   │   ├── applications.tsx           (UPDATE from appointments)
│   │   └── profile.tsx               (UPDATE)
│   ├── auth/
│   │   ├── welcome.tsx
│   │   ├── login.tsx                 (UPDATE)
│   │   ├── register.tsx              (UPDATE)
│   │   ├── verify-email.tsx
│   │   ├── forgot-password.tsx
│   │   ├── create-password.tsx
│   │   └── [other auth screens]
│   ├── jobs/
│   │   ├── add-job.tsx               (NEW)
│   │   ├── [id].tsx                  (NEW)
│   │   └── [id]/
│   │       └── analysis.tsx          (NEW)
│   ├── cv/
│   │   ├── edit.tsx                  (NEW)
│   │   ├── versions.tsx              (NEW)
│   │   └── generate.tsx              (NEW)
│   ├── applications/
│   │   ├── [id].tsx                  (NEW)
│   │   ├── add.tsx                   (NEW)
│   │   └── stats.tsx                 (NEW)
│   ├── profile/
│   │   ├── edit.tsx                  (NEW)
│   │   ├── settings.tsx              (NEW)
│   │   └── about.tsx                 (NEW)
│   └── _layout.tsx
├── components/
│   ├── [existing components]
│   ├── JobCard.tsx                   (NEW)
│   ├── CVCard.tsx                    (NEW)
│   ├── ApplicationCard.tsx           (NEW)
│   └── StatCard.tsx                  (NEW)
├── hooks/
│   ├── useAuth.ts                    (UPDATE)
│   ├── useJobs.ts                    (NEW)
│   ├── useCV.ts                      (NEW)
│   ├── useApplications.ts            (NEW)
│   └── useProfile.ts                 (NEW)
├── services/
│   ├── api.ts                        (CREATE - API client)
│   ├── authService.ts                (NEW)
│   ├── jobService.ts                 (NEW)
│   ├── cvService.ts                  (NEW)
│   └── applicationService.ts         (NEW)
├── store/
│   ├── authStore.ts                  (NEW - Legendstate)
│   ├── jobStore.ts                   (NEW)
│   ├── cvStore.ts                    (NEW)
│   └── applicationStore.ts           (NEW)
└── utils/
    ├── [existing utils]
    ├── apiClient.ts                  (UPDATE)
    ├── tokenStorage.ts               (NEW)
    └── validators.ts                 (NEW)
```

---

## 🎨 UI/UX Considerations

### Color Scheme
- Primary: Blue (#007AFF)
- Secondary: Gray (#F2F2F7)
- Success: Green (#34C759)
- Warning: Orange (#FF9500)
- Danger: Red (#FF3B30)

### Typography
- Heading: 32px, Bold
- Subheading: 20px, Semi-bold
- Body: 16px, Regular
- Caption: 14px, Regular

### Spacing
- xs: 4px
- sm: 8px
- md: 12px
- lg: 16px
- xl: 20px
- 2xl: 24px

---

## 🚀 Development Timeline (Estimated)

| Phase | Task | Days | Priority |
|-------|------|------|----------|
| 1 | Authentication | 3 | 🔴 High |
| 2 | Dashboard/Home | 2 | 🔴 High |
| 3 | Jobs Management | 4 | 🔴 High |
| 4 | CV Management | 4 | 🟡 Medium |
| 5 | Application Tracking | 3 | 🟡 Medium |
| 6 | Profile & Settings | 2 | 🟢 Low |
| - | Testing & Polish | 2 | 🔴 High |
| **TOTAL** | **All** | **~20 days** | - |

---

## 📱 Current App Status

### ✅ Already Implemented
- Auth screens template (Login, Register, etc)
- UI components (Button, Input, etc)
- Routing structure (expo-router)
- Form validation setup (react-hook-form + Zod)
- Styling (Tailwind CSS / NativeWind)

### ❌ Still Needed
- Backend API integration
- State management (Legendstate stores)
- Data fetching hooks (TanStack Query)
- Service layer
- Most feature screens
- Proper error handling
- Loading states
- Empty states

---

## 🔧 Common Tasks During Development

### API Call Template
```typescript
// hooks/useExample.ts
import { useMutation, useQuery } from "@tanstack/react-query";
import { exampleService } from "@/services/exampleService";

export const useExample = () => {
  return useQuery({
    queryKey: ["example"],
    queryFn: () => exampleService.get(),
  });
};
```

### Form Template
```typescript
// Using react-hook-form + Zod
const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const { control, handleSubmit } = useForm({
  resolver: zodResolver(schema),
});
```

### Navigation Template
```typescript
import { router } from "expo-router";

// Navigate
router.push("/jobs");

// Replace
router.replace("/auth/login");

// Go back
router.back();
```

---

## 📚 Useful Resources

- **Expo Router:** https://expo.github.io/router
- **React Hook Form:** https://react-hook-form.com/
- **Zod:** https://zod.dev/
- **TanStack Query:** https://tanstack.com/query
- **NativeWind:** https://www.nativewind.dev/

---

## ✨ Next Steps

1. **Backend API Hazır:** ✅ (done)
2. **Auth Screens Update:** 👉 Start here
   - Register endpoint integration
   - Login endpoint integration
   - Token storage
3. **Home Screen:** Next priority
4. **Job Management:** Follow up

---

**Last Updated:** 30 Ekim 2024
**Status:** 🚀 Ready for Development
