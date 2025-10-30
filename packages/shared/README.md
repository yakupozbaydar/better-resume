# @better-resume/shared

Shared package for BetterResume that contains type definitions, schemas, and validators using Zod and TypeScript.

This package is used by both the mobile app and backend API to ensure type safety and consistent validation across the entire application.

## 🎯 Features

- ✅ Type-safe schema definitions using Zod
- ✅ Shared types between frontend (mobile) and backend
- ✅ Validation utilities for API requests and responses
- ✅ Reusable validators and transformers
- ✅ TypeScript support with proper type inference

## 📦 What's Included

- **Types** - TypeScript type definitions for:
  - User and Authentication
  - Job listings
  - CV and versions
  - Applications
  - Responses and Errors

- **Schemas** - Zod schemas for validation:
  - Request validation
  - Response validation
  - Form validation

- **Validators** - Helper functions to validate data

## 🚀 Usage

### Import types and schemas

```typescript
import {
  User,
  JobListing,
  CVData,
  Application,
  // Schemas
  UserSchema,
  JobListingSchema,
  // Validators
  validateJobListing,
  validateCVData
} from '@better-resume/shared';
```

### Use TypeScript types

```typescript
const user: User = {
  id: '123',
  email: 'user@example.com',
  fullName: 'John Doe',
  role: 'user',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};
```

### Validate data with Zod schemas

```typescript
// Validate job listing data
const jobData = {
  title: "Senior React Developer",
  company: "TechCorp",
  location: "Istanbul, Turkey",
  jobType: "full-time",
  workModel: "hybrid",
  sourceUrl: "https://example.com/job/123"
};

try {
  // Returns validated data with correct types
  const validatedJob = JobListingSchema.parse(jobData);

  // Use the validated data with TypeScript
  console.log(validatedJob.title); // type: string
  console.log(validatedJob.jobType); // type: "full-time" | "part-time" | ...
} catch (error) {
  // Handle validation errors
  console.error("Invalid job data:", error);
}
```

## 📂 File Structure

```
shared/
├── src/
│   ├── index.ts          # Main export file
│   ├── types.ts          # TypeScript type definitions
│   ├── schemas.ts        # Zod schema definitions
│   └── validators.ts     # Validation helper functions
├── dist/                 # Compiled output
├── tsconfig.json         # TypeScript configuration
└── package.json
```

## 🔧 Development

```bash
# Install dependencies (from root)
yarn install

# Build the package
yarn workspace @better-resume/shared build

# Watch for changes during development
yarn workspace @better-resume/shared dev

# Type check only
yarn workspace @better-resume/shared type-check

# Clean build artifacts
yarn workspace @better-resume/shared clean
```

## 📚 Best Practices

1. **Always use schemas for validation**
   ```typescript
   // ❌ Don't
   const user = req.body as User;

   // ✅ Do
   const user = UserSchema.parse(req.body);
   ```

2. **Use type inference from schemas**
   ```typescript
   // ✅ Infer types from schemas
   type JobListing = z.infer<typeof JobListingSchema>;
   ```

3. **Export both types and schemas**
   ```typescript
   export type { User } from './types';
   export { UserSchema } from './schemas';
   ```

## 🔗 Dependencies

- **zod** ^3.22.4 - Schema validation library

## 📝 License

MIT 