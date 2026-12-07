
import { Router } from "express";

import {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
} from "../controllers/appointment.controller.js";

import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

// All appointment routes require authentication
router.use(authenticateUser);

// Patient-only: Book appointment
router.post(
  "/",
  authorizeRoles("PATIENT"),
  bookAppointment
);

// Patient-only: View appointment history
router.get(
  "/my",
  authorizeRoles("PATIENT"),
  getMyAppointments
);

// Patient-only: Cancel appointment
router.patch(
  "/:appointmentId/cancel",
  authorizeRoles("PATIENT"),
  cancelAppointment
);

export default router;
