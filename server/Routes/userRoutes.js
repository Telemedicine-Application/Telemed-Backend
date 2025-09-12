import express from "express";
import { 
    checkAuth, 
    login, 
    signup, 
    updateProfile,
    forgotPassword,
    verifyOTP,
    resetPassword
} from "../Controllers/userController.js";
import protectRoute from "../Middleware/auth.js";

const userRouter = express.Router();

// Auth routes (no duplicates)
userRouter.post("/signup", signup);
userRouter.post("/login", login);
userRouter.get("/check", protectRoute, checkAuth);
userRouter.put("/update-profile", protectRoute, updateProfile);

// Password reset routes (no middleware for reset-password)
userRouter.post("/forgot-password", forgotPassword);
userRouter.post("/verify-otp", verifyOTP);
userRouter.post("/reset-password", resetPassword);

export default userRouter;