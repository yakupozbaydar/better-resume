# Hexa AI Template - Complete Development Guide

This is a production-ready React Native template with all components, services, state management, and design system pre-configured for rapid project development.

## Quick Start

### 1. App Entry Point

When you start the app, the router automatically redirects based on authentication:

```typescript
// src/app/index.tsx
if (isAuthenticated) {
  → /(tabs) - Main app navigation
} else {
  → /template-home - Template showcase & development dashboard
}
```

### 2. Template Home Dashboard

The first screen unauthenticated users see is **TemplateHome** - a comprehensive development dashboard showing:

- **🔧 Debug Mode** - Navigate to all pages and test components
- **🧩 Components** - View all 27 UI components with examples
- **🎨 Colors** - Complete color palette reference
- **📝 Typography** - Font sizes, weights, and families
- **📱 Auth Flow** - Complete authentication flow
- **🏪 App Routes** - Navigate to all app routes

Plus a features section highlighting:
- 27 Advanced UI Components
- 25 API Services with http-client
- Complete Auth Flow
- Legend State + React Query
- Multi-step Onboarding Form
- Internationalization (i18n)

## App Navigation Structure

```
/                          (Root Router - handles auth redirect)
├── /template-home         (Template Home - Development Dashboard)
│   └── Shows all template features and navigation
│
├── /debug/                (Debug Routes)
│   ├── navigator          (Debug Navigator - 29+ routes organized by category)
│   ├── components         (Component Showcase - All 27 components)
│   ├── colors            (Colors Palette - Complete color reference)
│   └── typography        (Typography - Font system reference)
│
├── /auth/                 (Authentication Routes)
│   ├── welcome           (Welcome screen with auth options)
│   ├── login             (Email/password login)
│   ├── register          (User registration)
│   ├── verify-email      (Email verification)
│   ├── verify-phone      (Phone verification)
│   ├── create-password   (Password creation)
│   ├── forgot-password   (Password recovery)
│   ├── onboarding-form   (Multi-step onboarding)
│   ├── assessment-results (Assessment results)
│   └── dummy-assessment-results (Example assessment)
│
├── /(tabs)/              (Main App Navigation - Custom tab bar)
│   ├── index             (Home tab)
│   ├── appointments      (Appointments tab)
│   ├── clinics          (Explore/Clinics tab)
│   └── profile          (User profile tab)
│
└── /[app-routes]/        (Feature Routes)
    ├── generate-ai       (AI generation screen)
    ├── result           (Results screen)
    ├── doctors          (Doctors list)
    ├── doctor-detail    (Doctor detail)
    ├── hospitals        (Hospitals list)
    ├── hospital-detail  (Hospital detail)
    ├── specialties      (Medical specialties)
    ├── personal-info    (User personal info)
    └── notifications    (User notifications)
```

## Debug Navigator

The Debug Navigator (`/debug/navigator`) provides organized access to all 29+ routes with category filtering:

### Categories:
- **Auth** (10 screens) - All authentication and onboarding screens
- **Tabs** (4 screens) - Tabbed app navigation
- **App** (9+ screens) - Feature routes
- **Components** (1 screen) - Component showcase
- **Debug** (2 screens) - Colors & Typography

### Features:
- One-click navigation to any route
- Category filtering for quick access
- Search by route name
- Displays full route paths

## Components (27 Total)

### Core Components
- `Button`, `GradientButton`, `PlatformButton` - Various button styles
- `Text` - Customizable text with variants
- `Header`, `BackButton` - Navigation headers
- `Icon` - Icon library
- `ScreenContainer`, `Backdrop` - Layout components

### Form Components
- `LabeledInput`, `PromptInput` - Text input variants
- `StyledDropdownPicker` - Dropdown selection
- `Checkbox`, `Chip` - Selection components
- `Slider` - Range selection

### Display Components
- `ProgressBar` - Progress indication
- `SkeletonCard`, `DoctorCard`, `HospitalCard` - Card components
- `SpecialityCard`, `UpcomingAppointmentCard` - Feature cards

### Advanced Components
- `CustomTabBar` - Animated bottom tab navigation
- `AppModal` - Portal-based modal system
- `DatePickerModal` - Date selection
- `PhotoUploader` - Image upload with camera/gallery
- `DynamicField`, `DynamicStep` - Form generation

