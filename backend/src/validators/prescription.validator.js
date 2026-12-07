
import { z } from "zod";

// ============================================
// CREATE PRESCRIPTION VALIDATOR
// ============================================

export const createPrescriptionSchema = z.object({
  appointmentId: z
    .string()
    .uuid("Invalid appointment ID"),

  notes: z
    .string()
    .trim()
    .max(2000, "Notes cannot exceed 2000 characters")
    .optional()
    .or(z.literal("")),

  items: z
    .array(
      z.object({
        medicineId: z
          .string()
          .uuid("Invalid medicine ID"),

        dosage: z
          .string()
          .trim()
          .min(1, "Dosage is required")
          .max(100, "Dosage cannot exceed 100 characters"),

        frequency: z
          .string()
          .trim()
          .min(1, "Frequency is required")
          .max(100, "Frequency cannot exceed 100 characters"),

        duration: z
          .string()
          .trim()
          .min(1, "Duration is required")
          .max(100, "Duration cannot exceed 100 characters"),

        quantity: z
          .number()
          .int("Quantity must be a whole number")
          .positive("Quantity must be greater than zero"),

        instructions: z
          .string()
          .trim()
          .max(500, "Instructions cannot exceed 500 characters")
          .optional()
          .or(z.literal("")),
      })
    )
    .min(1, "A prescription must contain at least one medicine")
    .max(50, "A prescription cannot contain more than 50 medicines"),
});
