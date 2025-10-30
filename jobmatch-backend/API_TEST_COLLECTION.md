# JobMatch API Test Collection

Bu dosya tüm API endpoint'lerini test etmek için kullanabileceğiniz örnek request'leri içerir.

## Setup

1. Base URL: `http://localhost:5000/api/v1`
2. İlk önce register/login yaparak token alın
3. Token'ı diğer request'lerde `Authorization: Bearer <token>` header'ında kullanın

---

## 1. Authentication

### 1.1 Register
```http
POST {{baseUrl}}/auth/register
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "Test1234",
  "fullName": "Test User"
}
```

### 1.2 Login
```http
POST {{baseUrl}}/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "Test1234"
}
```

Response'dan `accessToken` ve `refreshToken` alın.

### 1.3 Get Profile
```http
GET {{baseUrl}}/auth/profile
Authorization: Bearer {{accessToken}}
```

### 1.4 Update Profile
```http
PUT {{baseUrl}}/auth/profile
Authorization: Bearer {{accessToken}}
Content-Type: application/json

{
  "fullName": "Updated Name",
  "phone": "+905551234567"
}
```

### 1.5 Refresh Token
```http
POST {{baseUrl}}/auth/refresh
Content-Type: application/json

{
  "refreshToken": "{{refreshToken}}"
}
```

### 1.6 Logout
```http
POST {{baseUrl}}/auth/logout
Authorization: Bearer {{accessToken}}
Content-Type: application/json

{
  "refreshToken": "{{refreshToken}}"
}
```

---

## 2. Job Listings

### 2.1 Parse Job from LinkedIn
```http
POST {{baseUrl}}/jobs/parse
Authorization: Bearer {{accessToken}}
Content-Type: application/json

{
  "url": "https://www.linkedin.com/jobs/view/3812345678/"
}
```

### 2.2 Parse Job from Kariyer.net
```http
POST {{baseUrl}}/jobs/parse
Authorization: Bearer {{accessToken}}
Content-Type: application/json

{
  "url": "https://www.kariyer.net/is-ilani/..."
}
```

### 2.3 Analyze Job (AI)
```http
POST {{baseUrl}}/jobs/{{jobId}}/analyze
Authorization: Bearer {{accessToken}}
```

### 2.4 Get All Jobs (with filters)
```http
GET {{baseUrl}}/jobs?page=1&limit=20&status=saved&platform=linkedin
Authorization: Bearer {{accessToken}}
```

### 2.5 Get Job by ID
```http
GET {{baseUrl}}/jobs/{{jobId}}
Authorization: Bearer {{accessToken}}
```

### 2.6 Update Job
```http
PUT {{baseUrl}}/jobs/{{jobId}}
Authorization: Bearer {{accessToken}}
Content-Type: application/json

{
  "notes": "Very interesting position!",
  "status": "applied"
}
```

### 2.7 Delete Job
```http
DELETE {{baseUrl}}/jobs/{{jobId}}
Authorization: Bearer {{accessToken}}
```

---

## 3. CV Management

### 3.1 Get My Base CV
```http
GET {{baseUrl}}/cv/my-cv
Authorization: Bearer {{accessToken}}
```

### 3.2 Update My Base CV
```http
PUT {{baseUrl}}/cv/my-cv
Authorization: Bearer {{accessToken}}
Content-Type: application/json

{
  "personal_info": {
    "full_name": "John Doe",
    "email": "john@example.com",
    "phone": "+905551234567",
    "location": "Istanbul, Turkey",
    "linkedin": "linkedin.com/in/johndoe"
  },
  "summary": "Experienced software developer with 5+ years of expertise in full-stack development...",
  "experience": [
    {
      "title": "Senior Software Developer",
      "company": "Tech Company",
      "location": "Istanbul, Turkey",
      "start_date": "2020-01-01",
      "end_date": null,
      "description": "Leading development of microservices architecture",
      "achievements": [
        "Reduced API response time by 40%",
        "Mentored 3 junior developers"
      ]
    }
  ],
  "education": [
    {
      "degree": "Bachelor of Computer Science",
      "institution": "University Name",
      "location": "Istanbul, Turkey",
      "start_date": "2014-09-01",
      "end_date": "2018-06-01",
      "gpa": "3.5"
    }
  ],
  "skills": [
    { "name": "JavaScript", "level": "expert", "category": "Programming" },
    { "name": "React", "level": "expert", "category": "Frontend" },
    { "name": "Node.js", "level": "advanced", "category": "Backend" },
    { "name": "PostgreSQL", "level": "intermediate", "category": "Database" }
  ],
  "languages": [
    { "name": "Turkish", "level": "native" },
    { "name": "English", "level": "fluent" }
  ],
  "certifications": [
    {
      "name": "AWS Certified Developer",
      "issuer": "Amazon Web Services",
      "date": "2022-05-01",
      "url": "https://..."
    }
  ]
}
```