## Services (25 Total)

### Infrastructure
- `http-client.ts` - Axios with interceptors, auto-token injection
- `query-client.ts` - React Query configuration

### Domain Services
- **Auth**: auth.service.ts, local-auth.service.ts, user.service.ts
- **Appointments**: appointment.service.ts
- **Clinics**: clinic.service.ts, clinic-doctor.service.ts, clinic-service.service.ts
- **AI Assessment**: ai-assessment.service.ts
- **User Data**: dependent.service.ts, user-insurance.service.ts
- **Content**: favorite.service.ts, review.service.ts, message.service.ts
- **Search & Discovery**: search.service.ts, campaign.service.ts, event.service.ts
- **Other**: request.service.ts, subscription.service.ts, support-ticket.service.ts, tourism-clinic.service.ts, insurance-provider.service.ts

### Usage Example
```typescript
import { authService } from '@/services';

const { mutate: login } = authService.useLogin();
login({ email: 'user@example.com', password: 'password' });
```

## State Management

### Legend State (Observable Reactive State)
```typescript
import { authState$ } from '@/store/auth.state';

// Read state
const token = authState$.token.get();

// Modify state
authState$.setAuthState(newToken, user);
```

**Available Stores:**
- `authState$` - Authentication state & callbacks
- `onboarding$` - Multi-step form progression (41KB)
- `modal$` - Modal management
- Configured with MMKV persistence & encryption

### React Query (Server State)
- 20+ query keys for caching
- Automatic data fetching and synchronization
- Built-in error handling

## Styling System

### Tailwind CSS + NativeWind
Use Tailwind classes directly in React Native:

```typescript
<View className="bg-primary p-4 rounded-lg">
  <Text className="text-white font-bold">Hello</Text>
</View>
```

