# BetterResume Backend API Documentation

## 📋 Base URL

```
http://localhost:5001/api/v1
```

## 🔐 Authentication

**Kimlik Doğrulama Opsiyonel:**
- Tüm endpoint'ler kimlik doğrulama olmadan çalışabilir
- Opsiyonel JWT token: `Authorization: Bearer <token>`
- Token yoksa default user ID kullanılır

---

## 🏥 Health Check

### GET /health

Sunucunun durumunu kontrol et.

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Server is healthy",
  "timestamp": "2025-11-02T19:22:33.110Z"
}
```

---

## 👤 Authentication Routes

### POST /auth/register

Yeni kullanıcı kaydı (opsiyonel).

**Request:**
```bash
curl -X POST http://localhost:5001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123",
    "fullName": "John Doe"
  }'
```

**Body Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| email | string | ✅ | User email (must be valid email format) |
| password | string | ✅ | Min 8 chars, uppercase, lowercase, number |
| fullName | string | ✅ | User's full name (2-100 chars) |

**Response (200 OK):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "userId": "uuid-here",
    "email": "user@example.com",
    "fullName": "John Doe"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Invalid email format",
  "error": "..."
}
```

---

### POST /auth/login

Kullanıcı girişi (opsiyonel).

**Request:**
```bash
curl -X POST http://localhost:5001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123"
  }'
```

**Body Parameters:**
| Parameter | Type | Required |
|-----------|------|----------|
| email | string | ✅ |
| password | string | ✅ |

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "jwt-token-here",
    "refreshToken": "refresh-token-here",
    "user": {
      "userId": "uuid-here",
      "email": "user@example.com",
      "fullName": "John Doe"
    }
  }
}
```

---

### POST /auth/refresh

Access token yenile.

**Request:**
```bash
curl -X POST http://localhost:5001/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "refresh-token-here"
  }'
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "accessToken": "new-jwt-token"
  }
}
```

---

### POST /auth/logout

Kullanıcı çıkışı.

**Request:**
```bash
curl -X POST http://localhost:5001/api/v1/auth/logout
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

### GET /auth/profile

Kullanıcı profili al (opsiyonel token).

**Request:**
```bash
curl http://localhost:5001/api/v1/auth/profile
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "userId": "uuid-here",
    "email": "user@example.com",
    "fullName": "John Doe",
    "phone": "+1234567890",
    "avatarUrl": "https://...",
    "lastLogin": "2025-11-02T19:00:00Z",
    "createdAt": "2025-10-30T10:00:00Z"
  }
}
```

---

### PUT /auth/profile

Kullanıcı profili güncelle.

**Request:**
```bash
curl -X PUT http://localhost:5001/api/v1/auth/profile \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Smith",
    "phone": "+9876543210"
  }'
```

