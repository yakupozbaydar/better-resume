# JobMatch Backend API

Job listing parser and CV optimizer backend application.

## 🚀 Features

- **Job Listing Parser**: Automatically scrapes and parses job listings from LinkedIn, Kariyer.net, Indeed, and other platforms
- **AI Analysis**: Analyzes job requirements using OpenAI GPT-4
- **CV Optimization**: Generates optimized CVs tailored to specific job listings
- **Match Scoring**: Calculates compatibility score between CV and job requirements
- **Application Tracking**: Track job applications with status updates
- **Template System**: Multiple professional CV templates
- **PDF Export**: Export optimized CVs as PDF documents

## 📋 Prerequisites

- Node.js >= 18.0.0
- PostgreSQL >= 13
- Redis >= 6
- OpenAI API Key

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd jobmatch-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Setup environment variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and configure your environment variables:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jobmatch_db
DB_USER=postgres
DB_PASSWORD=your_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret

# OpenAI
OPENAI_API_KEY=sk-your-api-key
```

### 4. Setup PostgreSQL Database

```bash
# Create database
createdb jobmatch_db

# Run migrations
npm run migrate

# Seed initial data (CV templates)
npm run seed
```

### 5. Start Redis

```bash
# Using Docker
docker run -d -p 6379:6379 redis:latest

# Or using local Redis
redis-server
```

## 🚀 Running the Application

### Development

```bash
npm run dev
```

Server will start on `http://localhost:5000`

### Production

```bash
npm start
```

## 📚 API Documentation

### Base URL

```
http://localhost:5000/api/v1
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

#### Get Profile
```http
GET /api/v1/auth/profile
Authorization: Bearer <access_token>
```

### Job Listing Endpoints

#### Parse Job URL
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

## 🏗️ Project Structure

```
jobmatch-backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── database.js
│   │   ├── redis.js
│   │   └── logger.js
│   ├── controllers/      # Route controllers
│   │   ├── authController.js
│   │   ├── jobController.js
│   │   └── cvController.js
│   ├── middleware/       # Express middleware
│   │   ├── auth.js
│   │   ├── validation.js
│   │   ├── errorHandler.js
│   │   └── rateLimiter.js
│   ├── models/           # Database models (optional)
│   ├── routes/           # API routes
│   │   ├── auth.routes.js
│   │   ├── jobs.routes.js
│   │   └── cv.routes.js
│   ├── services/         # Business logic
│   │   ├── scraperService.js
│   │   ├── aiAnalysisService.js
│   │   └── pdfGeneratorService.js
│   ├── queue/            # Background jobs
│   │   └── jobParser.queue.js
│   ├── database/         # Database migrations and seeds
│   │   ├── migrate.js
│   │   └── seed.js
│   └── server.js         # Express app entry point
├── uploads/              # File uploads directory
├── logs/                 # Application logs
├── .env.example          # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm run test:watch
```

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment (development/production) | development |
| `PORT` | Server port | 5000 |
| `DB_HOST` | PostgreSQL host | localhost |
| `DB_PORT` | PostgreSQL port | 5432 |
| `DB_NAME` | Database name | jobmatch_db |
| `DB_USER` | Database user | postgres |
| `DB_PASSWORD` | Database password | - |
| `REDIS_HOST` | Redis host | localhost |
| `REDIS_PORT` | Redis port | 6379 |
| `JWT_SECRET` | JWT secret key | - |
| `JWT_REFRESH_SECRET` | JWT refresh secret | - |
| `OPENAI_API_KEY` | OpenAI API key | - |

## 🔒 Security

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting
- Helmet for security headers
- CORS configuration
- Input validation with Joi
- SQL injection protection
- XSS protection

## 🐛 Error Handling

All errors are handled centrally and return consistent JSON responses:

```json
{
  "success": false,
  "message": "Error message",
  "errors": []
}
```

## 📊 Logging

Application logs are stored in the `logs/` directory:
- `combined.log` - All logs
- `error.log` - Error logs only

## 🚀 Deployment

### Docker Deployment

```bash
# Build image
docker build -t jobmatch-backend .

# Run container
docker run -p 5000:5000 --env-file .env jobmatch-backend
```

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong JWT secrets
- [ ] Configure production database
- [ ] Set up SSL/TLS
- [ ] Configure firewall rules
- [ ] Set up monitoring and logging
- [ ] Enable CORS for production domains
- [ ] Set appropriate rate limits

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 📧 Contact

For questions or support, please contact: [your-email@example.com]

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- Puppeteer for web scraping
- Express.js for the web framework
- PostgreSQL for database
- Redis for caching and queues
