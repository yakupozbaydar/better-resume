# Drizzle ORM Migration Guide

Bu dokümantasyon, raw SQL sorgularından Drizzle ORM'e geçiş yapmanız için adım adım talimatlar sağlar.

## 🎯 Genel Bakış / Overview

Proje, PostgreSQL veritabanıyla çalışan Drizzle ORM kullanacak şekilde yapılandırılmıştır. Bu, daha type-safe, readable ve maintainable kod sağlar.

### Kurulmuş Öğeler / What's Already Done

✅ Drizzle ORM ve Drizzle Kit yüklendi
✅ Database schema tanımlandı (`src/db/schema.js`)
✅ Drizzle client konfigüre edildi (`src/db/client.js`)
✅ Helper utilities yazıldı (`src/db/helpers.js`)
✅ Migration dosyaları hazırlandı
✅ Seed dosyası Drizzle ile uyumlu hale getirildi

### Yapılması Gereken / What You Need to Do

- [ ] Controllers'daki raw SQL sorgularını Drizzle ile değiştirme
- [ ] Services'daki database sorgularını Drizzle ile değiştirme
- [ ] Database ayarlarını başlatma (migrate + seed)

---

## 📚 Drizzle Kullanımı / Using Drizzle

### 1. Temel Kurulum / Basic Setup

```javascript
// Controller/Service'de Drizzle'ı import etme
const { db, schema } = require('../db/client');
const DbHelpers = require('../db/helpers');

// Helpers instance oluşturma
const dbHelpers = new DbHelpers(db, schema);
```

### 2. CRUD Operasyonları / CRUD Operations

#### SELECT - Veri Okuma

**Raw SQL:**
```javascript
const result = await query(
  'SELECT id, email, full_name FROM users WHERE id = $1',
  [userId]
);
const user = result.rows[0];
```

**Drizzle:**
```javascript
const user = await dbHelpers.getUserById(userId);
// Veya direkt:
const user = await db
  .select()
  .from(schema.users)
  .where(eq(schema.users.id, userId))
  .limit(1);
```

#### INSERT - Veri Ekleme

**Raw SQL:**
```javascript
const result = await query(
  `INSERT INTO users (email, password_hash, full_name)
   VALUES ($1, $2, $3)
   RETURNING id, email, full_name`,
  [email, passwordHash, fullName]
);
const newUser = result.rows[0];
```

**Drizzle:**
```javascript
const newUser = await dbHelpers.createUser({
  email,
  passwordHash,
  fullName,
});
// Veya direkt:
const result = await db
  .insert(schema.users)
  .values({
    email,
    passwordHash,
    fullName,
  })
  .returning();
const newUser = result[0];
```

#### UPDATE - Veri Güncelleme

**Raw SQL:**
```javascript
const result = await query(
  'UPDATE users SET full_name = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
  [fullName, userId]
);
const updatedUser = result.rows[0];
```

**Drizzle:**
```javascript
const updatedUser = await dbHelpers.updateUser(userId, {
  fullName,
});
// Veya direkt:
const result = await db
  .update(schema.users)
  .set({ fullName })
  .where(eq(schema.users.id, userId))
  .returning();
const updatedUser = result[0];
```

#### DELETE - Veri Silme

**Raw SQL:**
```javascript
await query('DELETE FROM job_listings WHERE id = $1', [jobId]);
```

**Drizzle:**
```javascript
await dbHelpers.deleteJobListing(jobId);
// Veya direkt:
await db
  .delete(schema.jobListings)
  .where(eq(schema.jobListings.id, jobId));
```

### 3. WHERE Koşulları / Conditional Queries

**Raw SQL:**
```javascript
const result = await query(
  `SELECT * FROM job_listings
   WHERE user_id = $1 AND status = $2 AND salary_min > $3`,
  [userId, 'applied', 50000]
);
```

**Drizzle:**
```javascript
const { eq, gt } = require('drizzle-orm');

const jobs = await db
  .select()
  .from(schema.jobListings)
  .where(
    and(
      eq(schema.jobListings.userId, userId),
      eq(schema.jobListings.status, 'applied'),
      gt(schema.jobListings.salaryMin, 50000)
    )
  );
```