**Body Parameters:**
| Parameter | Type | Required |
|-----------|------|----------|
| fullName | string | ❌ |
| phone | string | ❌ |

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "userId": "uuid-here",
    "fullName": "John Smith",
    "phone": "+9876543210"
  }
}
```

---

## 📄 CV Routes

### GET /cv/my-cv

Kullanıcının base CV'sini al.

**Request:**
```bash
curl http://localhost:5001/api/v1/cv/my-cv
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "cvId": "uuid-here",
    "userId": "user-uuid",
    "personalInfo": {
      "fullName": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "location": "San Francisco, CA",
      "website": "https://johndoe.com",
      "summary": "Senior Software Engineer with 5+ years experience"
    },
    "experience": [
      {
        "id": "uuid",
        "title": "Senior Software Engineer",
        "company": "Tech Company Inc",
        "location": "San Francisco, CA",
        "startDate": "2020-01-15",
        "endDate": null,
        "isCurrent": true,
        "description": "Led development of microservices architecture..."
      }
    ],
    "education": [
      {
        "id": "uuid",
        "school": "University of California",
        "degree": "Bachelor of Science",
        "field": "Computer Science",
        "startDate": "2016-09-01",
        "endDate": "2020-05-31",
        "location": "Berkeley, CA"
      }
    ],
    "skills": [
      {
        "id": "uuid",
        "name": "Python",
        "level": "expert",
        "category": "Backend"
      },
      {
        "id": "uuid",
        "name": "JavaScript",
        "level": "advanced",
        "category": "Frontend"
      }
    ],
    "languages": [
      {
        "id": "uuid",
        "name": "English",
        "proficiency": "fluent"
      },
      {
        "id": "uuid",
        "name": "Spanish",
        "proficiency": "intermediate"
      }
    ],
    "certifications": [
      {
        "id": "uuid",
        "name": "AWS Solutions Architect",
        "issuer": "Amazon",
        "date": "2021-06-15"
      }
    ],
    "projects": [
      {
        "id": "uuid",
        "name": "E-commerce Platform",
        "description": "Full-stack e-commerce solution",
        "technologies": ["Python", "React", "PostgreSQL"],
        "link": "https://github.com/..."
      }
    ],
    "createdAt": "2025-10-30T10:00:00Z",
    "updatedAt": "2025-11-02T19:00:00Z"
  }
}
```

---

### PUT /cv/my-cv

Base CV'yi güncelle.

**Request:**
```bash
curl -X PUT http://localhost:5001/api/v1/cv/my-cv \
  -H "Content-Type: application/json" \
  -d '{
    "personalInfo": {
      "fullName": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "location": "San Francisco, CA"
    },
    "summary": "Senior Software Engineer with 5+ years experience",
    "experience": [
      {
        "title": "Senior Software Engineer",
        "company": "Tech Company Inc",
        "location": "San Francisco, CA",
        "startDate": "2020-01-15",
        "endDate": null,
        "isCurrent": true,
        "description": "Led development of microservices architecture"
      }
    ],
    "education": [...],
    "skills": [...],
    "languages": [...],
    "certifications": [...]
  }'
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "CV updated successfully",
  "data": { ... }
}
```

---

### POST /cv/upload-pdf

PDF'den CV parse et ve kaydet.

**Request:**
```bash
curl -X POST http://localhost:5001/api/v1/cv/upload-pdf \
  -F "file=@/path/to/cv.pdf"
```

**Form Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| file | file | ✅ | PDF file (max 10MB) |

**Response (200 OK):**
```json
{
  "success": true,
  "message": "CV uploaded and parsed successfully",
  "data": {
    "parsedCV": {
      "personalInfo": {
        "fullName": "John Doe",
        "email": "john@example.com",
        "phone": "+1234567890",
        "location": "San Francisco, CA",
        "website": "https://johndoe.com",
        "summary": "Professional profile from CV"
      },
      "experience": [
        {
          "title": "Senior Software Engineer",
          "company": "Tech Company",
          "location": "San Francisco",
          "startDate": "2020-01-15",
          "endDate": null,
          "isCurrent": true,
          "description": "Job description extracted from PDF"
        }
      ],
      "education": [...],
      "skills": ["Python", "JavaScript", "Docker", ...],
      "languages": [...],
      "certifications": [...]
    },
    "summary": "Professional summary of the CV extracted by Gemini AI"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "No file uploaded"
}
```

---

### GET /cv/templates

Mevcut CV template'lerini al.

**Request:**
```bash
curl http://localhost:5001/api/v1/cv/templates
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "templateId": "uuid-here",
      "name": "Modern Professional",
      "description": "Clean and modern CV template",
      "category": "professional",
      "previewImageUrl": "https://...",
      "isPremium": false,
      "usageCount": 1250,
      "templateStructure": {
        "sections": ["header", "summary", "experience", "education", "skills"],
        "colors": ["#000000", "#FFFFFF"],
        "fonts": ["Arial", "Times New Roman"]
      }
    },
    {
      "templateId": "uuid-here",
      "name": "Creative",
      "description": "Colorful and creative CV template",
      "category": "creative",
      "previewImageUrl": "https://...",
      "isPremium": true,
      "usageCount": 850
    }
  ]
}
```

---

### POST /cv/generate

Belirli bir iş ilanı için optimize edilmiş CV oluştur.

**Request:**
```bash
curl -X POST http://localhost:5001/api/v1/cv/generate \
  -H "Content-Type: application/json" \
  -d '{
    "jobListingId": "job-uuid-here",
    "templateId": "template-uuid-here"
  }'
