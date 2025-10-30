# @hexa-ai/shared

Shared package for Hexa AI that contains type definitions and validators using Zod.

## Features

- Type-safe schema definitions using Zod
- Shared types between frontend and backend
- Validation utilities for API requests and responses

## Usage

### Import types and schemas

```typescript
import { 
  GenerationRequest, 
  GenerationResult,
  GenerationRequestSchema,
  validateGenerationRequest
} from '@hexa-ai/shared';
```

### Validate data with Zod schemas

```typescript
// Validate a request
const requestData = {
  prompt: "Create a logo for a coffee shop",
  style: "minimalist"
};

try {
  // Returns validated data with correct types
  const validatedRequest = validateGenerationRequest(requestData);
  
  // Use the validated data
  console.log(validatedRequest.prompt);
} catch (error) {
  // Handle validation errors
  console.error("Invalid request:", error);
}
```

## Development

```bash
# Install dependencies
npm install

# Build the package
npm run build

# Watch for changes during development
npm run dev
``` 