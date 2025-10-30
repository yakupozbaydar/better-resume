# 🚀 JobMatch Backend - Hızlı Başlangıç Rehberi

## Proje Özeti

Bu backend uygulaması aşağıdaki özellikleri sağlar:

### ✨ Ana Özellikler

1. **İş İlanı Parse Etme**
   - LinkedIn, Kariyer.net, Indeed ve diğer platformlardan iş ilanlarını otomatik olarak çeker
   - Web scraping ile veri toplama
   - Platform bazlı özel parser'lar

2. **AI Destekli Analiz**
   - OpenAI GPT-4 ile iş ilanı analizi
   - Gereksinimler, beceriler, deneyim seviyesi çıkarımı
   - Anahtar kelime belirleme

3. **CV Optimizasyonu**
   - Kullanıcının base CV'sini iş ilanına göre optimize eder
   - Eşleşme skoru hesaplama
   - Eksik becerileri tespit etme
   - İyileştirme önerileri

4. **Başvuru Takibi**
   - Başvuruların durumlarını takip etme
   - İstatistikler ve analitik
   - Hatırlatıcılar

## 📦 Kurulum Adımları

### 1. Gereksinimler

Sisteminizde şunların kurulu olduğundan emin olun:
- Node.js v18 veya üzeri
- PostgreSQL 13+
- Redis 6+
- OpenAI API Key

### 2. Projeyi İndirin

```bash
cd jobmatch-backend
```

### 3. Bağımlılıkları Yükleyin

```bash
npm install
```

### 4. Veritabanını Hazırlayın

PostgreSQL'de yeni bir veritabanı oluşturun:

```bash
# PostgreSQL'e bağlanın
psql -U postgres

# Veritabanını oluşturun
CREATE DATABASE jobmatch_db;

# Çıkış yapın
\q
```

### 5. Environment Variables'ı Ayarlayın

`.env.example` dosyasını kopyalayıp `.env` olarak kaydedin:

```bash
cp .env.example .env
```

`.env` dosyasını düzenleyin ve aşağıdaki değerleri doldurun:

```env
# Veritabanı
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jobmatch_db
DB_USER=postgres
DB_PASSWORD=sizin_postgres_sifreniz

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT (güvenli bir key oluşturun)
JWT_SECRET=super_gizli_jwt_anahtari_buraya
JWT_REFRESH_SECRET=super_gizli_refresh_anahtari_buraya

# OpenAI API Key (https://platform.openai.com/api-keys adresinden alın)
OPENAI_API_KEY=sk-your-openai-api-key-here
```

### 6. Veritabanı Migration'ları Çalıştırın

```bash
npm run migrate
```

Bu komut tüm tabloları oluşturacaktır.

### 7. Seed Verilerini Yükleyin

```bash
npm run seed
```

Bu komut örnek CV template'lerini veritabanına ekler.

### 8. Redis'i Başlatın

```bash
# Docker ile
docker run -d -p 6379:6379 redis:latest

# Veya lokal Redis
redis-server
```

### 9. Uygulamayı Başlatın

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Uygulama `http://localhost:5000` adresinde çalışmaya başlayacak.

## 🧪 API'yi Test Edin

### 1. Health Check

```bash
curl http://localhost:5000/health
```

### 2. Kullanıcı Kaydı

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234",
    "fullName": "Test User"
  }'
```

### 3. Login

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234"
  }'
```

Dönen `accessToken`'ı kopyalayın.

### 4. İş İlanı Parse Etme

```bash
curl -X POST http://localhost:5000/api/v1/jobs/parse \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "url": "https://www.linkedin.com/jobs/view/..."
  }'
```

## 🐳 Docker ile Çalıştırma

Tüm servisleri Docker Compose ile çalıştırabilirsiniz:

```bash
# .env dosyasına OPENAI_API_KEY ekleyin
echo "OPENAI_API_KEY=sk-your-key" >> .env

# Servisleri başlatın
docker-compose up -d

# Log'ları izleyin
docker-compose logs -f api

# Servisleri durdurun
docker-compose down
```

## 📁 Proje Yapısı

```
jobmatch-backend/
├── src/
│   ├── config/              # Yapılandırma dosyaları
│   │   ├── database.js      # PostgreSQL bağlantısı
│   │   ├── redis.js         # Redis bağlantısı ve cache helper
│   │   └── logger.js        # Winston logger
│   │
│   ├── controllers/         # İş mantığı kontrolcüleri
│   │   ├── authController.js       # Kimlik doğrulama
│   │   ├── jobController.js        # İş ilanları yönetimi
│   │   ├── cvController.js         # CV yönetimi
│   │   └── applicationController.js # Başvuru takibi
│   │
│   ├── middleware/          # Express middleware'ler
│   │   ├── auth.js          # JWT doğrulama
│   │   ├── validation.js    # Joi validation
│   │   ├── errorHandler.js  # Hata yakalama
│   │   └── rateLimiter.js   # Rate limiting
│   │
│   ├── routes/              # API route tanımları
│   │   ├── auth.routes.js
│   │   ├── jobs.routes.js
│   │   ├── cv.routes.js
│   │   └── applications.routes.js
│   │
│   ├── services/            # İş mantığı servisleri
│   │   ├── scraperService.js      # Web scraping
│   │   ├── aiAnalysisService.js   # AI analiz ve CV optimize
│   │   └── pdfGeneratorService.js # PDF oluşturma
│   │
│   ├── queue/               # Background job queue'lar
│   │   └── jobParser.queue.js     # İş ilanı analiz queue
│   │
│   ├── database/            # Veritabanı migration ve seed
│   │   ├── migrate.js
│   │   └── seed.js
│   │
│   └── server.js            # Ana uygulama giriş noktası
│
├── uploads/                 # Yüklenen dosyalar
├── logs/                    # Uygulama log'ları
├── .env                     # Environment variables
├── .env.example             # Environment variables şablonu
├── package.json             # NPM bağımlılıkları
├── Dockerfile               # Docker image tanımı
├── docker-compose.yml       # Docker Compose yapılandırması
└── README.md                # Dokümantasyon
```

