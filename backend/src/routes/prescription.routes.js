
import { Router } from "express";

import {
  createPrescription,
  getMyPrescriptions,
  getDoctorPrescriptions,
  getPharmacistPrescriptions,
  updatePrescriptionStatus,
} from "../controllers/prescription.controller.js";

import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

// All prescription routes require authentication
router.use(authenticateUser);

// Pharmacist and Admin routes
router.get(
  "/pharmacist",
  authorizeRoles("PHARMACIST", "ADMIN"),
  getPharmacistPrescriptions
);

router.patch(
  "/:prescriptionId/status",
  authorizeRoles("PHARMACIST", "ADMIN"),
  updatePrescriptionStatus
);

// Doctor-only routes
router.get(
  "/doctor",
  authorizeRoles("DOCTOR"),
  getDoctorPrescriptions
);

router.post(
  "/",
  authorizeRoles("DOCTOR"),
  createPrescription
);

// Patient-only route
router.get(
  "/my",
  authorizeRoles("PATIENT"),
  getMyPrescriptions
);

export default router;