### 3.3 Get CV Templates
```http
GET {{baseUrl}}/cv/templates
Authorization: Bearer {{accessToken}}
```

### 3.4 Generate Optimized CV for Job
```http
POST {{baseUrl}}/cv/generate
Authorization: Bearer {{accessToken}}
Content-Type: application/json

{
  "jobListingId": "{{jobId}}",
  "templateId": "{{templateId}}"
}
```

### 3.5 Get All CV Versions
```http
GET {{baseUrl}}/cv/versions?page=1&limit=20
Authorization: Bearer {{accessToken}}
```

### 3.6 Get CV Version by ID
```http
GET {{baseUrl}}/cv/versions/{{cvVersionId}}
Authorization: Bearer {{accessToken}}
```

### 3.7 Export CV as PDF
```http
GET {{baseUrl}}/cv/export/{{cvVersionId}}?format=pdf
Authorization: Bearer {{accessToken}}
```

---

## 4. Applications

### 4.1 Create Application
```http
POST {{baseUrl}}/applications
Authorization: Bearer {{accessToken}}
Content-Type: application/json

{
  "jobListingId": "{{jobId}}",
  "cvVersionId": "{{cvVersionId}}",
  "appliedDate": "2024-01-15",
  "notes": "Applied through company website",
  "priority": 4,
  "contactPerson": "HR Manager Name",
  "contactEmail": "hr@company.com"
}
```

### 4.2 Get All Applications
```http
GET {{baseUrl}}/applications?page=1&limit=20&status=applied
Authorization: Bearer {{accessToken}}
```

### 4.3 Get Application by ID
```http
GET {{baseUrl}}/applications/{{applicationId}}
Authorization: Bearer {{accessToken}}
```

### 4.4 Update Application
```http
PUT {{baseUrl}}/applications/{{applicationId}}
Authorization: Bearer {{accessToken}}
Content-Type: application/json

{
  "status": "interviewing",
  "responseDate": "2024-01-20",
  "interviewDates": ["2024-01-25T10:00:00Z"],
  "notes": "First interview scheduled - technical round"
}
```

### 4.5 Update Application - Rejected
```http
PUT {{baseUrl}}/applications/{{applicationId}}
Authorization: Bearer {{accessToken}}
Content-Type: application/json

{
  "status": "rejected",
  "responseDate": "2024-01-22",
  "rejectionReason": "Position filled by another candidate"
}
```

### 4.6 Update Application - Offer
```http
PUT {{baseUrl}}/applications/{{applicationId}}
Authorization: Bearer {{accessToken}}
Content-Type: application/json

{
  "status": "offer",
  "responseDate": "2024-01-30",
  "offerDetails": {
    "salary": 15000,
    "currency": "TRY",
    "startDate": "2024-02-15",
    "benefits": ["Health insurance", "Remote work", "Stock options"]
  }
}
```

### 4.7 Get Application Statistics
```http
GET {{baseUrl}}/applications/stats
Authorization: Bearer {{accessToken}}
```

### 4.8 Delete Application
```http
DELETE {{baseUrl}}/applications/{{applicationId}}
Authorization: Bearer {{accessToken}}
```

---

## 5. Health Check

### 5.1 Check Server Health
```http
GET http://localhost:5000/health
```

---

## Postman Environment Variables

Postman'de kullanmak için environment variables:

```json
{
  "baseUrl": "http://localhost:5000/api/v1",
  "accessToken": "",
  "refreshToken": "",
  "jobId": "",
  "cvVersionId": "",
  "templateId": "",
  "applicationId": ""
}
```

## Test Senaryosu

### Tam İş Akışı Testi

1. **Register** → `accessToken` alın
2. **Update Profile** → Profil bilgilerini tamamlayın
3. **Get Templates** → Template ID alın
4. **Update My CV** → Base CV'nizi oluşturun
5. **Parse Job** → İş ilanı ekleyin → `jobId` alın
6. **Analyze Job** → İş ilanını AI ile analiz ettirin
7. **Generate CV** → İş ilanına özel CV oluşturun → `cvVersionId` alın
8. **Export CV** → PDF olarak indirin
9. **Create Application** → Başvuru ekleyin → `applicationId` alın
10. **Get Stats** → İstatistikleri görüntüleyin
11. **Update Application** → Durumu güncelleyin (interviewing → offer → accepted)

---

## Curl Örnekleri

### Register
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234","fullName":"Test User"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234"}'
```

### Get Jobs
```bash
curl -X GET http://localhost:5000/api/v1/jobs \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Response Examples

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

### Pagination Response
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "totalPages": 3
    }
  }
}
```