```

**Body Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| jobListingId | string | ✅ | Job listing UUID |
| templateId | string | ❌ | CV template UUID (default template if not provided) |

**Response (200 OK):**
```json
{
  "success": true,
  "message": "CV generated successfully",
  "data": {
    "cvVersionId": "uuid-here",
    "title": "CV - Tech Company Senior Engineer Position",
    "jobListingId": "job-uuid",
    "templateId": "template-uuid",
    "cvData": {
      "personalInfo": {...},
      "experience": [...],
      "education": [...],
      "skills": [...]
    },
    "matchScore": 85,
    "matchBreakdown": {
      "skills": 90,
      "experience": 85,
      "education": 75
    },
    "matchingSkills": ["Python", "Docker", "Kubernetes"],
    "missingSkills": ["Golang", "Rust"],
    "suggestions": [
      "Highlight your microservices architecture experience",
      "Add more emphasis on cloud deployment skills"
    ],
    "fileUrl": "https://...",
    "fileType": "pdf",
    "createdAt": "2025-11-02T19:00:00Z"
  }
}
```

---

### GET /cv/versions

Tüm CV versiyonlarını listele (pagination).

**Request:**
```bash
curl "http://localhost:5001/api/v1/cv/versions?page=1&limit=20"
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 20 | Items per page (max 100) |

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "cvVersions": [
      {
        "cvVersionId": "uuid",
        "title": "CV - Tech Company Position",
        "jobTitle": "Senior Software Engineer",
        "company": "Tech Company Inc",
        "matchScore": 85,
        "createdAt": "2025-11-02T19:00:00Z",
        "fileUrl": "https://..."
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 42,
      "totalPages": 3
    }
  }
}
```

---

### GET /cv/versions/:id

Belirli bir CV versiyonunun detaylarını al.

**Request:**
```bash
curl http://localhost:5001/api/v1/cv/versions/cv-version-uuid
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "cvVersionId": "uuid",
    "title": "CV - Tech Company Position",
    "jobListingId": "job-uuid",
    "templateId": "template-uuid",
    "jobTitle": "Senior Software Engineer",
    "company": "Tech Company Inc",
    "cvData": { ... },
    "matchScore": 85,
    "matchBreakdown": { ... },
    "fileUrl": "https://...",
    "fileType": "pdf",
    "createdAt": "2025-11-02T19:00:00Z"
  }
}
```

---

### GET /cv/export/:id

CV'yi PDF veya DOCX olarak indir.

**Request:**
```bash
# PDF olarak indir (default)
curl http://localhost:5001/api/v1/cv/export/cv-version-uuid?format=pdf \
  -o my-cv.pdf

# DOCX olarak indir
curl http://localhost:5001/api/v1/cv/export/cv-version-uuid?format=docx \
  -o my-cv.docx
```

**Query Parameters:**
| Parameter | Type | Default | Options |
|-----------|------|---------|---------|
| format | string | pdf | pdf, docx |

**Response (200 OK):**
- Returns binary file (PDF or DOCX)
- Content-Type: `application/pdf` or `application/vnd.openxmlformats-officedocument.wordprocessingml.document`

---

## 💼 Jobs Routes

### POST /jobs/parse

Web sitesinden iş ilanını parse et ve kaydet.

**Request:**
```bash
curl -X POST http://localhost:5001/api/v1/jobs/parse \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://www.linkedin.com/jobs/view/123456789"
  }'
```

**Body Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| url | string | ✅ | Valid job listing URL |

**Supported Platforms:**
- LinkedIn Jobs
- Kariyer.net
- Indeed
- Generic websites

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Job parsing started (analysis in progress)",
  "data": {
    "jobId": "uuid-here",
    "title": "Senior Software Engineer",
    "company": "Tech Company Inc",
    "location": "San Francisco, CA",
    "jobType": "full-time",
    "workModel": "hybrid",
    "sourceUrl": "https://...",
    "sourcePlatform": "linkedin",
    "rawDescription": "We are looking for...",
    "salary": {
      "min": 150000,
      "max": 200000,
      "currency": "USD"
    },
    "postedDate": "2025-11-01T10:00:00Z",
    "isAnalyzed": false,
    "status": "saved",
    "createdAt": "2025-11-02T19:00:00Z"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Invalid URL provided"
}
```

---

### POST /jobs/:id/analyze

İş ilanını Gemini AI ile analiz et (arka planda).

**Request:**
```bash
curl -X POST http://localhost:5001/api/v1/jobs/job-uuid/analyze
```

