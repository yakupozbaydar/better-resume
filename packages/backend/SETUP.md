# Backend Setup Guide (Turkish / English)

## 🚀 Hızlı Başlangıç / Quick Start

### 1. Docker ile Kurulum (Önerilen / Recommended)

Bu yöntem en kolay ve en güvenlidir.

```bash
# packages/backend klasörüne gidin
cd packages/backend

# Docker container'ları başlatın
docker-compose up -d

# Migration'ları çalıştırın
npm run migrate

# Seed data yükleyin
npm run seed

# Backend'i dev modunda çalıştırın
npm run dev
```

API Endpoint: `http://localhost:5000/api/v1`

---

### 2. Lokal Kurulum (Local Setup)

#### Gereksinimler / Requirements:
- PostgreSQL 13+
- Redis 6+
- Node.js 18+

#### A. PostgreSQL Kurulumu

**macOS:**
```bash
brew install postgresql
brew services start postgresql
createdb jobmatch_db
```

**Ubuntu/Debian:**
```bash
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
createdb jobmatch_db
```

**Windows:**
- PostgreSQL resmi web sitesinden indirin ve yükleyin
- pgAdmin ile `jobmatch_db` database'i oluşturun

#### B. Redis Kurulumu

**macOS:**
```bash
brew install redis
brew services start redis
```

**Ubuntu/Debian:**
```bash
sudo apt-get install redis-server
sudo systemctl start redis-server
```

**Windows:**
- Windows Subsystem for Linux (WSL) veya
- https://github.com/microsoftarchive/redis/releases adresinden Redis Windows sürümünü indirin

#### C. Backend Kurulumu

```bash
# 1. Bağımlılıkları yükleyin
npm install

# 2. .env dosyasını ayarlayın
cp .env.example .env

# 3. .env dosyasını düzenleyin
nano .env

# 4. Migration'ları çalıştırın
npm run migrate

# 5. Seed data yükleyin
npm run seed

# 6. Development sunucusunu başlatın
npm run dev
```

---

## 🧪 Test Etme / Testing

### API Endpoints'i Test Etme

#### 1. Sağlık Kontrolü
```bash
curl http://localhost:5000/health
```

#### 2. Kullanıcı Kaydı
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword123",
    "fullName": "Test User"
  }'
```

#### 3. Giriş
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword123"
  }'
```

#### 4. Profili Al
```bash
curl http://localhost:5000/api/v1/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## 🔧 Sorun Giderme / Troubleshooting

### 1. "Database connection failed"
```bash
# PostgreSQL'in çalışıyor mu kontrol edin
psql -U postgres -c "SELECT version();"

# Database'in var mı kontrol edin
psql -l | grep jobmatch_db

# .env dosyasında doğru bilgiler var mı kontrol edin
cat .env
```

### 2. "Redis connection failed"
```bash
# Redis'in çalışıyor mu kontrol edin
redis-cli ping
# Cevap: PONG

# .env dosyasında Redis ayarları doğru mu
grep REDIS .env
```

### 3. "Port 5000 already in use"
```bash
# Kullanılan port'u öğrenin
lsof -i :5000

# Prosesi öldürün
kill -9 <PID>

# Veya farklı port'u .env'de ayarlayın
echo "PORT=5001" >> .env
```

### 4. "npm ERR! ERESOLVE could not resolve dependency"
```bash
# npm cache'i temizleyin
npm cache clean --force

# node_modules'i silin
rm -rf node_modules package-lock.json

# Yeniden yükleyin
npm install
```

---

## 📊 Veritabanı Komutları / Database Commands

```bash
# Migration'ları çalıştırma
npm run migrate

# Seed data ekleme
npm run seed

# PostgreSQL'e bağlanma
psql -U postgres jobmatch_db

# Tüm tabloları görmek
\dt

# Spesifik tablo görmek
\d users

# PostgreSQL'den çıkma
\q
```

---

## 🚀 Kullanıma Hazır / Production Ready

### Environment Variables

Production için aşağıdaki değişkenleri değiştirin:

```env
NODE_ENV=production
PORT=5000

# Strong JWT Secrets
JWT_SECRET=your-very-secure-random-string-at-least-32-characters
JWT_REFRESH_SECRET=your-very-secure-random-refresh-secret

# Production Database
DB_HOST=your-production-db-host
DB_NAME=your-production-db-name
DB_USER=production_user
DB_PASSWORD=your-strong-production-password

# OpenAI API Key
OPENAI_API_KEY=sk-your-real-openai-api-key

# CORS
CORS_ORIGIN=https://yourdomain.com

# Log Level
LOG_LEVEL=warn
```

### Docker ile Production Deploy

```bash
# Docker image build
docker build -t jobmatch-backend:latest .

# Container çalıştırma
docker run -d \
  --name jobmatch-api \
  -p 5000:5000 \
  --env-file .env.production \
  jobmatch-backend:latest
```

---

## 📚 API Documentation

Tüm API endpoints'i görmek için `/README.md` dosyasına bakın.

Örnek:
- `GET /health` - Sunucu durumu
- `POST /api/v1/auth/register` - Kayıt
- `POST /api/v1/auth/login` - Giriş
- `GET /api/v1/jobs` - İş ilanlarını al
- `GET /api/v1/cv/my-cv` - Base CV'yi al
- `GET /api/v1/applications` - Başvuruları al

---

## 🐛 Loglama / Logging

Loglar `logs/` klasöründe saklanır:

```bash
# Tüm logları görmek
tail -f logs/combined.log

# Sadece error loglarını görmek
tail -f logs/error.log

# Belirli bir log dosyasını arama
grep "keyword" logs/combined.log
```

---

## 🤝 Docker Compose Kontrol

```bash
# Tüm servisleri başlatma
docker-compose up -d

# Servislerin durumunu görmek
docker-compose ps

# Logları görmek
docker-compose logs -f

# Spesifik servislerin loglarını görmek
docker-compose logs -f api

# Servisleri durdurma
docker-compose down

# Servisleri yeniden başlatma
docker-compose restart

# Tüm veriyi silme ve yeniden başlatma
docker-compose down -v
docker-compose up -d
```

---

## ✅ Başarılı Kurulum Kontrol Listesi

- [ ] Node.js ve npm yüklü
- [ ] PostgreSQL yüklü ve çalışıyor
- [ ] Redis yüklü ve çalışıyor
- [ ] `npm install` başarıyla tamamlandı
- [ ] `.env` dosyası oluşturuldu ve ayarlandı
- [ ] `npm run migrate` başarıyla tamamlandı
- [ ] `npm run seed` başarıyla tamamlandı
- [ ] `npm run dev` çalışıyor
- [ ] `http://localhost:5000/health` yanıt veriyor
- [ ] API endpoints test edildi

---

## 📞 Yardım / Help

Sorun yaşarsanız:

1. Logları kontrol edin: `logs/combined.log`
2. `.env` dosyasını doğrulayın
3. Veritabanı bağlantısını kontrol edin
4. Redis'in çalışıyor olduğunu kontrol edin

---

**Backend kurulumu tamamlandı! 🎉**
