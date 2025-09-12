import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fullname: { type: String, required: true },
  phone: { type: String, required: true, unique: true },
  gender: { type: String },
  dob: { type: String },
  address: { type: String },
  language: { type: String },
  password: { type: String, required: true, minlength: 6 },
  profilePic: { type: String, default: "" },
  resetOTP: {
    type: String,
    default: undefined
  },
  resetOTPExpiry: {
    type: Date,
    default: undefined
  },
  otpVerified: {
    type: Boolean,
    default: false
},
otpVerifiedExpiry: {
    type: Date,
    default: undefined
},
  resetToken: {
    type: String,
    default: undefined
  },
  resetTokenExpiry: {
    type: Date,
    default: undefined
  }
},
{ timestamps: true });

const User = mongoose.model("User", userSchema);
export default User;