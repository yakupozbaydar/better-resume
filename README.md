# BetterResume - JobMatch Resume Builder & Application Tracker

> A comprehensive platform for job search, resume optimization, and application tracking.

A monorepo containing a full-stack job application tracking system with:
- 📱 **Mobile App** (React Native + Expo) - iOS/Android
- 🚀 **Backend API** (Node.js + Express) - REST API with Drizzle ORM
- 📦 **Shared Utilities** (TypeScript) - Common types and schemas

## 🎯 Features

### Mobile App (`@better-resume/mobile`)
- 🔍 **Job Search & Tracking** - Add and track job listings
- 📄 **CV Management** - Create, edit, and manage multiple CV versions
- 🤖 **AI-Powered Analysis** - Get job-to-CV match scores
- 📊 **Application Tracking** - Track application status and progress
- 👤 **User Profiles** - Manage personal information and preferences

### Backend API (`@better-resume/backend`)
- 🔐 JWT Authentication with refresh tokens
- 📋 Job listing management with web scraping
- 📝 CV storage and versioning
- 🔄 Application tracking system
- 🤖 AI-powered analysis (OpenAI integration)
- 📨 Queue-based job processing (Bull)
- 🗄️ PostgreSQL with Drizzle ORM

## 📋 Prerequisites

- **Node.js** v18.0.0 or higher
- **Yarn** v4.3.1 (package manager)
- **PostgreSQL** v12+ (for database)
- **Redis** (for caching and queues)
- **Expo CLI** (for mobile development)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
yarn install
```

### 2. Setup Environment Variables

**Backend** (`packages/backend/.env`):
```bash
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jobmatch_db
DB_USER=postgres
DB_PASSWORD=postgres
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your-secret-key
OPENAI_API_KEY=sk-...
```

**Mobile** (`packages/mobile/.env` or `app.json`):
```bash
API_URL=http://localhost:5000
```

### 3. Setup Database

```bash
# Run migrations
cd packages/backend
yarn migrate

# Seed sample data
yarn seed
```

### 4. Start Development

**Option A: Start All Packages**
```bash
yarn start
```

**Option B: Start Individual Packages**

```bash
# Start backend (port 5000)
yarn backend

# Start mobile app
yarn mobile

# Start shared package in watch mode
yarn shared
```

## 📁 Project Structure

```
better-resume/
├── packages/
│   ├── backend/              # Express.js Backend API
│   │   ├── src/
│   │   │   ├── controllers/  # Route handlers
│   │   │   ├── db/          # Database setup (Drizzle ORM)
│   │   │   ├── middleware/  # Express middleware
│   │   │   ├── services/    # Business logic
│   │   │   └── server.js    # Express app
│   │   ├── .env             # Environment config
│   │   └── package.json
│   │
│   ├── mobile/              # React Native Mobile App (Expo)
│   │   ├── src/
│   │   │   ├── app/         # Expo Router pages
│   │   │   ├── screens/     # Screen components
│   │   │   ├── components/  # Reusable components
│   │   │   ├── hooks/       # Custom hooks
│   │   │   ├── services/    # API clients
│   │   │   └── store/       # State management
│   │   ├── app.json         # Expo config
│   │   └── package.json
│   │
│   └── shared/              # Shared Types & Schemas
│       ├── src/
│       │   ├── types.ts     # TypeScript types
│       │   ├── schemas.ts   # Zod schemas
│       │   └── validators.ts
│       └── package.json
│
├── package.json             # Root workspace config
├── turbo.json              # Turborepo config
└── README.md               # This file
```

## 📝 Available Commands

### Root Commands
```bash
yarn dev              # Start all packages in development mode
yarn build            # Build all packages
yarn lint             # Lint all packages
yarn format           # Format code with Prettier
yarn type-check       # Run TypeScript type checking
yarn test             # Run tests across all packages
yarn clean            # Clean all node_modules and build artifacts

# Individual package commands
yarn backend          # Start backend (cd + dev)
yarn mobile           # Start mobile app (cd + dev)
yarn shared           # Start shared package in watch mode
```

### Backend Commands
```bash
cd packages/backend
yarn dev              # Start with nodemon
yarn start            # Start production server
yarn migrate          # Run database migrations
yarn migrate:generate # Generate migration files
yarn seed             # Seed sample data
yarn test             # Run tests
yarn lint             # Run linting
```

### Mobile Commands
```bash
cd packages/mobile
yarn dev              # Start Expo dev server
yarn start            # Alternative start command
yarn ios              # Build and run on iOS simulator
yarn android          # Build and run on Android emulator
yarn web              # Run on web
```

## 🔌 API Endpoints

### Auth
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/auth/profile` - Get user profile
- `PUT /api/v1/auth/profile` - Update profile
- `POST /api/v1/auth/logout` - Logout

### Jobs
- `GET /api/v1/jobs` - List user's jobs
- `POST /api/v1/jobs` - Add new job listing
- `GET /api/v1/jobs/:id` - Get job details
- `PUT /api/v1/jobs/:id` - Update job
- `DELETE /api/v1/jobs/:id` - Delete job
- `POST /api/v1/jobs/:id/analyze` - Analyze job with AI

### CV
- `GET /api/v1/cv` - Get user's CV
- `PUT /api/v1/cv` - Update CV
- `GET /api/v1/cv/templates` - Get CV templates
- `POST /api/v1/cv/versions` - Create CV version
- `GET /api/v1/cv/versions` - List CV versions

### Applications
- `GET /api/v1/applications` - List applications
- `POST /api/v1/applications` - Create application
- `GET /api/v1/applications/:id` - Get application details
- `PUT /api/v1/applications/:id` - Update application
- `DELETE /api/v1/applications/:id` - Delete application

## 🛠️ Tech Stack

### Frontend (Mobile)
- React Native 0.79.6
- Expo 53
- Expo Router (file-based routing)
- TypeScript
- NativeWind (Tailwind CSS)
- React Hook Form + Zod
- React Query
- LegendApp State (state management)

### Backend
- Node.js 18+
- Express.js
- Drizzle ORM (database)
- PostgreSQL
- Redis
- JWT Authentication
- Bull (job queue)
- OpenAI API

### Tools & DevOps
- Turbo (monorepo management)
- Prettier (code formatting)
- ESLint (linting)
- Jest (testing)
- Yarn 4 (package manager)

## 🔐 Authentication

The app uses JWT (JSON Web Token) authentication:
- **Access Token** - Short-lived token for API requests (1 hour)
- **Refresh Token** - Long-lived token to get new access token (7 days)

Tokens are automatically injected in request headers by the HTTP client.

## 📚 Documentation

- [Backend Setup Guide](packages/backend/README.md)
- [Mobile App Guide](packages/mobile/README.md)
- [Database Schema](packages/backend/SCHEMA.md)
- [API Reference](packages/backend/API.md)

## 🤝 Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit your changes (`git commit -m 'Add amazing feature'`)
3. Push to the branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Team

**BetterResume Team** - Building tools to help people advance their careers

---

**Last Updated:** October 30, 2024
**Current Version:** 1.0.0
