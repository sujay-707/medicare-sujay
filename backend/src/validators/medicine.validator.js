
import { z } from "zod";

// ============================================
// CREATE MEDICINE VALIDATOR
// ============================================

export const createMedicineSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Medicine name must contain at least 2 characters")
    .max(150),

  category: z
    .string()
    .trim()
    .min(2, "Category is required")
    .max(100),

  genericName: z
    .string()
    .trim()
    .max(150)
    .optional()
    .or(z.literal("")),

  brandName: z
    .string()
    .trim()
    .max(150)
    .optional()
    .or(z.literal("")),

  sku: z
    .string()
    .trim()
    .min(2, "SKU is required")
    .max(50),

  dosageForm: z.enum([
    "TABLET",
    "CAPSULE",
    "SYRUP",
    "INJECTION",
    "CREAM",
    "OINTMENT",
    "DROPS",
    "INHALER",
    "OTHER",
  ]),

  strength: z
    .string()
    .trim()
    .min(1, "Strength is required")
    .max(100),

  description: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .or(z.literal("")),

  price: z
    .number()
    .nonnegative("Price cannot be negative"),

  stock: z
    .number()
    .int()
    .nonnegative("Stock cannot be negative"),

  reorderLevel: z
    .number()
    .int()
    .nonnegative()
    .default(10),

  expiryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((value) => {
      const parsed = new Date(`${value}T00:00:00.000Z`);

      return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === value
      );
    }, "Enter a valid expiry date"),
});
