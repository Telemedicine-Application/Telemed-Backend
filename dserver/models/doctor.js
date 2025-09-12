import mongoose from "mongoose";


const doctorSchema = new mongoose.Schema({
  fullname: { type: String, required: true },
  phone: { type: String, required: true, unique: true },
  email: { type: String,required: true, unique: true },
  degree: { type: String,required: true },
  
  specialization: { type: String },
  password: { type: String, required: true, minlength: 6 },
  profilePic: { type: String , default: " " },
}, {timestamps: true});

const Doctor = mongoose.model("Doctor", doctorSchema);

export default Doctor;