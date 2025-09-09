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