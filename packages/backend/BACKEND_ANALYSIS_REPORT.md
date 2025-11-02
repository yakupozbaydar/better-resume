# BetterResume Backend Projesi - Kapsamlı İnceleme Raporu

**Hazırlanma Tarihi:** 2025-11-02
**Proje Dizini:** `/Users/yakup/code/blancoff/better-resume/packages/backend`

---

## HIZLI ÖZET

Backend projesi bir **Express.js RESTful API** olup aşağıdaki ana özelliklere sahiptir:

- Kullanıcı kimlik doğrulama (JWT)
- İş ilanı scraping ve AI analizi (Gemini)
- CV yönetimi ve PDF oluşturma
- Başvuru takibi
- PostgreSQL veritabanı (Drizzle ORM)
- Redis caching
- Async job queue (Bull)
- Comprehensive logging ve rate limiting

---

## 1. PROJE YAPıSı

```
backend/
├── src/
│   ├── config/              # Konfigurasyonlar
│   │   ├── database.js      # PostgreSQL bağlantısı
│   │   ├── logger.js        # Winston logger
│   │   └── redis.js         # Redis client
│   │
│   ├── controllers/         # İş mantığı (4 dosya)
│   │   ├── authController.js
│   │   ├── cvController.js
│   │   ├── jobController.js
│   │   └── applicationController.js
│   │
│   ├── routes/              # API endpoint tanımlamaları (4 dosya)
│   │   ├── auth.routes.js
│   │   ├── cv.routes.js
│   │   ├── jobs.routes.js
│   │   └── applications.routes.js
│   │
│   ├── services/            # Dış servisler (4 dosya)
│   │   ├── aiAnalysisService.js     [Gemini AI]
│   │   ├── pdfParserService.js      [PDF -> CV extraction]
│   │   ├── pdfGeneratorService.js   [CV -> PDF]
│   │   └── scraperService.js        [Web scraping]
│   │
│   ├── db/                  # Database işlemleri
│   │   ├── client.js        # Drizzle setup
│   │   ├── schema.js        # 9 tablo tanımlaması
│   │   ├── helpers.js       # Helper fonksiyonları
│   │   └── migrations/      # DB migrations
│   │
│   ├── middleware/          # Express middleware
│   │   ├── auth.js          # JWT ve optional auth
│   │   ├── errorHandler.js  # Global error handling
│   │   ├── validation.js    # Joi validation
│   │   └── rateLimiter.js   # Rate limiting
│   │
│   ├── queue/               # Async job processing
│   │   └── jobParser.queue.js  # Bull queue
│   │
│   └── server.js            # Main entry point
│
├── __tests__/               # Test dosyaları
├── package.json
├── docker-compose.yml       # PostgreSQL + Redis
├── Dockerfile
└── .env.example

Toplam: 26 JavaScript dosyası
```

---

## 2. MAIN ENTRY POINT VE KONFIGÜRASYON

### `src/server.js` - Ana Dosya

```javascript
PORT: 5000
Base URL: http://localhost:5000/api/v1
```

