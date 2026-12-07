
import { z } from "zod";

export const doctorSearchSchema = z.object({
  search: z.string().trim().optional(),

  specialization: z.string().trim().optional(),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(10),

  sortBy: z
    .enum(["name", "consultationFee", "rating", "experienceYears"])
    .default("name"),

  sortOrder: z.enum(["asc", "desc"]).default("asc"),
});