**Drizzle Comparison Operators:**
```javascript
const {
  eq,      // =
  ne,      // !=
  gt,      // >
  gte,     // >=
  lt,      // <
  lte,     // <=
  like,    // LIKE
  inArray, // IN
  and,     // AND
  or       // OR
} = require('drizzle-orm');
```

### 4. Pagination / Pagination

**Raw SQL:**
```javascript
const limit = 20;
const page = 1;
const offset = (page - 1) * limit;

const result = await query(
  `SELECT * FROM applications
   WHERE user_id = $1
   ORDER BY created_at DESC
   LIMIT $2 OFFSET $3`,
  [userId, limit, offset]
);
```

**Drizzle:**
```javascript
const jobs = await db
  .select()
  .from(schema.applications)
  .where(eq(schema.applications.userId, userId))
  .orderBy((t) => t.createdAt)
  .limit(limit)
  .offset(offset);
```

### 5. Sorting / Sıralama

**Raw SQL:**
```javascript
const result = await query(
  'SELECT * FROM applications ORDER BY created_at DESC, priority ASC'
);
```

**Drizzle:**
```javascript
const { desc, asc } = require('drizzle-orm');

const apps = await db
  .select()
  .from(schema.applications)
  .orderBy(desc(schema.applications.createdAt), asc(schema.applications.priority));
```

### 6. Joins / İlişkili Veriler

**Raw SQL:**
```javascript
const result = await query(`
  SELECT j.*, a.status, a.applied_date
  FROM job_listings j
  LEFT JOIN applications a ON j.id = a.job_listing_id
  WHERE j.user_id = $1
`, [userId]);
```

**Drizzle:**
```javascript
const { leftJoin } = require('drizzle-orm/pg-core');

const results = await db
  .select()
  .from(schema.jobListings)
  .leftJoin(
    schema.applications,
    eq(schema.jobListings.id, schema.applications.jobListingId)
  )
  .where(eq(schema.jobListings.userId, userId));

// Sonuç:
results.map(row => ({
  job: row.job_listings,
  application: row.applications,
}));
```

---

## 🔄 Step-by-Step Refactoring

### Step 1: Auth Controller Refactor

**Dosya:** `src/controllers/authController.js`

```javascript
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { eq } = require('drizzle-orm');
const { db, schema } = require('../db/client');
const DbHelpers = require('../db/helpers');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const dbHelpers = new DbHelpers(db, schema);

class AuthController {
  async register(req, res) {
    const { email, password, fullName } = req.body;

    try {
      // Check if user already exists
      const existingUser = await dbHelpers.getUserByEmail(email);
      if (existingUser) {
        throw new AppError('Email already registered', 400);
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      // Create user
      const user = await dbHelpers.createUser({
        email,
        passwordHash,
        fullName,
      });

      // Create empty CV for user
      await db.insert(schema.userCv).values({ userId: user.id });

      // Generate tokens
      const accessToken = this.generateAccessToken(user.id);
      const refreshToken = this.generateRefreshToken(user.id);

      // Store refresh token
      await this.storeRefreshToken(user.id, refreshToken);

      // Log activity
      await dbHelpers.logActivity(user.id, 'user_registered');

      logger.info('User registered successfully', { userId: user.id, email });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
          },
          accessToken,
          refreshToken,
        },
      });
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  async login(req, res) {
    const { email, password } = req.body;

    try {
      // Find user
      const user = await dbHelpers.getUserByEmail(email);

      if (!user) {
        throw new AppError('Invalid credentials', 401);
      }

      if (!user.isActive) {
        throw new AppError('Account is deactivated', 403);
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.passwordHash);

      if (!isValidPassword) {
        throw new AppError('Invalid credentials', 401);
      }

      // Generate tokens
      const accessToken = this.generateAccessToken(user.id);
      const refreshToken = this.generateRefreshToken(user.id);

      // Store refresh token
      await this.storeRefreshToken(user.id, refreshToken);

      // Update last login
      await dbHelpers.updateUser(user.id, {
        lastLogin: new Date(),
      });

      // Log activity
      await dbHelpers.logActivity(user.id, 'user_login');

      logger.info('User logged in successfully', { userId: user.id, email });

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
          },
          accessToken,
          refreshToken,
        },
      });
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  // ... diğer metodlar benzer şekilde
}
```