**Response (202 Accepted):**
```json
{
  "success": true,
  "message": "Job analysis started",
  "data": {
    "jobId": "uuid",
    "analysisStatus": "pending"
  }
}
```

---

### GET /jobs

Tüm iş ilanlarını listele (filtreleme ve pagination).

**Request:**
```bash
curl "http://localhost:5001/api/v1/jobs?page=1&limit=20&status=saved&sortBy=createdAt&sortOrder=desc"
```

**Query Parameters:**
| Parameter | Type | Default | Options |
|-----------|------|---------|---------|
| page | number | 1 | - |
| limit | number | 20 | max 100 |
| status | string | - | saved, applied, interviewing, rejected, offer, accepted |
| platform | string | - | linkedin, indeed, kariyer.net |
| sortBy | string | createdAt | createdAt, updatedAt, title, company |
| sortOrder | string | desc | asc, desc |

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "jobs": [
      {
        "jobId": "uuid",
        "title": "Senior Software Engineer",
        "company": "Tech Company Inc",
        "location": "San Francisco, CA",
        "jobType": "full-time",
        "workModel": "hybrid",
        "salary": {
          "min": 150000,
          "max": 200000,
          "currency": "USD"
        },
        "status": "saved",
        "sourcePlatform": "linkedin",
        "isAnalyzed": true,
        "postedDate": "2025-11-01T10:00:00Z",
        "createdAt": "2025-11-02T19:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "totalPages": 3
    }
  }
}
```

---

### GET /jobs/:id

Belirli bir iş ilanının detaylarını al.

**Request:**
```bash
curl http://localhost:5001/api/v1/jobs/job-uuid
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "jobId": "uuid",
    "title": "Senior Software Engineer",
    "company": "Tech Company Inc",
    "location": "San Francisco, CA",
    "jobType": "full-time",
    "workModel": "hybrid",
    "sourceUrl": "https://...",
    "sourcePlatform": "linkedin",
    "rawDescription": "Full job description text...",
    "salary": {
      "min": 150000,
      "max": 200000,
      "currency": "USD"
    },
    "postedDate": "2025-11-01T10:00:00Z",
    "deadlineDate": "2025-11-30T23:59:59Z",
    "isAnalyzed": true,
    "analysisResult": {
      "summary": "Looking for experienced engineer to lead microservices development",
      "requirements": [
        "5+ years software engineering experience",
        "Strong Python/Go skills",
        "Kubernetes experience"
      ],
      "responsibilities": [
        "Design and implement scalable microservices",
        "Lead technical design reviews",
        "Mentor junior engineers"
      ],
      "skillsRequired": ["Python", "Go", "Kubernetes", "Docker", "PostgreSQL"],
      "experienceLevel": "senior",
      "educationRequired": "Bachelor's Degree in Computer Science",
      "keywords": ["microservices", "cloud", "kubernetes", "leadership"],
      "benefits": ["Health insurance", "401k", "Remote work", "Stock options"]
    },
    "keywords": ["microservices", "kubernetes", "cloud"],
    "notes": "Great opportunity, matches my profile well",
    "status": "saved",
    "createdAt": "2025-11-02T19:00:00Z",
    "updatedAt": "2025-11-02T19:00:00Z"
  }
}
```

---

### PUT /jobs/:id

İş ilanını güncelle (status, notes, vb).

**Request:**
```bash
curl -X PUT http://localhost:5001/api/v1/jobs/job-uuid \
  -H "Content-Type: application/json" \
  -d '{
    "status": "applied",
    "notes": "Applied on Nov 2, waiting for response"
  }'
```

**Body Parameters:**
| Parameter | Type | Required | Options |
|-----------|------|----------|---------|
| status | string | ❌ | saved, applied, interviewing, rejected, offer, accepted |
| notes | string | ❌ | Free text notes |

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Job updated successfully",
  "data": {
    "jobId": "uuid",
    "status": "applied",
    "notes": "Applied on Nov 2, waiting for response",
    "updatedAt": "2025-11-02T20:00:00Z"
  }
}
```

---

### DELETE /jobs/:id

İş ilanını sil.

**Request:**
```bash
curl -X DELETE http://localhost:5001/api/v1/jobs/job-uuid
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Job deleted successfully"
}
```

