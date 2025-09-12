import cloudinary from "../lib/cloudinary.js";
import { generateToken } from "../lib/utils.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";


//SIGNUP
export const signup = async (req, res) => {
    const { fullname, phone, gender, dob, address, language, password, profilePic } = req.body;
    try {
        if (!fullname || !phone || !gender || !dob || !address || !language || !password) {
            return res.json({ success: false, message: "Missing Details !!!" })
        }
        const user = await User.findOne({ phone })
        if (user) {
            return res.json({ success: false, message: "Account already exists" })
        }
        const salt = await bcrypt.genSalt(10);
        const hashedpassword = await bcrypt.hash(password, salt)
        
        let profilePicUrl = "";
        if (profilePic) {
            const upload = await cloudinary.uploader.upload(profilePic);
            profilePicUrl = upload.secure_url;
        }
        
        const newUser = await User.create({
            fullname, phone, gender, dob, address, language, password: hashedpassword, profilePic: profilePicUrl
        })
        const token = generateToken(newUser._id)
        res.json({ success: true, userData: newUser, token, message: "Account created successfully" })
    } catch (error) {
        console.log(error.message)
        res.json({ success: false, message: error.message })
    }
}

// LOGIN
export const login = async (req, res) => {
    try {
        const { phone, password } = req.body;
        const userData = await User.findOne({ phone });
        if (!userData) {
            return res.json({ success: false, message: "User not found" })
        }
        const isPasswordCorrect = await bcrypt.compare(password, userData.password);
        if (!isPasswordCorrect) {
            return res.json({ success: false, message: "Invalid Credentials" })
        }
        const token = generateToken(userData._id)
        res.json({ success: true, userData, token, message: "Login successful" })
    } catch (error) {
        console.log(error.message)
        res.json({ success: false, message: error.message })
    }
}

// AUTH
export const checkAuth = (req, res) => {
    res.json({ success: true, user: req.user })
}

// PROFILE UPDATE AND PROFILE PIC STORE
export const updateProfile = async (req, res) => {
    try {
        const { profilePic, fullname } = req.body;
        const userId = req.user._id;
        let updatedUser;
        if (!profilePic) {
            updatedUser = await User.findByIdAndUpdate(userId, { fullname }, { new: true });
        } else {
            const upload = await cloudinary.uploader.upload(profilePic);
            updatedUser = await User.findByIdAndUpdate(userId, { profilePic: upload.secure_url, fullname }, { new: true })
        }

        res.json({ success: true, user: updatedUser })
    } catch (error) {
        console.log(error.message)
        res.json({ success: false, message: error.message })
    }
}



// Add these functions to your existing auth controller file

// FORGOT PASSWORD - Send OTP
export const forgotPassword = async (req, res) => {
    try {
        const { phone } = req.body;
        
        if (!phone) {
            return res.json({ success: false, message: "Phone number is required" });
        }

        const user = await User.findOne({ phone });
        if (!user) {
            return res.json({ success: false, message: "User not found with this phone number" });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Store OTP in user document with expiry (10 minutes)
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
        await User.findByIdAndUpdate(user._id, {
            resetOTP: otp,
            resetOTPExpiry: otpExpiry
        });

        // Here you would integrate with SMS service (Twilio, etc.)
        // For now, we'll just log the OTP (remove in production)
        console.log(`OTP for ${phone}: ${otp}`);
        
        // In production, send SMS here
        // await sendSMS(phone, `Your password reset OTP is: ${otp}. Valid for 10 minutes.`);

        res.json({ 
            success: true, 
            message: "OTP sent to your phone number",
            // Remove this in production - only for testing
            otp: otp 
        });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};

// VERIFY OTP
// RECOMMENDED SIMPLE APPROACH - Replace your verifyOTP and resetPassword functions with these:

// VERIFY OTP (Simple approach - no JWT)
export const verifyOTP = async (req, res) => {
    try {
        const { phone, otp } = req.body;
        
        if (!phone || !otp) {
            return res.json({ success: false, message: "Phone number and OTP are required" });
        }

        const user = await User.findOne({ phone });
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        if (!user.resetOTP || !user.resetOTPExpiry) {
            return res.json({ success: false, message: "No OTP found. Please request a new one." });
        }

        if (new Date() > user.resetOTPExpiry) {
            return res.json({ success: false, message: "OTP has expired. Please request a new one." });
        }

        if (user.resetOTP !== otp) {
            return res.json({ success: false, message: "Invalid OTP" });
        }

        // Mark OTP as verified (simple approach)
        await User.findByIdAndUpdate(user._id, {
            otpVerified: true,
            otpVerifiedExpiry: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes to reset password
        });
        
        res.json({ 
            success: true, 
            message: "OTP verified successfully",
            phone: phone // Return phone for next step
        });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};

// RESET PASSWORD (Simple approach - no JWT)
export const resetPassword = async (req, res) => {
    try {
        const { phone, newPassword, confirmPassword } = req.body;
        
        if (!phone || !newPassword || !confirmPassword) {
            return res.json({ success: false, message: "Phone, new password, and confirm password are required" });
        }

        if (newPassword !== confirmPassword) {
            return res.json({ success: false, message: "Passwords do not match" });
        }

        if (newPassword.length < 6) {
            return res.json({ success: false, message: "Password must be at least 6 characters long" });
        }

        const user = await User.findOne({ phone });
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // Check if OTP was verified and not expired
        if (!user.otpVerified) {
            return res.json({ success: false, message: "OTP not verified. Please verify OTP first." });
        }

        if (new Date() > user.otpVerifiedExpiry) {
            return res.json({ success: false, message: "Verification expired. Please start over." });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update password and clear all reset-related fields
        await User.findByIdAndUpdate(user._id, {
            password: hashedPassword,
            resetOTP: undefined,
            resetOTPExpiry: undefined,
            otpVerified: false,
            otpVerifiedExpiry: undefined,
            resetToken: undefined,
            resetTokenExpiry: undefined
        });

        res.json({ 
            success: true, 
            message: "Password updated successfully" 
        });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};
