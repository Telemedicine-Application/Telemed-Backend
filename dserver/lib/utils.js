import jwt from "jsonwebtoken"
export const generateToken = (doctorId)=>{
    const token=jwt.sign({doctorId},process.env.JWT_SECRET);
    return token;
}