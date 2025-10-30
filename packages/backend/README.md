# JobMatch Backend API

Job listing parser and CV optimizer backend application for the Better Resume project.

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- PostgreSQL >= 13
- Redis >= 6
- Docker & Docker Compose (optional, for containerized setup)
- OpenAI API Key

### Installation

1. **Install dependencies**

```bash
npm install
```

2. **Setup environment variables**

```bash
# Copy the example env file
cp .env.example .env

# Edit .env with your configuration
# Important: Update DB credentials and OpenAI API key
```

3. **Setup Database (Choose one method)**

#### Method A: Using Docker Compose (Recommended)

```bash
# Start PostgreSQL and Redis
docker-compose up -d

# Run migrations
npm run migrate

# Seed initial data (CV templates)
npm run seed
```

#### Method B: Local Installation

1. **Start PostgreSQL**
```bash
# macOS (with Homebrew)
brew services start postgresql

# Or run PostgreSQL manually
postgres -D /usr/local/var/postgres
```

2. **Start Redis**
```bash
# macOS (with Homebrew)
brew services start redis

# Or run Redis manually
redis-server
```

3. **Create database**
```bash
createdb jobmatch_db
```

4. **Run migrations and seed**
```bash
npm run migrate
npm run seed
```

### Start Development Server

```bash
npm run dev
```

Server will start on `http://localhost:5000`

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api/v1
```

### Health Check
```http
GET /health
```

### Authentication Endpoints

#### Register
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123",
  "fullName": "John Doe"
}
```

#### Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123"
}
```

#### Refresh Token
```http
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

#### Get Profile
```http
GET /api/v1/auth/profile
Authorization: Bearer <access_token>
```

#### Update Profile
```http
PUT /api/v1/auth/profile
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "fullName": "John Doe Updated",
  "phone": "+1234567890",
  "avatarUrl": "https://example.com/avatar.jpg"
}
```

### Job Listings Endpoints

#### Parse Job from URL
```http
POST /api/v1/jobs/parse
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "url": "https://www.linkedin.com/jobs/view/..."
}
```

#### Analyze Job
```http
POST /api/v1/jobs/:id/analyze
Authorization: Bearer <access_token>
```

#### Get All Jobs
```http
GET /api/v1/jobs?page=1&limit=20&status=saved
Authorization: Bearer <access_token>
```

#### Get Job Details
```http
GET /api/v1/jobs/:id
Authorization: Bearer <access_token>
```

#### Update Job
```http
PUT /api/v1/jobs/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "notes": "Interesting position",
  "status": "applied"
}
```

#### Delete Job
```http
DELETE /api/v1/jobs/:id
Authorization: Bearer <access_token>
```

### CV Endpoints

#### Get My CV
```http
GET /api/v1/cv/my-cv
Authorization: Bearer <access_token>
```

#### Update My CV
```http
PUT /api/v1/cv/my-cv
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "personal_info": {
    "full_name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890"
  },
  "summary": "Experienced software developer...",
  "experience": [...],
  "education": [...],
  "skills": [...]
}
```

#### Generate Optimized CV
```http
POST /api/v1/cv/generate
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "jobListingId": "uuid",
  "templateId": "uuid"
}
```

#### Get CV Versions
```http
GET /api/v1/cv/versions?page=1&limit=20
Authorization: Bearer <access_token>
```

#### Get CV Version Details
```http
GET /api/v1/cv/versions/:id
Authorization: Bearer <access_token>
```

#### Export CV as PDF
```http
GET /api/v1/cv/export/:id?format=pdf
Authorization: Bearer <access_token>
```

#### Get CV Templates
```http
GET /api/v1/cv/templates
Authorization: Bearer <access_token>
```

### Application Tracking Endpoints

#### Create Application
```http
POST /api/v1/applications
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "jobListingId": "uuid",
  "status": "applied",
  "appliedDate": "2024-01-15",
  "notes": "Applied via website"
}
```

#### Get All Applications
```http
GET /api/v1/applications?page=1&limit=20&status=applied
Authorization: Bearer <access_token>
```

#### Get Application Statistics
```http
GET /api/v1/applications/stats
Authorization: Bearer <access_token>
```

#### Get Application Details
```http
GET /api/v1/applications/:id
Authorization: Bearer <access_token>
```

#### Update Application
```http
PUT /api/v1/applications/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "status": "interviewing",
  "interviewDates": ["2024-01-20"],
  "notes": "First interview scheduled"
}
```

