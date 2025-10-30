# 📦 BetterResume Monorepo Structure

## Overview

BetterResume is a Yarn Workspaces-based monorepo managed with Turbo. It contains three main packages:
- **@better-resume/mobile** - React Native mobile application
- **@better-resume/backend** - Node.js Express backend API
- **@better-resume/shared** - Shared types and utilities

## 🏗️ Directory Structure

```
better-resume/
├── packages/
│   ├── backend/                    # Express.js Backend API
│   │   ├── src/
│   │   │   ├── app.js              # Express app configuration
│   │   │   ├── server.js           # Server entry point
│   │   │   ├── controllers/        # Route handlers
│   │   │   ├── db/                 # Database (Drizzle ORM)
│   │   │   │   ├── client.js       # Drizzle client setup
│   │   │   │   ├── schema.js       # Database schema
│   │   │   │   └── helpers.js      # Query helpers
│   │   │   ├── middleware/         # Express middleware
│   │   │   ├── services/           # Business logic
│   │   │   ├── queue/              # Job queue (Bull)
│   │   │   ├── config/             # Configuration files
│   │   │   ├── database/           # Migrations and seeds
│   │   │   └── routes/             # API routes
│   │   ├── .env                    # Environment variables
│   │   ├── .env.example            # Example env file
│   │   ├── drizzle.config.js       # Drizzle configuration
│   │   ├── package.json            # Backend dependencies
│   │   ├── tsconfig.json           # TypeScript config (if added)
│   │   └── README.md               # Backend documentation
│   │
│   ├── mobile/                     # React Native Mobile App (Expo)
│   │   ├── src/
│   │   │   ├── app/                # Expo Router pages (file-based routing)
│   │   │   │   ├── (tabs)/         # Tab-based layout
│   │   │   │   │   ├── _layout.tsx # Tab navigation layout
│   │   │   │   │   ├── index.tsx   # Home/Dashboard
│   │   │   │   │   ├── jobs.tsx    # Jobs tab
│   │   │   │   │   ├── cv.tsx      # CV tab
│   │   │   │   │   ├── applications.tsx # Applications tab
│   │   │   │   │   └── profile.tsx # Profile tab
│   │   │   │   └── auth/           # Auth stack
│   │   │   ├── screens/            # Screen components
│   │   │   │   ├── jobs/           # Job-related screens
│   │   │   │   ├── cv/             # CV-related screens
│   │   │   │   ├── applications/   # Application screens
│   │   │   │   └── auth/           # Auth screens
│   │   │   ├── components/         # Reusable components
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Icon.tsx
│   │   │   │   ├── CustomTabBar.tsx
│   │   │   │   └── ...
│   │   │   ├── hooks/              # Custom React hooks
│   │   │   │   ├── useAuth.ts      # Authentication hook
│   │   │   │   └── ...
│   │   │   ├── services/           # API clients
│   │   │   │   ├── http-client.ts  # Axios instance
│   │   │   │   ├── auth.service.ts # Auth API
│   │   │   │   ├── types.ts        # API types
│   │   │   │   └── ...
│   │   │   ├── store/              # State management
│   │   │   │   └── auth.state.ts   # Auth store (LegendApp)
│   │   │   ├── style/              # Design system
│   │   │   │   ├── colors.ts       # Color palette
│   │   │   │   ├── typography.ts   # Font styles
│   │   │   │   └── constants.ts    # Design constants
│   │   │   └── utils/              # Utility functions
│   │   ├── app.json                # Expo configuration
│   │   ├── app.tsx                 # App entry point
│   │   ├── package.json            # Mobile dependencies
│   │   ├── tsconfig.json           # TypeScript config
│   │   ├── tailwind.config.js       # Tailwind configuration
│   │   ├── metro.config.js         # Metro bundler config
│   │   ├── babel.config.js         # Babel configuration
│   │   └── README.md               # Mobile documentation
│   │
│   └── shared/                     # Shared Types & Schemas
│       ├── src/
│       │   ├── index.ts            # Main exports
│       │   ├── types.ts            # TypeScript types
│       │   ├── schemas.ts          # Zod schemas
│       │   └── validators.ts       # Validation helpers
│       ├── dist/                   # Compiled output
│       ├── package.json            # Shared dependencies
│       ├── tsconfig.json           # TypeScript config
│       └── README.md               # Shared documentation
│
├── .gitignore                      # Git ignore rules
├── .prettierignore                 # Prettier ignore rules
├── .prettierrc                     # Prettier configuration
├── .eslintrc.json                  # ESLint configuration
├── package.json                    # Root workspace config
├── turbo.json                      # Turborepo configuration
├── yarn.lock                       # Yarn lock file
├── README.md                       # Main documentation
├── MONOREPO_STRUCTURE.md           # This file
└── DEVELOPMENT.md                  # Development guide
```

## 📋 Package.json Overview

### Root (`package.json`)
```json
{
  "name": "better-resume",
  "workspaces": ["packages/*"],
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "backend": "cd packages/backend && npm run dev",
    "mobile": "cd packages/mobile && npm run dev",
    ...
  }
}
```