---

## 🛠️ Database Kurulum / Database Setup

### 1. Migration Çalıştırma

```bash
# PostgreSQL'e bağlanın ve migration'ları çalıştırın
npm run migrate

# Veya Drizzle push kullanarak:
npm run migrate
```

### 2. Seed Data Yükleme

```bash
npm run seed
```

Seed dosyası Drizzle ile uyumlu hale getirildi ve 5 adet CV template ekleyecek.

---

## 📖 Drizzle Dokumentasyon

Tam dokumentasyon için: https://orm.drizzle.team

### Sık Kullanılan Öğeler / Common Features

```javascript
// Imports
const {
  eq, ne, gt, gte, lt, lte,
  like, inArray,
  and, or, not,
  desc, asc,
} = require('drizzle-orm');

const { leftJoin } = require('drizzle-orm/pg-core');

// Transactions (İşlemler)
await db.transaction(async (tx) => {
  await tx.insert(schema.users).values({ ... });
  await tx.insert(schema.userCv).values({ ... });
});

// Count (Sayma)
const count = await db
  .select({ count: sql`count(*)` })
  .from(schema.users);

// Distinct (Benzersiz)
const distinctEmails = await db
  .selectDistinct({ email: schema.users.email })
  .from(schema.users);

// Group By
const grouped = await db
  .select({
    status: schema.applications.status,
    count: sql`count(*)`,
  })
  .from(schema.applications)
  .groupBy(schema.applications.status);
```

---

## ⚙️ Tips & Best Practices

1. **Type Safety**: Drizzle otomatik olarak type checking yapar
2. **Query Builder**: Chainable methods kullanarak daha okunabilir kodlar yazın
3. **Reusability**: Sık kullanılan operasyonlar için helper functions oluşturun
4. **Performance**: Indexler, eager loading ve pagination kullanın
5. **Error Handling**: try-catch blokları kullanarak hataları düzgün yönetin

---

## 🔍 Örnek: Job Controller Refactoring

Tüm controllers'ı şu adımları izleyerek refactor edebilirsiniz:

1. Raw SQL sorgularını identifikasyon yapın
2. Karşılık gelen Drizzle sorgularını yazın
3. DbHelpers'ta helper function oluşturun (gerekirse)
4. Controller'daki raw SQL'i yeni kod ile değiştirin
5. Test edin

```javascript
// Eski - Raw SQL
const result = await query(
  'SELECT * FROM job_listings WHERE user_id = $1 AND status = $2',
  [userId, 'applied']
);

// Yeni - Drizzle
const jobs = await dbHelpers.getUserJobListings(userId, {
  status: 'applied',
});
```

---

## 🐛 Sorun Giderme / Troubleshooting

### "Cannot find module 'drizzle-orm/node-postgres'"
```bash
npm install drizzle-orm drizzle-kit
```

### Schema değişimi sonrası migration oluşturma
```bash
npm run migrate:generate
npm run migrate
```

### TypeScript errors (eğer TypeScript kullanıyorsanız)
Drizzle ile TypeScript kullanmak istiyorsanız projeyi TypeScript'e geçirmeyi düşünün.

---

## ✅ Kontrol Listesi / Checklist

- [ ] Drizzle install edildi
- [ ] Schema tanımlandı
- [ ] Client konfigüre edildi
- [ ] Helpers yazıldı
- [ ] Migration çalıştırıldı
- [ ] Seed data yüklendi
- [ ] Bir controller refactor edildi
- [ ] Tüm controllers refactor edildi
- [ ] Backend test edildi

---

**Drizzle ile yazılmış, temiz ve maintainable backend kodu başarıyla oluşturdunuz! 🎉**
