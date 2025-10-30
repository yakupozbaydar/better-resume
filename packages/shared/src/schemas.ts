import { z } from "zod";

// Logo generation request schema
export const GenerationRequestSchema = z.object({
  prompt: z.string().min(1, "Prompt is required"),
  style: z.string().default("none"),
});

// Logo generation result schema
export const GenerationResultSchema = z.object({
  generationId: z.string().uuid(),
  status: z.enum(["processing", "done", "error"]),
  result: z
    .object({
      imageUrl: z.string().url(),
      completedAt: z.string().optional(),
    })
    .optional(),
  input: GenerationRequestSchema,
  createdAt: z.string().or(z.date()).optional(),
});

// Logo generation response schema (from server to client)
export const LogoGenerationResponseSchema = z.object({
  generationId: z.string().uuid(),
  status: z.enum(["success", "error"]),
});

// Generation status schema (for checking status)
export const GenerationStatusSchema = z.object({
  status: z.enum(["processing", "done", "error"]),
  result: z
    .object({
      imageUrl: z.string().url(),
      completedAt: z.string(),
      input: GenerationRequestSchema,
    })
    .optional(),
  input: GenerationRequestSchema,
});

// Error response schema
export const ErrorResponseSchema = z.object({
  status: z.literal("error"),
  message: z.string(),
});

// Inferred types from schemas
export type GenerationRequest = z.infer<typeof GenerationRequestSchema>;
export type GenerationResult = z.infer<typeof GenerationResultSchema>;
export type LogoGenerationResponse = z.infer<typeof LogoGenerationResponseSchema>;
export type GenerationStatus = z.infer<typeof GenerationStatusSchema>;
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>; 