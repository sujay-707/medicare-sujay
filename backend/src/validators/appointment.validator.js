
import { z } from "zod";

const validDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);

    return (
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === value
    );
  }, "Enter a valid calendar date");

export const availableSlotsSchema = z.object({
  date: validDateSchema,
});

export const bookAppointmentSchema = z.object({
  doctorId: z.string().uuid("Invalid doctor ID"),

  appointmentDate: validDateSchema,

  slotTime: z
    .string()
    .regex(
      /^([01]\d|2[0-3]):[0-5]\d$/,
      "Time must be in HH:mm format"
    ),

  reason: z
    .string()
    .trim()
    .min(5, "Please provide a reason")
    .max(1000, "Reason cannot exceed 1000 characters"),
});
