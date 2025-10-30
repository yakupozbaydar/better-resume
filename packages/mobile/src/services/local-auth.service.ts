import { MMKV } from "react-native-mmkv";
import type { User } from "./types";

// Local storage for users (demo only)
const storage = new MMKV({
  id: "local-users",
  encryptionKey: "dentaify-local-auth",
});

// Storage keys
const USERS_KEY = "local_users";

export interface LocalUser {
  id: string;
  email: string;
  password: string; // In production, this would be hashed
  fullName: string;
  phone?: string;
  dob?: string;
  gender?: "male" | "female" | "other";
  role: "user";
  profileImage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LocalAuthResponse {
  success: boolean;
  token?: string;
  user?: User;
  error?: string;
}

class LocalAuthService {
  private generateId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }

  private generateToken(userId: string): string {
    return `token_${userId}_${Date.now()}`;
  }

  private getAllUsers(): LocalUser[] {
    const usersJson = storage.getString(USERS_KEY);
    return usersJson ? JSON.parse(usersJson) : [];
  }

  private saveUsers(users: LocalUser[]): void {
    storage.set(USERS_KEY, JSON.stringify(users));
  }

  private findUserByEmail(email: string): LocalUser | undefined {
    const users = this.getAllUsers();
    return users.find(user => user.email.toLowerCase() === email.toLowerCase());
  }

  private convertToUser(localUser: LocalUser): User {
    return {
      id: localUser.id,
      email: localUser.email,
      fullName: localUser.fullName,
      phone: localUser.phone,
      dob: localUser.dob,
      gender: localUser.gender,
      role: localUser.role,
      profileImage: localUser.profileImage,
      createdAt: localUser.createdAt,
      updatedAt: localUser.updatedAt,
    };
  }

  /**
   * Register a new user locally
   */
  async register(data: {
    email: string;
    password: string;
    fullName: string;
  }): Promise<LocalAuthResponse> {
    try {
      // Check if user already exists
      const existingUser = this.findUserByEmail(data.email);
      if (existingUser) {
        return {
          success: false,
          error: "Bu email adresi zaten kayıtlı",
        };
      }

      // Create new user
      const now = new Date().toISOString();
      const newUser: LocalUser = {
        id: this.generateId(),
        email: data.email.toLowerCase(),
        password: data.password, // In production, hash this!
        fullName: data.fullName,
        role: "user",
        createdAt: now,
        updatedAt: now,
      };

      // Save user
      const users = this.getAllUsers();
      users.push(newUser);
      this.saveUsers(users);

      console.log("[Local Auth] User registered:", newUser.email);

      // Generate token
      const token = this.generateToken(newUser.id);

      return {
        success: true,
        token,
        user: this.convertToUser(newUser),
      };
    } catch (error) {
      console.error("[Local Auth] Registration error:", error);
      return {
        success: false,
        error: "Kayıt sırasında bir hata oluştu",
      };
    }
  }

  /**
   * Login user locally
   */
  async login(data: {
    email: string;
    password: string;
  }): Promise<LocalAuthResponse> {
    try {
      // Find user
      const user = this.findUserByEmail(data.email);
      if (!user) {
        return {
          success: false,
          error: "Email veya şifre hatalı",
        };
      }

      // Check password
      if (user.password !== data.password) {
        return {
          success: false,
          error: "Email veya şifre hatalı",
        };
      }

      console.log("[Local Auth] User logged in:", user.email);

      // Generate token
      const token = this.generateToken(user.id);

      return {
        success: true,
        token,
        user: this.convertToUser(user),
      };
    } catch (error) {
      console.error("[Local Auth] Login error:", error);
      return {
        success: false,
        error: "Giriş sırasında bir hata oluştu",
      };
    }
  }

  /**
   * Initialize with demo users
   */
  initializeDemoUsers(): void {
    const users = this.getAllUsers();
    if (users.length > 0) {
      console.log("[Local Auth] Demo users already initialized");
      return;
    }

    const now = new Date().toISOString();
    const demoUsers: LocalUser[] = [
      {
        id: this.generateId(),
        email: "demo@dentaify.com",
        password: "123456",
        fullName: "Demo Kullanıcı",
        role: "user",
        phone: "+90 532 123 4567",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: this.generateId(),
        email: "test@test.com",
        password: "test123",
        fullName: "Test User",
        role: "user",
        createdAt: now,
        updatedAt: now,
      },
    ];

    this.saveUsers(demoUsers);
    console.log("[Local Auth] Demo users initialized:", demoUsers.map(u => u.email));
  }

  /**
   * Get all users (for debugging)
   */
  getAllUsersDebug(): LocalUser[] {
    return this.getAllUsers();
  }

  /**
   * Clear all users (for debugging)
   */
  clearAllUsers(): void {
    storage.delete(USERS_KEY);
    console.log("[Local Auth] All users cleared");
  }
}

export const localAuthService = new LocalAuthService();

// Initialize demo users on app start
localAuthService.initializeDemoUsers();
