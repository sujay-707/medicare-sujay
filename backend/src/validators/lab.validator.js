
import { z } from "zod";

// Create a lab test
export const createLabTestSchema = z.object({
  name: z.string().trim().min(2).max(150),

  code: z
    .string()
    .trim()
    .min(2)
    .max(30)
    .toUpperCase(),

  description: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .or(z.literal("")),

  price: z.number().nonnegative(),

  preparationInstructions: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .or(z.literal("")),

  turnaroundHours: z
    .number()
    .int()
    .positive()
    .max(720)
    .default(24),
});

// Book a lab test (Patient)
export const bookLabTestSchema = z.object({
  labTestId: z.string().uuid("Invalid lab test ID"),

  bookingDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00.000Z`);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    }, "Invalid booking date"),

  notes: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .or(z.literal("")),
});

// Create a lab request (Doctor)
export const createDoctorLabRequestSchema = z.object({
  patientId: z.string().uuid("Invalid patient ID"),

  labTestId: z.string().uuid("Invalid lab test ID"),

  bookingDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00.000Z`);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    }, "Invalid booking date"),

  notes: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .or(z.literal("")),
});

// Update lab booking status
export const updateLabStatusSchema = z.object({
  status: z.enum([
    "SAMPLE_COLLECTED",
    "REPORT_READY",
  ]),
});

// Create lab report
export const createLabReportSchema = z.object({
  resultSummary: z.string().trim().min(1).max(5000),

  reportFileUrl: z.string().url().optional().or(z.literal("")),

  remarks: z.string().trim().max(2000).optional().or(z.literal("")),
});