---

## 📤 Applications Routes

### POST /applications

Yeni başvuru oluştur.

**Request:**
```bash
curl -X POST http://localhost:5001/api/v1/applications \
  -H "Content-Type: application/json" \
  -d '{
    "jobListingId": "job-uuid",
    "cvVersionId": "cv-version-uuid",
    "appliedDate": "2025-11-02T10:00:00Z",
    "priority": 4,
    "contactPerson": "John Smith",
    "contactEmail": "john@techcompany.com",
    "contactPhone": "+1234567890",
    "notes": "Great fit for our team"
  }'
```

**Body Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| jobListingId | string | ✅ | Job listing UUID |
| cvVersionId | string | ❌ | CV version UUID |
| appliedDate | string (ISO) | ❌ | Application date |
| priority | number | ❌ | 1-5 priority level (default 3) |
| contactPerson | string | ❌ | Hiring manager name |
| contactEmail | string | ❌ | Contact email |
| contactPhone | string | ❌ | Contact phone |
| notes | string | ❌ | Application notes |

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Application created successfully",
  "data": {
    "applicationId": "uuid",
    "jobListingId": "job-uuid",
    "cvVersionId": "cv-uuid",
    "status": "pending",
    "priority": 4,
    "appliedDate": "2025-11-02T10:00:00Z",
    "contactPerson": "John Smith",
    "contactEmail": "john@techcompany.com",
    "notes": "Great fit for our team",
    "createdAt": "2025-11-02T19:00:00Z"
  }
}
```

---

### GET /applications

Tüm başvuruları listele (filtreleme ve pagination).

**Request:**
```bash
curl "http://localhost:5001/api/v1/applications?page=1&limit=20&status=pending&sortBy=appliedDate&sortOrder=desc"
```

**Query Parameters:**
| Parameter | Type | Default | Options |
|-----------|------|---------|---------|
| page | number | 1 | - |
| limit | number | 20 | max 100 |
| status | string | - | pending, applied, interviewing, rejected, offer, accepted |
| priority | number | - | 1-5 |
| sortBy | string | appliedDate | appliedDate, updatedAt, priority, status |
| sortOrder | string | desc | asc, desc |

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "applications": [
      {
        "applicationId": "uuid",
        "jobTitle": "Senior Software Engineer",
        "company": "Tech Company Inc",
        "status": "pending",
        "priority": 4,
        "appliedDate": "2025-11-02T10:00:00Z",
        "responseDate": null,
        "interviewDate": null,
        "createdAt": "2025-11-02T19:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 18,
      "totalPages": 1
    }
  }
}
```

---

### GET /applications/stats

Başvuru istatistiklerini al.

**Request:**
```bash
curl http://localhost:5001/api/v1/applications/stats
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "totalApplications": 42,
    "byStatus": {
      "pending": 15,
      "applied": 12,
      "interviewing": 8,
      "rejected": 5,
      "offer": 1,
      "accepted": 1
    },
    "conversionRate": 9.52,
    "averageDaysToResponse": 5,
    "thisMonth": 12,
    "lastMonth": 30
  }
}
```

---

### GET /applications/:id

Belirli bir başvurunun detaylarını al.

**Request:**
```bash
curl http://localhost:5001/api/v1/applications/app-uuid
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "applicationId": "uuid",
    "jobId": "job-uuid",
    "jobTitle": "Senior Software Engineer",
    "company": "Tech Company Inc",
    "cvVersionId": "cv-uuid",
    "status": "pending",
    "appliedDate": "2025-11-02T10:00:00Z",
    "responseDate": null,
    "interviewDates": [],
    "rejectionReason": null,
    "offerDetails": null,
    "priority": 4,
    "reminderDate": "2025-11-09T10:00:00Z",
    "contactPerson": "John Smith",
    "contactEmail": "john@techcompany.com",
    "contactPhone": "+1234567890",
    "notes": "Great fit for our team",
    "createdAt": "2025-11-02T19:00:00Z",
    "updatedAt": "2025-11-02T19:00:00Z"
  }
}
```

---

### PUT /applications/:id

Başvuru detaylarını güncelle.

