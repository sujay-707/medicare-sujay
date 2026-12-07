
import { z } from "zod";

// =====================================================
// COMMON USER VALIDATION
// =====================================================

const baseUserSchema = z.object({
  name: z.string().trim().min(2).max(80),

  email: z.string()
    .trim()
    .email()
    .transform((value) => value.toLowerCase()),

  password: z.string().min(8).max(72),

  phone: z.string().trim().optional(),
});

// =====================================================
// CREATE DOCTOR
// =====================================================

export const createDoctorSchema = baseUserSchema.extend({
  specialization: z.string().trim().min(2).max(100),

  qualifications: z.string().trim().min(2).max(255),

  experienceYears: z.number().int().min(0),

  consultationFee: z.number().min(0),

  bio: z.string().max(1000).optional(),
});

// =====================================================
// CREATE PHARMACIST
// =====================================================

export const createPharmacistSchema = baseUserSchema;

// =====================================================
// UPDATE DOCTOR
// =====================================================

export const updateDoctorSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),

  email: z.string()
    .trim()
    .email()
    .transform((value) => value.toLowerCase())
    .optional(),

  phone: z.string().trim().optional(),

  specialization: z.string().trim().min(2).max(100).optional(),

  qualifications: z.string().trim().min(2).max(255).optional(),

  experienceYears: z.number().int().min(0).optional(),

  consultationFee: z.number().min(0).optional(),

  bio: z.string().max(1000).nullable().optional(),

  isAvailable: z.boolean().optional(),
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field must be provided" }
);

// =====================================================
// UPDATE PATIENT
// =====================================================

export const updatePatientSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),

  email: z.string()
    .trim()
    .email()
    .transform((value) => value.toLowerCase())
    .optional(),

  phone: z.string().trim().optional(),

  dateOfBirth: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),

  gender: z.enum([
    "MALE",
    "FEMALE",
    "OTHER",
    "PREFER_NOT_TO_SAY",
  ]).optional(),

  bloodGroup: z.enum([
    "A_POSITIVE",
    "A_NEGATIVE",
    "B_POSITIVE",
    "B_NEGATIVE",
    "AB_POSITIVE",
    "AB_NEGATIVE",
    "O_POSITIVE",
    "O_NEGATIVE",
    "UNKNOWN",
  ]).optional(),

  address: z.string().trim().max(500).nullable().optional(),

  allergies: z.string().trim().max(1000).nullable().optional(),

  emergencyContact: z.string().trim().max(20).nullable().optional(),
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field must be provided" }
);
