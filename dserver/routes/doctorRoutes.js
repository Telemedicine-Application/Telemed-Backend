import express from "express";
import { signup, login, checkAuth, updateProfile } from "../controllers/doctorController.js";
import { protectRoute } from "../middleware/auth.js"; 

const router = express.Router();

// Doctor signup route
router.post("/signup", signup);

// Doctor login route
router.post("/login", login);

// Doctor authentication check route (protected)
router.get("/check-auth", protectRoute, checkAuth);

// Doctor profile update route (protected)
router.put("/update-profile", protectRoute, updateProfile);

export default router;
