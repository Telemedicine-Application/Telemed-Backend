// const mongoose = require("mongoose");
import mongoose from "mongoose";


const userSchema = new mongoose.Schema({
  fullname: { type: String, required: true },
  phone: { type: String, required: true, unique: true },
  gender: { type: String },
  dob: { type: String },
  address: { type: String },
  language: { type: String },
  password: { type: String, required: true, minlength: 6 },
  profilePic: { type: String , default: " " },
}, {timestamps: true});

const User = mongoose.model("User", userSchema);

export default User;