### Color System (40+ Colors)
- **Primary**: primary, primaryLight, primaryDark (#0066FF, #E6F0FF, #0052CC)
- **Gray Scale**: gray50 through gray900
- **Status**: success, warning, error, info
- **Text**: textPrimary, textSecondary, textLight
- **Legacy**: dark, light, blue, purple, red, fuchsia, lightBlue, green, star

### Complete Color Reference
Visit `/debug/colors` to see all colors with hex values and usage examples.

## Hooks

### Custom Hooks
- `useAuth()` (258 lines) - Authentication with sub-hooks (login, register, logout)
- `useAssessment()` - Assessment operations
- `useDatePicker()` - Date picker state management

### Utility Hooks
- `useAppFonts` - Font loading
- `useKeyboardAnimation` - Keyboard-responsive animations
- `useGoBackHandler` - Native back button handling
- `usePlatformAuth` - Platform-specific authentication

### Utilities
- `Logger` - Centralized logging
- `haptics` - Haptic feedback
- `image` - Image URL handling

## File Structure

```
src/
├── app/                    # Expo Router routes
│   ├── (tabs)/            # Tab navigation group
│   ├── auth/              # Authentication routes
│   ├── debug/             # Debug routes
│   └── [feature-routes]/  # App feature routes
│
├── components/            # 27 UI components
│   └── debug/            # Debug-specific components
│
├── screens/              # Screen implementations
│   ├── auth/            # Auth screens
│   ├── debug/           # Debug screens
│   └── [feature]/       # Feature screens
│
├── services/            # 25 API services
│   ├── http-client.ts
│   ├── query-client.ts
│   └── [domain-services]
│
├── store/               # State management
│   ├── auth.state.ts
│   ├── onboarding.state.ts
│   ├── modal.ts
│   └── setup.ts
│
├── hooks/               # Custom React hooks
│   ├── useAuth.ts
│   ├── useAssessment.ts
│   ├── useDatePicker.ts
│   └── others
│
├── utils/               # Utilities & helpers
│   ├── useAppFonts.ts
│   ├── Logger.ts
│   ├── haptics.ts
│   └── others
│
├── style/               # Design system
│   ├── colors.ts
│   ├── constants.ts
│   └── tw.ts
│
├── lang/                # Internationalization
│   ├── index.ts
│   └── locales/
│       ├── en.ts
│       └── tr.ts
│
└── legend-kit/          # Custom utility library
```

## Development Workflow

### 1. Test a Component
1. Go to `/debug/components` (Component Showcase)
2. View all 27 components with examples
3. Check colors at `/debug/colors`
4. Review typography at `/debug/typography`

### 2. Test a Page
1. Open `/debug/navigator` (Debug Navigator)
2. Select a category (Auth, Tabs, App)
3. Click the route you want to test
4. Use back button to return

### 3. Add a New Page
1. Create screen in `src/screens/[category]/YourScreen.tsx`
2. Create route in `src/app/[category]/your-route.tsx`
3. Add to DebugNavigator in `src/components/debug/DebugNavigator.tsx`
4. Test via `/debug/navigator`

### 4. Add a New Component
1. Create in `src/components/YourComponent.tsx`
2. Add to Component Showcase in `src/screens/debug/ComponentShowcase.tsx`
3. Test with various props
4. Document usage

### 5. Add a New Service
1. Create in `src/services/your-domain.service.ts`
2. Export from `src/services/index.ts`
3. Test with actual API data
4. Add error handling

## Configuration Files

### Key TypeScript Configuration
```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "react",
    "paths": {
      "@/*": ["./src/*"],
      "@legend-kit": ["./src/legend-kit"]
    }
  }
}
```

### Tailwind Configuration
Complete color system with safelist patterns for all colors (40+).

### Metro Configuration
Configured for monorepo support with proper watch folders.

### ESLint Configuration
ESLint 9.0.0+ flat config format (eslint.config.mjs).

## Tech Stack

- **React**: 19.0.0
- **React Native**: 0.79.6
- **Expo**: 53.0.0
- **TypeScript**: 5.8.3
- **Tailwind CSS**: With NativeWind for React Native
- **State**: Legend State (observable) + React Query
- **Forms**: React Hook Form + Zod validation
- **API**: Axios with interceptors
- **Routing**: Expo Router (file-based)
- **Icons**: React Native Vector Icons
- **UI Animations**: Reanimated 3
- **Modals**: Portal-based system
- **i18n**: Multi-language support (EN, TR)

## Building & Deployment

### Development
```bash
# Start the app
yarn start

# Android
yarn android

# iOS
yarn ios
```

### Production
```bash
# Build for production
eas build

# Android
eas build --platform android

# iOS
eas build --platform ios
```

## Tips & Best Practices

1. **Always test via Debug Navigator** - Use `/debug/navigator` to test pages in isolation
2. **Check component examples** - `/debug/components` shows usage patterns
3. **Use type definitions** - TypeScript types are defined for all components and services
4. **Follow naming conventions** - Services use `*.service.ts`, hooks use `use*.ts`
5. **Use path aliases** - Import from `@/` instead of relative paths
6. **State management** - Use Legend State for UI state, React Query for server state
7. **Error handling** - All services have built-in error handling
8. **Internationalization** - Use translations for text: `import { i18n } from '@/lang'`

## Documentation Files

- **DEBUG_GUIDE.md** - Detailed debug system guide
- **TEMPLATE_GUIDE.md** - This file
- **Component files** - Implementation examples
- **Service files** - API usage patterns
- **Hook files** - State management patterns

## Troubleshooting

### Routes not loading?
1. Check `DebugNavigator.tsx` for route definition
2. Verify route file exists in `src/app/`
3. Check for typos in href paths
4. Make sure route exports a React component as default

### Components not rendering?
1. Visit `/debug/components`
2. Check if component is imported in ComponentShowcase
3. View error messages in console
4. Check component props in example usage

### Type errors?
1. Run `yarn lint` to check for issues
2. Run `npx tsc --noEmit` to verify TypeScript
3. Check path aliases in `tsconfig.json`
4. Clear `node_modules` and reinstall: `yarn install`

### Services not responding?
1. Check API endpoint in service file
2. Verify http-client interceptors
3. Check authentication token in state
4. Monitor network requests in React Native Debugger

---

**Template Version**: 1.0.0
**Last Updated**: October 2025
**Status**: Production Ready

Happy Developing! 🚀
