
import { Router } from "express";

import {
  createDoctor,
  createPharmacist,
  getAdminDashboard,
  getAllUsers,
  getUserDetails,
  updateUserStatus,
  updateDoctor,
  updatePatient,
  getAllAppointments,
  cancelAdminAppointment,
} from "../controllers/admin.controller.js";

import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

router.use(authenticateUser, authorizeRoles("ADMIN"));

// Dashboard
router.get("/dashboard", getAdminDashboard);

// User management
router.get("/users", getAllUsers);
router.get("/users/:userId", getUserDetails);
router.patch("/users/:userId/status", updateUserStatus);

// Appointment management
router.get("/appointments", getAllAppointments);
router.patch(
  "/appointments/:appointmentId/cancel",
  cancelAdminAppointment
);

// Doctor management
router.post("/doctors", createDoctor);
router.patch("/doctors/:doctorId", updateDoctor);

// Patient management
router.patch("/patients/:patientId", updatePatient);

// Pharmacist management
router.post("/pharmacists", createPharmacist);

export default router;