**Middleware Stack:**
1. Helmet (security headers)
2. CORS (origin: http://localhost:3000)
3. Body parser (JSON/URL-encoded, 10MB limit)
4. Compression
5. Morgan logging
6. Rate limiting (/api routes)
7. Optional authentication (/api routes)

---

## 3. API ENDPOINTS YAPISI

### Base URL: `/api/v1`

### 3.1 Authentication Routes (`/auth`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/auth/register` | Yeni kullanıcı kaydı |
| POST | `/auth/login` | Kullanıcı girişi |
| POST | `/auth/refresh` | Token yenileme |
| POST | `/auth/logout` | Kullanıcı çıkışı |
| GET | `/auth/profile` | Profil bilgilerini getir |
| PUT | `/auth/profile` | Profil bilgilerini güncelle |

**Register şifre gerekçesi:**
- Min 8 karakter
- En az 1 büyük harf
- En az 1 küçük harf
- En az 1 rakam

### 3.2 CV Management Routes (`/cv`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/cv/my-cv` | Kullanıcının CV'sini getir |
| PUT | `/cv/my-cv` | CV'yi güncelle |
| POST | `/cv/generate` | İş için optimize CV oluştur |
| GET | `/cv/versions` | CV versiyonlarını listele (sayfalı) |
| GET | `/cv/versions/:id` | Belirli CV versiyonunu getir |
| GET | `/cv/export/:id` | CV'yi PDF/DOCX olarak dışa aktar |
| GET | `/cv/templates` | Kullanılabilir CV şablonlarını getir |
| POST | `/cv/upload-pdf` | PDF CV yükleme ve işleme |

**Limiter:** `aiLimiter` (rate limiting)

### 3.3 Job Management Routes (`/jobs`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/jobs/parse` | URL'den iş ilanını scrape et |
| GET | `/jobs` | Kayıtlı iş ilanlarını listele (filtreleme, sayfalama) |
| GET | `/jobs/:id` | Belirli iş ilanını getir |
| PUT | `/jobs/:id` | İş ilanını güncelle |
| DELETE | `/jobs/:id` | İş ilanını sil |
| POST | `/jobs/:id/analyze` | İş ilanını AI ile analiz et |

**Querystring Parametreleri:**
- `page` (default: 1)
- `limit` (default: 20, max: 100)
- `status` (saved, applied, interviewing, rejected, offer, accepted)
- `platform` (LinkedIn, Indeed, vs.)
- `sortBy` (created_at, updated_at, title, company)
- `sortOrder` (asc, desc)

### 3.4 Application Management Routes (`/applications`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/applications` | Yeni başvuru oluştur |
| GET | `/applications` | Başvuruları listele (filtreleme, sayfalama) |
| GET | `/applications/stats` | Başvuru istatistikleri |
| GET | `/applications/:id` | Belirli başvuruyu getir |
| PUT | `/applications/:id` | Başvuruyu güncelle |
| DELETE | `/applications/:id` | Başvuruyu sil |

**Status Değerleri:**
- pending, applied, interviewing, rejected, offer, accepted

---

## 4. DATABASE SCHEMA (PostgreSQL + Drizzle ORM)

### 4.1 Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  phone VARCHAR(50),
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  is_verified BOOLEAN DEFAULT false,
  verification_token VARCHAR(255),
  reset_password_token VARCHAR(255),
  reset_password_expires TIMESTAMP,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_users_email ON users(email);
```

### 4.2 User CV Table
```sql
CREATE TABLE user_cv (
  id UUID PRIMARY KEY DEFAULT random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  personal_info JSONB DEFAULT {},
  summary TEXT,
  experience JSONB DEFAULT [],
  education JSONB DEFAULT [],
  skills JSONB DEFAULT [],
  languages JSONB DEFAULT [],
  certifications JSONB DEFAULT [],
  projects JSONB DEFAULT [],
  awards JSONB DEFAULT [],
  publications JSONB DEFAULT [],
  volunteering JSONB DEFAULT [],
  hobbies TEXT[],
  references JSONB DEFAULT [],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE UNIQUE INDEX unique_user_cv_user_id ON user_cv(user_id);
```

### 4.3 Job Listings Table
```sql
CREATE TABLE job_listings (
  id UUID PRIMARY KEY DEFAULT random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source_url TEXT NOT NULL,
  source_platform VARCHAR(50),
  title VARCHAR(500),
  company VARCHAR(255),
  location VARCHAR(255),
  job_type VARCHAR(50),
  work_model VARCHAR(50),
  salary_range VARCHAR(100),
  salary_min NUMERIC(12,2),
  salary_max NUMERIC(12,2),
  currency VARCHAR(10),
  raw_description TEXT,
  parsed_data JSONB DEFAULT {},
  requirements JSONB DEFAULT [],
  responsibilities JSONB DEFAULT [],
  benefits JSONB DEFAULT [],
  skills_required JSONB DEFAULT [],
  experience_level VARCHAR(50),
  education_required VARCHAR(100),
  is_analyzed BOOLEAN DEFAULT false,
  analysis_result JSONB DEFAULT {},
  keywords JSONB DEFAULT [],
  posted_date DATE,
  deadline_date DATE,
  notes TEXT,
  status VARCHAR(50) DEFAULT 'saved',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_job_listings_user_id ON job_listings(user_id);
CREATE INDEX idx_job_listings_status ON job_listings(status);
CREATE INDEX idx_job_listings_source_platform ON job_listings(source_platform);
```

### 4.4 CV Templates Table
```sql
CREATE TABLE cv_templates (
  id UUID PRIMARY KEY DEFAULT random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(50),
  preview_image_url TEXT,
  template_structure JSONB NOT NULL,
  sections_order JSONB DEFAULT [],
  styling JSONB DEFAULT {},
  is_premium BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### 4.5 CV Versions Table
```sql
CREATE TABLE cv_versions (
  id UUID PRIMARY KEY DEFAULT random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_listing_id UUID REFERENCES job_listings(id) ON DELETE SET NULL,
  template_id UUID REFERENCES cv_templates(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  cv_data JSONB NOT NULL,
  match_score INTEGER,
  modifications JSONB DEFAULT {},
  missing_skills JSONB DEFAULT [],
  matching_skills JSONB DEFAULT [],
  suggestions JSONB DEFAULT [],
  file_url TEXT,
  file_type VARCHAR(10),
  file_size INTEGER,
  is_finalized BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_cv_versions_user_id ON cv_versions(user_id);
CREATE INDEX idx_cv_versions_job_listing_id ON cv_versions(job_listing_id);
```

### 4.6 Applications Table
```sql
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_listing_id UUID NOT NULL REFERENCES job_listings(id) ON DELETE CASCADE,
  cv_version_id UUID REFERENCES cv_versions(id) ON DELETE SET NULL,
  status VARCHAR(50) DEFAULT 'pending',
  applied_date DATE,
  follow_up_date DATE,
  response_date DATE,
  interview_dates JSONB DEFAULT [],
  rejection_reason TEXT,
  offer_details JSONB DEFAULT {},
  notes TEXT,
  priority INTEGER DEFAULT 3,
  reminder_date DATE,
  contact_person VARCHAR(255),
  contact_email VARCHAR(255),
  contact_phone VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_applied_date ON applications(applied_date);
```

### 4.7 Refresh Tokens Table
```sql
CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY DEFAULT random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(500) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  is_revoked BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);
```

### 4.8 Activity Logs Table
```sql
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50),
  entity_id UUID,
  details JSONB DEFAULT {},
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at);
```

### 4.9 Notifications Table
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL,
  related_entity_type VARCHAR(50),
  related_entity_id UUID,
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
```

---

## 5. KULLANICI BİLGİLERİ VE PROFILE ENDPOINTS

### Authentication Özellikleri

**JWT Implementation:**
- Access Token: 1 saat (configurable)
- Refresh Token: 7 gün (configurable)
- Secret Keys: Environment variables

**Password Security:**
- Bcrypt hashing (salt: 10 rounds)
- Min requirements enforced

**Profile Fields:**
```javascript
{
  id: UUID,
  email: string,
  fullName: string,
  phone: string,
  avatarUrl: string,
  createdAt: timestamp,
  lastLogin: timestamp
}
```

### Auth Endpoints

**POST /auth/register**
- Request: `{ email, password, fullName }`
- Response: `{ user, accessToken, refreshToken }`
- Otomatik olarak empty CV oluşturur

**POST /auth/login**
- Request: `{ email, password }`
- Response: `{ user, accessToken, refreshToken }`
- LastLogin güncellenir

**GET /auth/profile**
- Requires: Bearer token (optional, cache'lenmiş)
- Response: User profile object

**PUT /auth/profile**
- Updates: `{ fullName, phone }`
- Cache temizler

---

## 6. PDF İŞLEMLERİ

### 6.1 PDF Generator Service

**File:** `src/services/pdfGeneratorService.js`

**Main Method:** `generateCV(cvData, template)`

**Features:**
- A4 sayfa (595.28 x 841.89 pt)
- Customizable margins (default: 50pt)
- Automatic page breaking
- Font seçimi: Times Roman veya Helvetica

**Sections Oluşturulan:**
1. Header (Name + Contact Info)
2. Professional Summary
3. Experience (with achievements)
4. Education
5. Skills (kategorize edilmiş)
6. Certifications

**Helper Methods:**
- `wrapText()` - Text wrapping
- `formatDateRange()` - Tarih formatlaması (MM/YYYY)
- `groupSkillsByCategory()` - Skills gruplandırma
- `addSection()` - Bölüm ekleme

**Returns:** PDF Buffer

**Örnek Kullanım:**
```javascript
const pdfBuffer = await pdfGeneratorService.generateCV(cvData, template);
// Buffer'ı dosya olarak kaydet veya HTTP response'da gönder
```

### 6.2 PDF Parser Service

**File:** `src/services/pdfParserService.js`

**AI Integration:** Google Gemini Pro

**Methods:**

1. **extractPDFText(pdfBuffer)**
   - pdf-parse kullanır
   - Metin çıkarımı

2. **parseCV(pdfBuffer)** - Main method
   - Metin çıkarır → Gemini'ye gönder → JSON döndür
   - Extracted fields:
     - personalInfo (name, email, phone, location, website)
     - experience (job history)
     - education
     - skills
     - languages (with proficiency)
     - certifications
     - projects

3. **summarizeCV(pdfBuffer)**
   - Gemini'nin CV özeti yapması
   - 2-3 paragraf

**Configuration:**
```javascript
// Uses either:
process.env.GEMINI_API_KEY (preferred)
process.env.OPENAI_API_KEY (fallback)
```

### 6.3 PDF Export Endpoint

**Route:** `GET /cv/export/:id?format=pdf|docx`

**Process:**
1. cv_versions'dan version al
2. pdfGeneratorService ile PDF oluştur
3. Dosyayı uploads/'e kaydet
4. URL döndür

---

## 7. PACKAGE.JSON ANALIZI

```json
{
  "name": "@better-resume/backend",
  "version": "1.0.0",
  "main": "src/server.js",
  "engines": {
    "node": ">=18.0.0",
    "npm": ">=9.0.0"
  }
}
```

### Scripts

```bash
npm start              # Production: node src/server.js
npm run dev            # Development: nodemon src/server.js
npm run migrate        # DB: drizzle-kit push:pg
npm run migrate:generate  # DB: drizzle-kit generate:pg
npm run seed          # Test data: node src/database/seed.js
npm test              # Jest: jest --coverage
npm run test:watch    # Watch mode
npm run lint          # ESLint
npm run format        # Prettier
npm run clean         # Remove node_modules
```

### Key Dependencies

#### Framework
- **express** (4.18.2)
- **cors**, **helmet**, **compression**, **morgan**

#### Database
- **drizzle-orm** (0.44.7)
- **drizzle-kit** (0.31.6)
- **pg** (8.11.3)

#### Authentication
- **jsonwebtoken** (9.0.2)
- **bcryptjs** (2.4.3)

#### AI & Data
- **@google/generative-ai** (0.3.0) - Gemini
- **openai** (4.20.1) - Fallback
- **pdf-lib** (1.17.1) - PDF creation
- **pdf-parse** (1.1.1) - PDF parsing
- **docx** (8.5.0) - DOCX creation
- **puppeteer** (21.6.1) - Browser automation
- **cheerio** (1.0.0-rc.12) - HTML parsing

#### Caching & Jobs
- **redis** (4.6.11)
- **bull** (4.12.0)

#### Validation
- **joi** (17.11.0)
- **validator** (13.11.0)

#### Utilities
- **uuid** (9.0.1)
- **date-fns** (2.30.0)
- **axios** (1.6.2)
- **multer** (1.4.5-lts.1) - File upload
- **dotenv** (16.3.1)
- **winston** (3.11.0) - Logging
- **express-rate-limit** (7.1.5)
- **express-async-errors** (3.1.1)

---

## 8. MIMARI VE TEKNOLOJI STACK

### Architecture
```
Client (Mobile/Web)
        ↓
    Express Server (Node.js)
        ├── REST API Endpoints
        ├── Authentication (JWT)
        ├── Rate Limiting
        └── Error Handling
        ↓
┌───────┴───────┐
│               │
PostgreSQL    Redis       Gemini AI
(Database)    (Cache)     (AI Services)
```

### Technology Stack

| Layer | Technology |
|-------|-----------|
| Framework | Express.js 4.18.2 |
| Database | PostgreSQL + Drizzle ORM |
| Cache | Redis |
| Auth | JWT + Bcrypt |
| Validation | Joi |
| AI | Google Gemini Pro |
| PDF | pdf-lib, pdf-parse |
| Logging | Winston |
| Job Queue | Bull |
| File Upload | Multer |

### Key Features

1. **Authentication**: JWT-based with optional auth
2. **Caching**: Redis for profile and data caching
3. **Rate Limiting**: Per-endpoint limits
4. **Error Handling**: Global middleware
5. **Logging**: Comprehensive activity tracking
6. **AI Integration**: Gemini for job analysis and CV parsing
7. **Async Processing**: Bull queue for background jobs
8. **File Handling**: PDF upload, parsing, and generation

---

## 9. ENVIRONMENT VARIABLES

```bash
# Application
NODE_ENV=development
PORT=5000

# Database (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jobmatch_db
DB_USER=postgres
DB_PASSWORD=your_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key

# AI
GEMINI_API_KEY=your-gemini-api-key
OPENAI_API_KEY=sk-your-openai-api-key

# Logging
LOG_LEVEL=info

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS
CORS_ORIGIN=http://localhost:3000

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads

# Pagination
DEFAULT_PAGE_LIMIT=20
```

---

## 10. DOCKER DEPLOYMENT

### docker-compose.yml

Services:
- **postgres**: PostgreSQL veritabanı
- **redis**: Redis cache
- **api**: Express backend

```bash
docker-compose up -d
npm run migrate
npm run seed
npm start
```

---

## ÖZET

**Backend Projesi:**
- Modern, scalable Node.js API
- PostgreSQL + Drizzle ORM ile type-safe database
- JWT authentication
- AI-powered job analysis (Gemini)
- PDF processing capabilities
- Comprehensive logging and monitoring
- Docker-ready deployment

**Main Flows:**
1. User registers → Empty CV created → Tokens issued
2. User parses job URL → Scraped → AI analyzed → Saved
3. User uploads CV PDF → Parsed with Gemini → Stored
4. User generates optimized CV → PDF created → Exported

---

**İletişim Için:** Proje belgeleri `API_DOCUMENTATION.md` dosyasında bulunabilir.
