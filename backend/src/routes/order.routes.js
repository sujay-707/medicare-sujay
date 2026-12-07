
import { Router } from "express";

import {
  createOrder,
  getOrders,
  deliverOrder,
  getMyOrders,
} from "../controllers/order.controller.js";

import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

// All order routes require authentication
router.use(authenticateUser);

// =====================================================
// PATIENT ROUTES
// =====================================================

// Patient: Create a pharmacy order
router.post(
  "/",
  authorizeRoles("PATIENT"),
  createOrder
);

// Patient: View own order history
router.get(
  "/my",
  authorizeRoles("PATIENT"),
  getMyOrders
);

// =====================================================
// PHARMACIST AND ADMIN ROUTES
// =====================================================

// Pharmacist/Admin: View all pharmacy orders
router.get(
  "/",
  authorizeRoles("PHARMACIST", "ADMIN"),
  getOrders
);

// Pharmacist/Admin: Mark an order as delivered
router.patch(
  "/:orderId/deliver",
  authorizeRoles("PHARMACIST", "ADMIN"),
  deliverOrder
);

export default router;
