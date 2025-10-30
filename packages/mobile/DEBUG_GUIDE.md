# 🔧 Debug & Development Guide

This template includes a comprehensive debug system for testing all pages, components, and design elements.

## Quick Start

### 1. Welcome Screen - Debug Entry Point

When you start the app, you'll see the Welcome screen with a **🔧 Debug Mode** button at the bottom.

Click it to open the **Debug Navigator** - your main testing dashboard.

### 2. Debug Navigator Features

The Debug Navigator provides:
- **Categorized Routes**: All 29+ app routes organized by category
- **Category Filters**: Quick filter by Auth, Tabs, App, Components, or Debug routes
- **One-Click Navigation**: Jump to any screen instantly

#### Available Categories:

**Auth Routes** (10 screens)
- Welcome, Login, Register
- Verify Email, Verify Phone
- Create Password, Forgot Password
- Onboarding Form, Assessment Results

**Tab Routes** (4 screens)
- Home (Tabs)
- Appointments
- Clinics/Explore
- Profile

**App Routes** (9+ screens)
- Generate AI, Result
- Doctors, Hospitals, Specialties
- Doctor Detail, Hospital Detail
- Personal Info, Notifications

**Components** (3 screens)
- Component Showcase - All 27 components in one place
- Colors Palette - Complete color reference
- Typography - Font sizes, weights, families

### 3. Component Showcase

Visit `/debug/components` to see:
- All 27 UI components
- Real-world usage examples
- Interactive demonstrations
- Color swatches

### 4. Design System

#### Colors Palette (`/debug/colors`)
- Gray scale (50-900)
- Primary colors (primary, primaryLight, primaryDark)
- Status colors (success, warning, error, info)
- Text, background, and legacy colors
- Usage examples for each color

#### Typography (`/debug/typography`)
- Text variants (heading, subheading, body, caption)
- Font families (Manrope Regular, Bold, Light)
- Font sizes (xs to 2xl)
- Font weights (light to bold)

## Components Reference

### 27 Available Components:

**Core Components**
- Button, GradientButton, PlatformButton
- Text (with variants)
- Header, BackButton, Icon
- ScreenContainer, Backdrop

**Form Components**
- LabeledInput, PromptInput
- StyledDropdownPicker, Checkbox
- Slider, Chip

**Display Components**
- ProgressBar, Chip
- SkeletonCard, DoctorCard, HospitalCard
- SpecialityCard, UpcomingAppointmentCard

**Advanced Components**
- CustomTabBar (animated)
- AppModal (portal-based)
- DatePickerModal
- PhotoUploader
- DynamicField, DynamicStep

## Services & API

### 25 API Services Available:

**Core Services**
- http-client.ts - Axios configuration with interceptors
- query-client.ts - React Query setup

**Domain Services**
- auth.service.ts, user.service.ts
- appointment.service.ts, clinic.service.ts
- doctor services, hospital services
- Assessment, Review, Message services
- And many more...

### Usage Example:

```typescript
import { authService } from '@/services';

const { mutate: login } = authService.useLogin();

login({ email: 'user@example.com', password: 'password' });
```

## State Management

### Legend State (Global Observable State)

**Available Stores:**
- `authState$` - Authentication state
- `onboarding$` - Form progression state
- `modal$` - Modal management

### Example:

```typescript
import { authState$ } from '@/store/auth.state';

const token = authState$.token.get();
authState$.setAuthState(newToken, user);
```

### React Query (Server State)

Server state, caching, and data fetching with 20+ query keys.

## Styling System

### Tailwind CSS with NativeWind

Use Tailwind classes directly:
```tsx
<View className="bg-primary p-4 rounded-lg">
  <Text className="text-white font-bold">Hello</Text>
</View>
```

### Color Classes

```tsx
// Gray scale
<View className="bg-gray50 border border-gray200" />

// Primary
<View className="bg-primary text-white" />

// Status
<View className="bg-success text-white" />
<View className="bg-error text-white" />
```

## Hooks & Utilities

### Custom Hooks

**useAuth** (258 lines)
- State: token, user, isAuthenticated, isLoading
- Actions: setAuthState, resetAuthState
- Sub-hooks: useLogin, useRegister, useLogout

**useAssessment**
- Assessment operations

**useDatePicker**
- Date picker state management

### Utility Functions

- useAppFonts - Font loading
- useKeyboardAnimation - Keyboard-responsive animations
- Logger - Centralized logging
- haptics - Haptic feedback
- image - Image URL handling

## Development Workflow

### 1. Inspect a Component

1. Click "🔧 Debug Mode" on Welcome screen
2. Navigate to "Component Showcase"
3. View all 27 components with examples
4. Check colors in "Colors Palette"
5. Review fonts in "Typography"

### 2. Test a Page

1. Click "🔧 Debug Mode"
2. Select category (Auth, Tabs, App)
3. Click the route you want to test
4. Test all functionality
5. Use "← Back" button in header to return

### 3. Test a Service

Use the auth login/register screens to test:
- API services
- State management
- Error handling

### 4. Custom Testing

All pages are fully functional for testing:
- Click through all routes
- Interact with all components
- Test form submissions
- Verify state changes

## File Structure for Development

```
src/
├── components/           # 27 UI components
│   └── debug/           # Debug-specific components
├── screens/             # Screen implementations
│   ├── auth/            # Auth screens
│   ├── home/            # Home screens
│   └── debug/           # Debug screens
├── services/            # 25 API services
├── store/               # State management
├── hooks/               # Custom hooks
├── utils/               # Utilities
├── style/               # Colors, typography
├── lang/                # i18n translations
└── legend-kit/          # Utility library
```

## Tips for Template Development

### When Adding a New Page:
1. Create screen in `src/screens/`
2. Create route in `src/app/`
3. Add route to DebugNavigator in `src/components/debug/DebugNavigator.tsx`
4. Test via Debug Mode

### When Adding a New Component:
1. Create in `src/components/`
2. Add to Component Showcase
3. Test with various props
4. Document usage

### When Adding a Service:
1. Create in `src/services/`
2. Export from `src/services/index.ts`
3. Test with actual data
4. Add error handling

## Production Build

To build for production:

```bash
# Android
yarn android

# iOS
yarn ios

# Expo EAS Build
eas build
```

## Troubleshooting

### Debug Mode Not Showing?
1. Make sure you're on Welcome screen
2. Scroll down to see Debug button
3. Click "🔧 Debug Mode"

### Routes Not Loading?
1. Check `DebugNavigator.tsx` for route definition
2. Verify route file exists in `src/app/`
3. Check for typos in href paths

### Components Not Rendering?
1. Visit Component Showcase (`/debug/components`)
2. Check if component is imported
3. View error messages in console

## Questions?

Check the following files for guidance:
- `/README.md` - General setup
- `/ARCHITECTURE.md` - Project structure
- Component files - Implementation examples
- Service files - API usage patterns

---

**Happy Developing!** 🚀

Use this template as a starting point for your React Native projects.
