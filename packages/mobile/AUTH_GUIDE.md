# 🔐 Legendstate Auth Sistemi - Kurulum ve Kullanım

> Mevcut yapı: Legendstate Observable + React Query + Zod Validation

## 📁 Dosya Yapısı

```
packages/mobile/src/
├── store/
│   └── auth.state.ts          ← Legendstate Observable (State yönetimi)
├── services/
│   ├── http-client.ts         ← Axios + Token management
│   ├── auth.service.ts        ← API endpoints
│   └── types.ts               ← Type definitions
├── hooks/
│   └── useAuth.ts             ← Auth hooks (useLogin, useRegister, vb.)
└── screens/auth/
    ├── Login.tsx              ← Login screen
    └── Register.tsx           ← Register screen
```

---

## 🎯 Sistem Akış

```
┌────────────────────────────────────┐
│      Login/Register Screen         │
│  (useForm + Zod validation)        │
└───────────┬────────────────────────┘
            │
            ↓
┌────────────────────────────────────┐
│   useLogin() / useRegister()       │
│   (React Query Mutation)           │
└───────────┬────────────────────────┘
            │
            ↓
┌────────────────────────────────────┐
│    authService.login/register()    │
│    (HTTP POST request)             │
└───────────┬────────────────────────┘
            │
            ↓
┌────────────────────────────────────┐
│     Backend API Response           │
│   (token + user data)              │
└───────────┬────────────────────────┘
            │
            ↓
┌────────────────────────────────────┐
│   authState$.setAuthState()        │
│   (Legendstate Observable)         │
├────────────────────────────────────┤
│   - Token set                      │
│   - User set                       │
│   - isAuthenticated = true         │
│   - onLogin callbacks triggered    │
│   - MMKV persist                   │
└───────────┬────────────────────────┘
            │
            ↓
┌────────────────────────────────────┐
│   Otomatik Redirect                │
│   → /(tabs) anasayfa               │
└────────────────────────────────────┘
```

---

## 💾 State Management (auth.state.ts)

### Observable Yapısı

```typescript
authState$ = {
  // State (Persisted)
  token: string | null,
  user: User | null,
  isAuthenticated: boolean,
  isLoading: boolean,

  // Actions
  setAuthState(token, user),
  resetAuthState(),
  setLoading(loading),
  updateUser(userUpdate),
  registerCallback(event, callback),
  unregisterCallback(event, callback)
}
```

### Persistence (MMKV)

```typescript
syncObservable(authState$, {
  persist: {
    name: "auth_state",
    plugin: ObservablePersistMMKV,  // ← React Native hızlı storage
  },
});
```

**Avantajlar:**
- ✅ Veritabanı sorgusu yok
- ✅ App başlangıcında otomatik restore
- ✅ Ana thread'ı bloke etmiyor
- ✅ Encryped (güvenli)

### Event Callbacks

```typescript
authCallbacks = {
  onLogin: [],           // Giriş yapıldığında
  onLogout: [],          // Çıkış yapıldığında
  onAuthStateChange: []  // Auth durumu değiştiğinde
}
```

---

## 🪝 Hooks (useAuth.ts)

### `useAuth()` - Ana Hook

Tüm state ve action'lara erişim:

```typescript
const {
  // Observable state (reactive)
  token,              // AccessToken
  user,               // User info
  isAuthenticated,    // Boolean
  isLoading,          // Loading state

  // Actions
  setAuthState,
  resetAuthState,
  setLoading,
  updateUser,

  // Event callbacks
  registerCallback,
  unregisterCallback,

  // Non-reactive helpers
  helpers: {
    getCurrentUser(),
    isAuthenticated(),
    getToken()
  }
} = useAuth();
```

### `useLogin()` - Giriş Mutation

```typescript
const { mutate: login, isPending, error } = useLogin();

login(
  { email: "user@example.com", password: "password123" },
  {
    onSuccess: () => console.log("✅ Giriş başarılı"),
    onError: (error) => console.log("❌ Hata:", error.message)
  }
);

// Otomatik işlemler:
// ✅ authState$ güncelle
// ✅ httpClient token set et
// ✅ onLogin callbacks çalıştır
// ✅ /(tabs) redirect et
```

### `useRegister()` - Kayıt Mutation

```typescript
const { mutate: register, isPending, error } = useRegister();

register(
  {
    email: "newuser@example.com",
    fullName: "Ahmet Yılmaz",
    password: "password123"
  },
  {
    onSuccess: () => console.log("✅ Kayıt başarılı"),
    onError: (error) => console.log("❌ Hata:", error.message)
  }
);

// Kayıttan sonra login flow gibi işler
```

### `useLogout()` - Çıkış

