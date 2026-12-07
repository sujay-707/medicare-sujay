import { Router } from "express";

import {
  registerPatient,
  loginUser,
  getCurrentUser,
} from "../controllers/auth.controller.js";

import { authenticateUser } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", registerPatient);
router.post("/login", loginUser);

router.get("/me", authenticateUser, getCurrentUser);

export default router;