#### Delete Application
```http
DELETE /api/v1/applications/:id
Authorization: Bearer <access_token>
```

## 🏗️ Project Structure

```
packages/backend/
├── src/
│   ├── config/              # Configuration files
│   │   ├── database.js      # PostgreSQL configuration
│   │   ├── redis.js         # Redis configuration
│   │   └── logger.js        # Winston logger setup
│   ├── controllers/         # Route controllers
│   │   ├── authController.js
│   │   ├── jobController.js
│   │   ├── cvController.js
│   │   └── applicationController.js
│   ├── middleware/          # Express middleware
│   │   ├── auth.js          # JWT verification
│   │   ├── validation.js    # Input validation
│   │   ├── errorHandler.js  # Error handling
│   │   └── rateLimiter.js   # Rate limiting
│   ├── routes/              # API routes
│   │   ├── auth.routes.js
│   │   ├── jobs.routes.js
│   │   ├── cv.routes.js
│   │   └── applications.routes.js
│   ├── services/            # Business logic
│   │   ├── scraperService.js
│   │   ├── aiAnalysisService.js
│   │   └── pdfGeneratorService.js
│   ├── queue/               # Background jobs
│   │   └── jobParser.queue.js
│   ├── database/            # Database migrations
│   │   ├── migrate.js
│   │   └── seed.js
│   └── server.js            # Express app entry point
├── uploads/                 # Uploaded files directory
├── logs/                    # Application logs
├── docker-compose.yml       # Docker services configuration
├── Dockerfile               # Docker image definition
├── package.json
├── .env.example
└── README.md
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm run test:watch
```

## 📝 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment | development, production |
| `PORT` | Server port | 5000 |
| `DB_HOST` | PostgreSQL host | localhost |
| `DB_PORT` | PostgreSQL port | 5432 |
| `DB_NAME` | Database name | jobmatch_db |
| `DB_USER` | Database user | postgres |
| `DB_PASSWORD` | Database password | postgres |
| `REDIS_HOST` | Redis host | localhost |
| `REDIS_PORT` | Redis port | 6379 |
| `JWT_SECRET` | JWT secret key | your-secret |
| `JWT_REFRESH_SECRET` | JWT refresh secret | your-refresh-secret |
| `OPENAI_API_KEY` | OpenAI API key | sk-xxx |
| `CORS_ORIGIN` | CORS allowed origin | http://localhost:3000 |
| `LOG_LEVEL` | Log level | info, debug, error |

## 🔒 Security Features

- JWT-based authentication with refresh tokens
- Password hashing with bcryptjs
- Rate limiting on API endpoints
- CORS configuration
- Helmet for security headers
- Input validation with Joi
- SQL injection protection
- XSS protection

## 🐛 Troubleshooting

### Database Connection Issues

1. Check PostgreSQL is running:
```bash
psql -U postgres -c "SELECT version();"
```

2. Verify database exists:
```bash
psql -l | grep jobmatch_db
```

3. Check connection string in `.env`

### Redis Connection Issues

1. Check Redis is running:
```bash
redis-cli ping
```

2. Verify Redis host and port in `.env`

### Docker Issues

1. Clean up containers:
```bash
docker-compose down
docker system prune
```

2. Rebuild images:
```bash
docker-compose build --no-cache
```

## 📚 Features

### Job Listing Management
- Parse job listings from multiple platforms (LinkedIn, Kariyer.net, Indeed)
- Auto-detect job type, work model, salary
- AI-powered job analysis
- Job status tracking
- Notes and annotations

### CV Management
- Create and manage base CV
- Generate job-specific CV versions
- Multiple CV templates
- AI-powered suggestions
- PDF export capability
- Match scoring

### Application Tracking
- Track job applications
- Status management
- Interview scheduling
- Reminders and follow-ups
- Statistics and analytics

### AI Features
- OpenAI GPT-4 integration
- Job requirement analysis
- CV-Job matching
- Automated optimization suggestions

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 📧 Support

For issues and questions, please open an issue on GitHub.

## 🎯 Roadmap

- [ ] Email notifications
- [ ] Resume file upload
- [ ] Social login (Google, LinkedIn)
- [ ] Advanced job search filters
- [ ] Interview preparation guides
- [ ] Salary negotiation tools
- [ ] Analytics dashboard
- [ ] GraphQL API alternative

---

**Made with ❤️ for Better Resume project**
