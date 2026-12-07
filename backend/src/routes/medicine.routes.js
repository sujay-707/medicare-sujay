
import { Router } from "express";

import {
  createMedicine,
  getMedicines,
} from "../controllers/medicine.controller.js";

import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

// Public: Search and list active medicines
router.get("/", getMedicines);

// All management routes require authentication
router.use(authenticateUser);

// Pharmacist and Admin: Add medicines
router.post(
  "/",
  authorizeRoles("PHARMACIST", "ADMIN"),
  createMedicine
);

export default router;