**Request:**
```bash
curl -X PUT http://localhost:5001/api/v1/applications/app-uuid \
  -H "Content-Type: application/json" \
  -d '{
    "status": "interviewing",
    "interviewDates": ["2025-11-10T14:00:00Z", "2025-11-15T10:00:00Z"],
    "notes": "First round passed, second interview scheduled"
  }'
```

**Body Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| status | string | ❌ | pending, applied, interviewing, rejected, offer, accepted |
| followUpDate | string (ISO) | ❌ | Follow-up date |
| responseDate | string (ISO) | ❌ | Response date |
| interviewDates | array | ❌ | Array of interview dates |
| rejectionReason | string | ❌ | Reason for rejection |
| offerDetails | object | ❌ | Offer details (salary, benefits, etc) |
| notes | string | ❌ | Application notes |
| priority | number | ❌ | 1-5 priority level |
| reminderDate | string (ISO) | ❌ | Reminder date |
| contactPerson | string | ❌ | Hiring manager name |
| contactEmail | string | ❌ | Contact email |
| contactPhone | string | ❌ | Contact phone |

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Application updated successfully",
  "data": {
    "applicationId": "uuid",
    "status": "interviewing",
    "interviewDates": ["2025-11-10T14:00:00Z", "2025-11-15T10:00:00Z"],
    "notes": "First round passed, second interview scheduled",
    "updatedAt": "2025-11-02T20:00:00Z"
  }
}
```

---

### DELETE /applications/:id

Başvuruyu sil.

**Request:**
```bash
curl -X DELETE http://localhost:5001/api/v1/applications/app-uuid
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Application deleted successfully"
}
```

---

## 🔄 Common Response Formats

### Success Response (2xx)
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
```

### Error Response (4xx, 5xx)
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information",
  "statusCode": 400
}
```

---

## 📊 Data Types & Formats

### Dates
- Format: ISO 8601 (e.g., `2025-11-02T19:00:00Z`)
- Timezone: UTC

### Currency
- Format: Standard currency codes (USD, EUR, GBP, TRY, etc)
- Numbers: Integers representing cents (150000 = $1500.00)

### Phone Numbers
- Format: E.164 international format (e.g., `+1234567890`)
- Optional if not provided

---

## 🔗 Frontend Integration Tips

### 1. CV Upload
```javascript
const formData = new FormData();
formData.append('file', pdfFile);

const response = await fetch('http://localhost:5001/api/v1/cv/upload-pdf', {
  method: 'POST',
  body: formData
});
```

### 2. Job Parsing
```javascript
const response = await fetch('http://localhost:5001/api/v1/jobs/parse', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    url: 'https://linkedin.com/jobs/view/123'
  })
});
```

### 3. CV Generation for Job
```javascript
const response = await fetch('http://localhost:5001/api/v1/cv/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    jobListingId: 'job-uuid',
    templateId: 'template-uuid' // optional
  })
});
```

### 4. Application Creation
```javascript
const response = await fetch('http://localhost:5001/api/v1/applications', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    jobListingId: 'job-uuid',
    cvVersionId: 'cv-uuid',
    priority: 4,
    notes: 'Applied via BetterResume'
  })
});
```

---

## ⚠️ Rate Limiting

- **Global API:** 100 requests per 15 minutes
- **Auth Endpoints:** Stricter rate limits
- **Job Scraping:** Rate limited to prevent abuse
- **AI Analysis:** Limited based on API quotas

Headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1234567890
```

---

## 🆘 Error Codes

| Status | Message | Cause |
|--------|---------|-------|
| 200 | OK | Successful request |
| 201 | Created | Resource created successfully |
| 202 | Accepted | Async task started |
| 400 | Bad Request | Invalid input parameters |
| 401 | Unauthorized | Missing/invalid authentication |
| 403 | Forbidden | Access denied |
| 404 | Not Found | Resource not found |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |
| 503 | Service Unavailable | Service temporarily down |

---

## 📝 Notes

- **Kimlik Doğrulama Opsiyonel:** Tüm endpoint'ler kimlik doğrulama olmadan çalışır
- **Varsayılan Kullanıcı:** Kimlik doğrulama olmadığında default user ID kullanılır
- **CORS:** Frontend herhangi bir origin'den request gönderebilir
- **PDF Export:** Asenkron işlem, biraz zaman alabilir

---

Generated: 2025-11-02
API Version: v1
Backend Port: 5001
