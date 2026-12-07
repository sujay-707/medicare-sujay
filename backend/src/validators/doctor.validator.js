
import { z } from "zod";

const timeSchema = z
  .string()
  .regex(
    /^([01]\d|2[0-3]):[0-5]\d$/,
    "Time must be in HH:mm format"
  );

export const availabilitySchema = z.object({
  dayOfWeek: z.enum([
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY",
  ]),

  startTime: timeSchema,

  endTime: timeSchema,

  slotDuration: z
    .number()
    .int()
    .min(5, "Slot duration must be at least 5 minutes")
    .max(120, "Slot duration cannot exceed 120 minutes"),

  isAvailable: z.boolean().default(true),
}).refine(
  (data) => data.startTime < data.endTime,
  {
    message: "End time must be after start time",
    path: ["endTime"],
  }
);
