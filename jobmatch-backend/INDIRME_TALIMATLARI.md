# 📦 JobMatch Backend - İndirme ve Kurulum Talimatları

## 🎯 Dosyaları İndirme

### Seçenek 1: ZIP Arşivi (Önerilen)

Tüm projeyi tek bir arşiv dosyası olarak indirin:

**Dosya:** `jobmatch-backend.tar.gz` (yaklaşık 39 KB)
**Konum:** `/mnt/user-data/outputs/jobmatch-backend.tar.gz`

Claude.ai arayüzünden bu dosyayı indirebilirsiniz.

#### Arşivi Açma:

**Windows:**
```bash
# 7-Zip, WinRAR veya Windows'un yerleşik .tar.gz desteğini kullanın
# Veya Git Bash ile:
tar -xzf jobmatch-backend.tar.gz
```

**Mac/Linux:**
```bash
tar -xzf jobmatch-backend.tar.gz
cd jobmatch-backend
```

### Seçenek 2: Klasör Olarak

Alternatif olarak, `jobmatch-backend` klasörünün tamamını doğrudan indirebilirsiniz.

**Konum:** `/mnt/user-data/outputs/jobmatch-backend/`

---

## 📂 İndirdiğiniz Dosyalar

Toplam **33 dosya** içeren tam kapsamlı bir backend projesi:

```
jobmatch-backend/
│
├── 📋 Dokümantasyon (4 dosya)
│   ├── README.md                    # Detaylı İngilizce dokümantasyon
│   ├── BASLANGIC_REHBERI.md         # Türkçe hızlı başlangıç rehberi
│   ├── PROJE_OZETI.md               # Proje özeti ve özellikler
│   ├── API_TEST_COLLECTION.md       # API test örnekleri
│   └── DOSYA_YAPISI.txt             # Dosya listesi
│
├── ⚙️ Konfigürasyon (7 dosya)
│   ├── package.json                 # NPM bağımlılıkları ve scriptler
│   ├── .env.example                 # Environment variables şablonu
│   ├── .gitignore                   # Git ignore kuralları
│   ├── Dockerfile                   # Docker image tanımı
│   ├── docker-compose.yml           # Multi-container setup
│   ├── jest.config.js               # Test konfigürasyonu
│   └── INDIRME_TALIMATLARI.md       # Bu dosya
│
├── 💻 Kaynak Kod (20 dosya)
│   ├── src/
│   │   ├── config/                  # 3 dosya (database, redis, logger)
│   │   ├── controllers/             # 4 dosya (auth, jobs, cv, applications)
│   │   ├── middleware/              # 4 dosya (auth, validation, error, rate limit)
│   │   ├── routes/                  # 4 dosya (API route tanımları)
│   │   ├── services/                # 3 dosya (scraper, AI, PDF generator)
│   │   ├── queue/                   # 1 dosya (background jobs)
│   │   ├── database/                # 2 dosya (migration & seed)
│   │   └── server.js                # Ana uygulama giriş noktası
│
└── 🧪 Test (2 dosya)
    └── __tests__/
        ├── auth.test.js             # Auth endpoint testleri
        └── setup.js                 # Test setup

TOPLAM: 33 dosya, ~4,200 satır JavaScript kodu
```

---

## 🚀 Hızlı Kurulum (5 Dakika)

İndirdikten sonra projeyi çalıştırmak için:

### 1. Proje Klasörüne Girin
```bash
cd jobmatch-backend
```

### 2. Bağımlılıkları Yükleyin
```bash
npm install
```

Bu komut tüm gerekli paketleri yükleyecek (~2-3 dakika).

### 3. Environment Variables'ı Ayarlayın
```bash
# .env dosyasını oluşturun
cp .env.example .env

# .env dosyasını bir editörle açın ve aşağıdaki değerleri doldurun:
# - DB_PASSWORD (PostgreSQL şifreniz)
# - JWT_SECRET (güvenli bir anahtar)
# - JWT_REFRESH_SECRET (başka bir güvenli anahtar)
# - OPENAI_API_KEY (OpenAI API anahtarınız)
```

