import { ZodError, ZodSchema } from "zod";
import {
  ErrorResponseSchema,
  GenerationRequestSchema,
  GenerationResultSchema,
  GenerationStatusSchema,
  LogoGenerationResponseSchema,
} from "./schemas";

/**
 * Validates data against a Zod schema and returns the validated data
 * @param schema The Zod schema to validate against
 * @param data The data to validate
 * @returns The validated data or throws an error
 */
export function validate<T>(schema: ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof ZodError) {
      const formattedError = error.errors.map((err) => ({
        path: err.path.join("."),
        message: err.message,
      }));
      throw new Error(`Validation error: ${JSON.stringify(formattedError)}`);
    }
    throw error;
  }
}

// Export specific validation functions for each schema
export const validateGenerationRequest = (data: unknown) => validate(GenerationRequestSchema, data);
export const validateGenerationResult = (data: unknown) => validate(GenerationResultSchema, data);
export const validateLogoGenerationResponse = (data: unknown) => validate(LogoGenerationResponseSchema, data);
export const validateGenerationStatus = (data: unknown) => validate(GenerationStatusSchema, data);
export const validateErrorResponse = (data: unknown) => validate(ErrorResponseSchema, data); 