```typescript
const logout = useLogout();

logout();

// Otomatik işlemler:
// ✅ Backend'e logout request
// ✅ Token temizle
// ✅ User temizle
// ✅ onLogout callbacks çalıştır
// ✅ Auth state reset et
```

### `useAuthCallback()` - Event Listener

```typescript
// Giriş yapıldığında
useAuthCallback("onLogin", () => {
  console.log("Kullanıcı giriş yaptı");
  // Analytics, notification setup, cache sync, vb.
});

// Çıkış yapıldığında
useAuthCallback("onLogout", () => {
  console.log("Kullanıcı çıkış yaptı");
  // Cache temizle, notification unsubscribe, vb.
});

// Otomatik cleanup: Component unmount → callback kaldırılır
```

### `useRequireAuth()` - Protected Routes

```typescript
// Korunan screen'ler
const isAuthenticated = useRequireAuth();

if (!isAuthenticated) {
  return <LoadingIndicator />;
}

return <YourContent />;

// Giriş yapmamışsa otomatik /auth/welcome'e yönlendir
```

### `useRedirectIfAuthenticated()` - Auth Routes Protection

```typescript
// Login/Register screen'ler
const shouldShowLogin = useRedirectIfAuthenticated();

if (!shouldShowLogin) {
  return <LoadingIndicator />;
}

return <LoginForm />;

// Giriş yapmışsa otomatik /(tabs)'e yönlendir
```

---

## 🔌 API Service (auth.service.ts)

```typescript
class AuthService {
  async login(credentials: LoginRequest): Promise<ApiResponse<AuthResponse>>
  async register(data: RegisterRequest): Promise<ApiResponse<AuthResponse>>
  async getProfile(): Promise<ApiResponse<any>>
  async updateProfile(data): Promise<ApiResponse<any>>
  async logout(): Promise<ApiResponse<void>>

  setToken(token): void
  getToken(): string | null
}
```

### Backend Endpoints

```
POST   /api/v1/auth/login          ← Email + password
POST   /api/v1/auth/register       ← Email + password + fullName
GET    /api/v1/auth/profile        ← Profil bilgisi
PUT    /api/v1/auth/profile        ← Profil güncelle
POST   /api/v1/auth/logout         ← Çıkış
POST   /api/v1/auth/refresh        ← Token yenile (gelecek)
```

---

## 📱 Login Screen Örneği (Login.tsx)

```typescript
export const Login = () => {
  // 1. Zaten giriş yapmış ise yönlendir
  useRedirectIfAuthenticated();

  // 2. Form state (react-hook-form + zod)
  const { control, handleSubmit, formState: { errors, isValid } } = useForm({
    resolver: zodResolver(loginSchema),
    // ...
  });

  // 3. Login mutation
  const loginMutation = useLogin();

  // 4. Submit handler
  const onSubmit = (data) => {
    loginMutation.mutate({
      email: data.email,
      password: data.password
    });
  };

  return (
    <ScrollView>
      {/* Email input */}
      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <LabeledInput {...} />
        )}
      />

      {/* Password input */}
      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <LabeledInput password {...} />
        )}
      />

      {/* Error message */}
      {loginMutation.error && (
        <Text>{loginMutation.error.message}</Text>
      )}

      {/* Login button */}
      <Button
        title={loginMutation.isPending ? "Giriş yapılıyor..." : "Giriş Yap"}
        disabled={!isValid || loginMutation.isPending}
        onPress={handleSubmit(onSubmit)}
      />

      {/* Kayıt ol link */}
      <TouchableOpacity onPress={() => router.push("/auth/register")}>
        <Text>Kayıt ol</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};
```

---

## 📝 Register Screen Örneği (Register.tsx)

Login.tsx ile aynı pattern:

1. `useRedirectIfAuthenticated()` - Zaten giriş yapmışsa yönlendir
2. `useForm()` - Form validation
3. `useRegister()` - Mutation
4. Form UI
5. Submit handler

```typescript
const onSubmit = (data) => {
  registerMutation.mutate({
    email: data.email,
    fullName: data.fullName,
    password: data.password
  });
};
```

---

## 🔄 State Değişim Akışı

### Giriş Yapıldığında

```
Login screen
  ↓
login() mutation
  ↓
POST /auth/login
  ↓
Response: { accessToken, refreshToken, user }
  ↓
authState$.setAuthState(accessToken, user)
  ↓
├─ token = accessToken
├─ user = user
├─ isAuthenticated = true
├─ httpClient.setToken(accessToken)
├─ onLogin callbacks triggered
├─ MMKV persist
└─ router.replace("/(tabs)")
```

### Çıkış Yapıldığında

