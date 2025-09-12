import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import { connectDb } from "./lib/db.js";
import router from "./routes/doctorRoutes.js";

// Load environment variables
dotenv.config();

const app = express();
const server = http.createServer(app);

console.log("Starting server...");

// Middlewares
app.use(express.json({ limit: "4mb" }));
app.use(cors());

// Test route
app.use("/api/status", (req, res) => res.send("Server is live"));
app.use("/api/auth",router);
await connectDb();

// Get port from environment
const PORT = process.env.PORT || 5004;
console.log("PORT =", PORT);

// Start the server
server.listen(PORT, () => console.log("Server is running on port: " + PORT));
