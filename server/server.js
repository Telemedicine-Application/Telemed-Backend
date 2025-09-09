import express from 'express';
import "dotenv/config";
import cors from "cors";
import http from 'http';
import dotenv from "dotenv";
import { connectDb } from './lib/db.js';
import userRouter from './Routes/userRoutes.js';

const app = express();
const server = http.createServer(app)

app.use(express.json({limit: "4mb"}))
app.use(cors());

app.use("/api/status", (req,res)=> res.send("Server is live"))
app.use("/api/auth", userRouter);


const PORT = process.env.PORT || 5000;


// Connection to database 
await connectDb();


server.listen(PORT, ()=> console.log("Server is running on PORT : " + PORT));


