
import { Router } from "express";

import {
  setDoctorAvailability,
  searchDoctors,
  getDoctorDashboard,
  getDoctorPatients,
  getDoctorPatientDetails,
} from "../controllers/doctor.controller.js";

import {
  getAvailableSlots,
  getDoctorDailyAppointments,
  getDoctorAppointments,
  updateAppointmentStatus,
} from "../controllers/appointment.controller.js";

import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

// ============================================
// PUBLIC ROUTES
// ============================================

// Search and filter doctors
router.get("/", searchDoctors);

// Get available appointment slots
router.get("/:doctorId/slots", getAvailableSlots);

// ============================================
// DOCTOR-ONLY ROUTES
// ============================================

// Authenticate and authorize doctors
router.use(authenticateUser, authorizeRoles("DOCTOR"));

// Doctor dashboard
router.get("/dashboard", getDoctorDashboard);

// Get patients associated with the logged-in doctor
router.get("/patients", getDoctorPatients);

// Get details and clinical history of a specific patient
router.get("/patients/:patientId", getDoctorPatientDetails);

// Set or update weekly availability
router.post("/availability", setDoctorAvailability);

// View all appointments belonging to the logged-in doctor
router.get("/appointments", getDoctorAppointments);

// View logged-in doctor's daily appointment queue
router.get("/appointments/today", getDoctorDailyAppointments);

// Mark appointment as COMPLETED or NO_SHOW
router.patch(
  "/appointments/:appointmentId/status",
  updateAppointmentStatus
);

export default router;