## 🔑 Önemli API Endpoint'leri

### Authentication
- `POST /api/v1/auth/register` - Yeni kullanıcı kaydı
- `POST /api/v1/auth/login` - Giriş
- `POST /api/v1/auth/refresh` - Token yenileme
- `GET /api/v1/auth/profile` - Profil bilgisi
- `PUT /api/v1/auth/profile` - Profil güncelleme

### Jobs
- `POST /api/v1/jobs/parse` - İş ilanı URL'sini parse et
- `POST /api/v1/jobs/:id/analyze` - İş ilanını AI ile analiz et
- `GET /api/v1/jobs` - İş ilanlarını listele
- `GET /api/v1/jobs/:id` - İş ilanı detayı
- `PUT /api/v1/jobs/:id` - İş ilanını güncelle
- `DELETE /api/v1/jobs/:id` - İş ilanını sil

### CV
- `GET /api/v1/cv/my-cv` - Base CV'yi getir
- `PUT /api/v1/cv/my-cv` - Base CV'yi güncelle
- `POST /api/v1/cv/generate` - İş ilanına özel CV oluştur
- `GET /api/v1/cv/versions` - CV versiyonlarını listele
- `GET /api/v1/cv/versions/:id` - CV versiyonu detayı
- `GET /api/v1/cv/export/:id` - CV'yi PDF olarak indir
- `GET /api/v1/cv/templates` - CV template'lerini listele

### Applications
- `POST /api/v1/applications` - Yeni başvuru ekle
- `GET /api/v1/applications` - Başvuruları listele
- `GET /api/v1/applications/:id` - Başvuru detayı
- `PUT /api/v1/applications/:id` - Başvuruyu güncelle
- `DELETE /api/v1/applications/:id` - Başvuruyu sil
- `GET /api/v1/applications/stats` - İstatistikler

## ⚙️ Yapılandırma

### Rate Limiting
- Genel API: 100 istek / 15 dakika
- Auth endpoint'leri: 5 istek / 15 dakika
- Scraping: 20 istek / saat
- AI analiz: 30 istek / saat

### Cache
Redis kullanılarak aşağıdakiler cache'lenir:
- Kullanıcı profilleri (1 saat)
- İş ilanları (30 dakika)
- CV template'leri (24 saat)

### Background Jobs
Bull queue ile asenkron işlemler:
- İş ilanı analizi (parse sonrası otomatik)
- PDF oluşturma
- E-posta gönderimi (opsiyonel)

## 🔐 Güvenlik

- JWT tabanlı kimlik doğrulama
- bcrypt ile şifre hash'leme
- Helmet ile güvenlik header'ları
- Rate limiting ile DDoS koruması
- CORS yapılandırması
- Input validation (Joi)
- SQL injection koruması
- XSS koruması

## 📊 Monitoring ve Logging

### Log Dosyaları
- `logs/combined.log` - Tüm log'lar
- `logs/error.log` - Sadece hatalar

### Winston Log Seviyeleri
- `error` - Hatalar
- `warn` - Uyarılar
- `info` - Bilgilendirme
- `debug` - Debug bilgileri

## 🐛 Yaygın Sorunlar ve Çözümleri

### 1. Database Connection Error
```
Error: Connection to database failed
```
**Çözüm:** PostgreSQL'in çalıştığından ve `.env` dosyasındaki bilgilerin doğru olduğundan emin olun.

### 2. Redis Connection Error
```
Error: Redis connection failed
```
**Çözüm:** Redis'in çalıştığından emin olun: `redis-cli ping` (PONG döndürmeli)

### 3. OpenAI API Error
```
Error: Invalid API key
```
**Çözüm:** `.env` dosyasındaki `OPENAI_API_KEY`'in geçerli olduğundan emin olun.

### 4. Puppeteer Error
```
Error: Failed to launch browser
```
**Çözüm:** Docker kullanıyorsanız Chromium yüklü olmalı. Local'de çalıştırıyorsanız:
```bash
# Linux
sudo apt-get install chromium-browser

# Mac
brew install chromium
```

## 📈 Performans Optimizasyonu

1. **Database Indexing:** Sık sorgulanan kolonlar için index'ler mevcut
2. **Redis Caching:** Sık kullanılan veriler cache'lenir
3. **Connection Pooling:** PostgreSQL için connection pool yapılandırılmış
4. **Compression:** Response'lar gzip ile sıkıştırılır
5. **Query Optimization:** N+1 problemleri çözülmüş

## 🚀 Production'a Geçiş

1. `.env` dosyasında `NODE_ENV=production` olarak ayarlayın
2. Güçlü JWT secret'lar kullanın
3. Production veritabanı bilgilerini girin
4. SSL/TLS sertifikası kullanın
5. Firewall kurallarını yapılandırın
6. Monitoring araçları ekleyin (PM2, New Relic, vb.)
7. CORS'u sadece production domain'e izin verecek şekilde ayarlayın
8. Rate limit'leri ihtiyaca göre ayarlayın

## 📞 Destek

Sorularınız için:
- Email: [email]
- GitHub Issues: [repo-link]

## 🙏 Teşekkürler

Bu backend'i kullandığınız için teşekkürler! İyi çalışmalar! 🎉