```
Logout button
  ↓
useLogout()
  ↓
authState$.resetAuthState()
  ↓
├─ POST /auth/logout
├─ onLogout callbacks triggered
├─ token = null
├─ user = null
├─ isAuthenticated = false
├─ httpClient.setToken(null)
├─ MMKV cleared
└─ router triggered (useRedirectIfAuthenticated)
```

---

## 🛡️ Güvenlik Özellikleri

### Token Yönetimi

- ✅ Access token HTTP client'ında tutulur
- ✅ Token MMKV'de persist edilir
- ✅ Her request'te Authorization header'a eklenir
- ✅ Token geçerli mi kontrolü (gelecek: JWT decode)

### HTTP Client Interceptors

```typescript
// Request interceptor
- Authorization header ekle
- Token varsa Bearer token format'ında gönder

// Response interceptor
- 401 Unauthorized → logout
- 403 Forbidden → retry with refresh token (gelecek)
- Error logging
```

### Session Persistence

```typescript
// App restart'ında
1. MMKV'den token ve user load et
2. Token geçerliliğini kontrol et
3. Backend'den profil bilgisi sync et
4. authState$ update et
5. App ready
```

---

## 🚀 Best Practices

### 1. Token Erişimi

```typescript
// ✅ Doğru (Reactive - component re-render olur)
const { token } = useAuth();
if (token) { /* use token */ }

// ✅ Doğru (Non-reactive - tek seferlik)
const token = getToken();

// ❌ Yanlış (Direct state access)
const token = authState$.token.get();
```

### 2. User Güncellemesi

```typescript
// ✅ Doğru
const { updateUser } = useAuth();
updateUser({ fullName: "Yeni İsim" });

// ❌ Yanlış
authState$.user.set({ ...user, fullName: "Yeni İsim" });
```

### 3. Protected Screens

```typescript
export function ProtectedScreen() {
  // ZORUNLU - Redirect handling
  const isAuthenticated = useRequireAuth();

  if (!isAuthenticated) {
    return <LoadingIndicator />;
  }

  return <Content />;
}
```

### 4. Event Listeners

```typescript
// ✅ Cleanup otomatik (unmount'ta)
useAuthCallback("onLogin", () => {
  syncWithServer();
});

// ✅ Multiple callbacks
useAuthCallback("onLogout", () => {
  clearCache();
});

useAuthCallback("onLogout", () => {
  unsubscribeNotifications();
});
```

### 5. Error Handling

```typescript
const { mutate: login, error, isPending } = useLogin();

{error && (
  <View className="bg-red-100 p-3 rounded">
    <Text>{error.message}</Text>
  </View>
)}
```

---

## 📊 State Tree

```typescript
authState$ = {
  // Root state
  token: string | null
  user: {
    id: string
    email: string
    fullName: string
    role: string
    createdAt: string
    updatedAt: string
  } | null
  isAuthenticated: boolean
  isLoading: boolean

  // Methods
  setAuthState(token, user)
  resetAuthState()
  setLoading(loading)
  updateUser(update)
  registerCallback(event, fn)
  unregisterCallback(event, fn)
}
```

---

## 🔧 Debugging

### Dev Tools

```typescript
// Auth state check
import { authState$ } from "@/store/auth.state";

console.log(authState$.token.peek());
console.log(authState$.user.peek());
console.log(authState$.isAuthenticated.peek());
```

### Network Logging

HTTP client'da request/response logging aktif:

```typescript
[HTTP] GET /cv/templates
[HTTP] Response status: 200 OK
[HTTP] Response data: { ... }
```

### Auth Logging

```typescript
[Auth State] Setting auth state for user: user@example.com
[useLogin] Login successful: { id: "...", email: "..." }
[Auth State] Resetting auth state
[useLogout] Logging out...
```

---

## 🔮 Gelecek İyileştirmeler

- [ ] Token refresh endpoint (POST /auth/refresh)
- [ ] Otomatik token yenileme (exp check + scheduling)
- [ ] Biometric auth (Face ID, Fingerprint)
- [ ] Social login (Google, Apple)
- [ ] MFA (Multi-factor authentication)
- [ ] Session timeout
- [ ] Concurrent requests handling

---

## 📚 İlgili Dosyalar

| Dosya | Amaç |
|-------|------|
| `auth.state.ts` | Legendstate observable state yönetimi |
| `useAuth.ts` | React hooks (useLogin, useRegister, vb.) |
| `auth.service.ts` | API istek servisi |
| `http-client.ts` | Axios HTTP client + token |
| `Login.tsx` | Giriş sayfası (Zod + react-hook-form) |
| `Register.tsx` | Kayıt sayfası (Zod + react-hook-form) |

---

**Son güncelleme**: 2025-11-12
**Versiyon**: 1.0.0
