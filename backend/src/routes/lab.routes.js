
import { Router } from "express";

import {
  createLabTest,
  getLabTests,
} from "../controllers/lab.controller.js";

import {
  bookLabTest,
  getMyLabBookings,
  createDoctorLabRequest,
  getDoctorLabRequests,
  getPharmacistLabBookings,
} from "../controllers/lab-booking.controller.js";

import {
  updateLabBookingStatus,
  createLabReport,
} from "../controllers/lab-workflow.controller.js";

import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

// LAB TEST CATALOGUE

router.get("/tests", getLabTests);

router.post(
  "/tests",
  authenticateUser,
  authorizeRoles("ADMIN"),
  createLabTest
);

// All booking routes require authentication
router.use("/bookings", authenticateUser);

// Patient routes
router.post(
  "/bookings",
  authorizeRoles("PATIENT"),
  bookLabTest
);

router.get(
  "/bookings/my",
  authorizeRoles("PATIENT"),
  getMyLabBookings
);

// Pharmacist/Admin: View all lab bookings
router.get(
  "/bookings/management",
  authorizeRoles("PHARMACIST", "ADMIN"),
  getPharmacistLabBookings
);

// Doctor routes
router.post(
  "/doctor/requests",
  authenticateUser,
  authorizeRoles("DOCTOR"),
  createDoctorLabRequest
);

router.get(
  "/doctor/requests",
  authenticateUser,
  authorizeRoles("DOCTOR"),
  getDoctorLabRequests
);

// Pharmacist/Admin: Update sample collection status
router.patch(
  "/bookings/:bookingId/status",
  authorizeRoles("PHARMACIST", "ADMIN"),
  updateLabBookingStatus
);

// Pharmacist/Admin: Create lab report
router.post(
  "/bookings/:bookingId/report",
  authorizeRoles("PHARMACIST", "ADMIN"),
  createLabReport
);

export default router;
