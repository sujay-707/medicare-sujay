
import { z } from "zod";

export const createOrderSchema = z.object({
  prescriptionId: z
    .string()
    .uuid("Invalid prescription ID")
    .optional(),

  notes: z
    .string()
    .trim()
    .max(1000, "Notes cannot exceed 1000 characters")
    .optional()
    .or(z.literal("")),

  items: z
    .array(
      z.object({
        medicineId: z.string().uuid("Invalid medicine ID"),

        quantity: z
          .number()
          .int("Quantity must be a whole number")
          .positive("Quantity must be greater than zero")
          .max(1000, "Quantity cannot exceed 1000"),
      })
    )
    .min(1, "An order must contain at least one medicine")
    .max(30, "An order cannot contain more than 30 medicines")
    .refine(
      (items) =>
        new Set(items.map((item) => item.medicineId)).size ===
        items.length,
      "Duplicate medicines are not allowed in the same order"
    ),
});
