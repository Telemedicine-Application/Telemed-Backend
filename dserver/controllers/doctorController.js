import cloudinary from "../lib/cloudinary.js";
import { generateToken } from "../lib/utils.js";
import Doctor from "../models/doctor.js"; // Doctor model
import bcrypt from "bcryptjs";

// DOCTOR SIGNUP
export const signup = async (req, res) => {
    const { fullname, phone, email, degree, specialization, password, profilePic } = req.body;

    try {
        if (!fullname || !phone || !email || !degree || !specialization || !password) {
            return res.json({ success: false, message: "Missing Details!" });
        }

        // Check if doctor already exists with phone or email
        const existingDoctor = await Doctor.findOne({
            $or: [{ phone }, { email }]
        });
        if (existingDoctor) {
            return res.json({ success: false, message: "Account already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        let profilePicUrl = "";
        if (profilePic) {
            const upload = await cloudinary.uploader.upload(profilePic);
            profilePicUrl = upload.secure_url;
        }

        const newDoctor = await Doctor.create({
            fullname,
            phone,
            email,
            degree,
            specialization,
            password: hashedPassword,
            profilePic: profilePicUrl,
        });

        const token = generateToken(newDoctor._id);

        res.json({
            success: true,
            doctorData: newDoctor,
            token,
            message: "Doctor account created successfully"
        });
    } catch (error) {
        console.error(error.message);
        res.json({ success: false, message: error.message });
    }
};

// DOCTOR LOGIN
export const login = async (req, res) => {
    try {
        const { phone, password } = req.body;
        const doctorData = await Doctor.findOne({ phone });

        if (!doctorData) {
            return res.json({ success: false, message: "Doctor not found" });
        }

        const isPasswordCorrect = await bcrypt.compare(password, doctorData.password);
        if (!isPasswordCorrect) {
            return res.json({ success: false, message: "Invalid Credentials" });
        }

        const token = generateToken(doctorData._id);

        res.json({
            success: true,
            doctorData,
            token,
            message: "Login successful"
        });
    } catch (error) {
        console.error(error.message);
        res.json({ success: false, message: error.message });
    }
};

// DOCTOR AUTH CHECK
export const checkAuth = (req, res) => {
    res.json({ success: true, doctor: req.doctor });
};

// UPDATE DOCTOR PROFILE
export const updateProfile = async (req, res) => {
    try {
        const { profilePic, fullname, email, degree, specialization } = req.body;
        const doctorId = req.doctor._id;

        let updatedFields = { fullname, email, degree, specialization };

        if (profilePic) {
            const upload = await cloudinary.uploader.upload(profilePic);
            updatedFields.profilePic = upload.secure_url;
        }

        const updatedDoctor = await Doctor.findByIdAndUpdate(doctorId, updatedFields, { new: true });

        res.json({ success: true, doctor: updatedDoctor });
    } catch (error) {
        console.error(error.message);
        res.json({ success: false, message: error.message });
    }
};