### Backend (`packages/backend/package.json`)
```json
{
  "name": "@better-resume/backend",
  "scripts": {
    "dev": "nodemon src/server.js",
    "migrate": "drizzle-kit push:pg",
    "seed": "node src/database/seed.js",
    ...
  }
}
```

### Mobile (`packages/mobile/package.json`)
```json
{
  "name": "@better-resume/mobile",
  "scripts": {
    "dev": "expo start",
    "ios": "expo run:ios",
    "android": "expo run:android",
    ...
  }
}
```

### Shared (`packages/shared/package.json`)
```json
{
  "name": "@better-resume/shared",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch",
    ...
  }
}
```

## 🔗 Package Dependencies

```
┌─────────────────┐
│   @better-resume/shared
│   (Types & Schemas)
└────────┬────────┘
         │
    ┌────┴────┐
    │          │
    ▼          ▼
┌──────────┐  ┌──────────┐
│ backend  │  │ mobile   │
│ Package  │  │ Package  │
└──────────┘  └──────────┘
```

- **Shared** → No dependencies (pure types)
- **Backend** → May use @better-resume/shared for types
- **Mobile** → May use @better-resume/shared for types

## 🚀 Common Commands

### Development
```bash
# Start all packages
yarn dev

# Start specific package
yarn backend
yarn mobile
yarn shared

# Watch only shared package
yarn workspace @better-resume/shared dev
```

### Building
```bash
# Build all packages
yarn build

# Build shared package
yarn workspace @better-resume/shared build
```

### Code Quality
```bash
# Lint all packages
yarn lint

# Format all files
yarn format

# Type check all packages
yarn type-check
```

### Database (Backend only)
```bash
cd packages/backend
yarn migrate          # Run migrations
yarn migrate:generate # Generate migration files
yarn seed            # Seed data
```

### Mobile Building
```bash
cd packages/mobile
yarn ios             # Build for iOS
yarn android         # Build for Android
yarn web             # Build for web
```

## 🔐 Environment Variables

### Backend (`packages/backend/.env`)
```
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jobmatch_db
DB_USER=postgres
DB_PASSWORD=postgres
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your-secret
OPENAI_API_KEY=sk-...
```

### Mobile (`packages/mobile/.env` or `app.json`)
```
API_URL=http://localhost:5000
```

## 📦 Workspace Commands

Use `yarn workspace <package-name> <command>` to run commands in specific packages:

```bash
# Run backend command
yarn workspace @better-resume/backend dev

# Run mobile command
yarn workspace @better-resume/mobile dev

# Run shared command
yarn workspace @better-resume/shared build
```

## 🔄 Turbo Configuration

The `turbo.json` file defines task pipelines:

```json
{
  "tasks": {
    "dev": {
      "cache": false,
      "persistent": true
    },
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "lint": {}
  }
}
```

## 📚 File Naming Conventions

### Backend
- Controllers: `*Controller.js`
- Services: `*Service.js`
- Middleware: `*Middleware.js`
- Routes: `*Routes.js`
- Database: `schema.js`, `client.js`, `helpers.js`

### Mobile
- Screens: `PascalCase` (e.g., `Login.tsx`)
- Components: `PascalCase` (e.g., `Button.tsx`)
- Hooks: `useX` (e.g., `useAuth.ts`)
- Services: `*Service.ts` (e.g., `authService.ts`)
- Stores: `*State.ts` (e.g., `authState.ts`)
- Utils: `camelCase` (e.g., `haptics.ts`)

## 🛠️ Adding New Packages

To add a new package (e.g., `web`):

1. Create directory: `packages/web/`
2. Create `package.json` with name: `@better-resume/web`
3. Yarn workspaces will auto-detect it
4. Use: `yarn workspace @better-resume/web <command>`

## 📋 Cleanup Checklist

✅ **Package Names Updated**
- Root: `hexa-ai-monorepo` → `better-resume`
- Shared: `@hexa-ai/shared` → `@better-resume/shared`
- Backend: `jobmatch-backend` → `@better-resume/backend`
- Mobile: `@hexa-ai/mobile` → `@better-resume/mobile`

✅ **READMEs Updated**
- Root README: Complete rewrite with BetterResume info
- Shared README: Updated with new package name
- All removed Hexa/Hexa AI references

✅ **Package.json Scripts Enhanced**
- Added type-check, clean, format scripts
- Added individual package startup commands
- Added keywords and better descriptions
- Added author and team info

✅ **Documentation Created**
- MONOREPO_STRUCTURE.md (this file)
- AUTH_INTEGRATION_COMPLETED.md
- SCREENS_DESIGN_COMPLETED.md
- REFACTORING_COMPLETED.md
- DRIZZLE_SETUP_SUMMARY.md

## 🚀 Next Steps

1. **Database Setup**: Initialize PostgreSQL and run migrations
2. **Backend Testing**: Test all API endpoints
3. **Mobile Testing**: Test on iOS/Android simulators
4. **API Integration**: Connect mobile app to backend
5. **Deployment**: Set up CI/CD pipelines

## 📞 Support

For issues or questions:
1. Check relevant README in each package
2. Check DEVELOPMENT.md for troubleshooting
3. Review API documentation in backend

---

**Last Updated:** October 30, 2024
**Status:** ✅ Monorepo structure finalized