### 4. PostgreSQL Veritabanını Hazırlayın
```bash
# PostgreSQL'de veritabanı oluşturun
createdb jobmatch_db

# Migration'ları çalıştırın (tabloları oluşturur)
npm run migrate

# Seed verilerini yükleyin (örnek CV template'leri)
npm run seed
```

### 5. Redis'i Başlatın
```bash
# Docker ile (önerilen)
docker run -d -p 6379:6379 redis:latest

# Veya sistem Redis'i
redis-server
```

### 6. Uygulamayı Başlatın
```bash
# Development mode
npm run dev

# Production mode
npm start
```

Server `http://localhost:5000` adresinde çalışacak!

---

## 🐳 Docker ile Kurulum (2 Dakika)

Eğer Docker kullanmak isterseniz (daha kolay):

### 1. .env Dosyasını Hazırlayın
```bash
cp .env.example .env
# .env dosyasını açın ve sadece OPENAI_API_KEY'i ekleyin
```

### 2. Docker Compose ile Başlatın
```bash
docker-compose up -d
```

Bu komut otomatik olarak:
- ✅ PostgreSQL container'ı başlatır
- ✅ Redis container'ı başlatır
- ✅ Backend API container'ı başlatır
- ✅ Migration'ları çalıştırır

### 3. Log'ları İzleyin
```bash
docker-compose logs -f api
```

### 4. Durdurmak İçin
```bash
docker-compose down
```

---

## ✅ Kurulum Kontrolü

Kurulumun başarılı olup olmadığını kontrol edin:

### 1. Health Check
```bash
curl http://localhost:5000/health
```

**Beklenen Sonuç:**
```json
{
  "success": true,
  "message": "Server is healthy",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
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

Eğer `success: true` ve token alıyorsanız, her şey hazır! 🎉

---

## 📚 Dokümantasyon

Kurulumdan sonra şu dosyaları okuyun:

1. **README.md** - Tüm detaylar, API dokümantasyonu
2. **BASLANGIC_REHBERI.md** - Türkçe başlangıç rehberi
3. **API_TEST_COLLECTION.md** - Tüm endpoint'ler için örnekler
4. **PROJE_OZETI.md** - Proje özeti ve özellikler

---

## 🔧 Gereksinimler

Sisteminizde bunların kurulu olması gerekir:

### Zorunlu:
- ✅ Node.js 18 veya üzeri
- ✅ npm 9 veya üzeri
- ✅ PostgreSQL 13 veya üzeri
- ✅ Redis 6 veya üzeri

### Opsiyonel:
- Docker & Docker Compose (Docker kurulumu için)
- Git (versiyon kontrolü için)

---

## 🐛 Yaygın Sorunlar

### Sorun: `npm install` hatası
**Çözüm:** Node.js versiyonunuzu kontrol edin: `node --version` (18+ olmalı)

### Sorun: Database connection error
**Çözüm:** 
- PostgreSQL'in çalıştığından emin olun: `pg_isready`
- .env dosyasındaki DB bilgilerini kontrol edin

### Sorun: Redis connection error
**Çözüm:** 
- Redis'in çalıştığından emin olun: `redis-cli ping`
- Cevap "PONG" olmalı

### Sorun: Port 5000 already in use
**Çözüm:** 
- .env dosyasında PORT değişkenini değiştirin (örn: `PORT=5001`)

---

## 📞 Destek

Sorun yaşarsanız:

1. **README.md** dosyasını kontrol edin
2. **BASLANGIC_REHBERI.md** dosyasındaki "Yaygın Sorunlar" bölümüne bakın
3. Log dosyalarını kontrol edin: `logs/error.log`

---

## 🎉 Başarıyla Kuruldu!

Backend sisteminiz artık çalışır durumda! 

**Sıradaki adımlar:**
1. ✅ API'yi test edin (API_TEST_COLLECTION.md)
2. ✅ React Native uygulamanızı geliştirmeye başlayın
3. ✅ OpenAI API limitlerini göz önünde bulundurun

**İyi çalışmalar! 🚀**
