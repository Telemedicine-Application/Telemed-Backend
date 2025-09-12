import mongoose from "mongoose";

// FUNCTION to connect with the database (Atlas)
export const connectDb = async () => {
  try {
    // Listen for successful connection
    mongoose.connection.on("connected", () =>
      console.log("Database connected")
    );

    // Connect to MongoDB Atlas
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: "doctorDetails",   // Specify database name separately
      useNewUrlParser: true,
      useUnifiedTopology: true,
      writeConcern: "majority",  // Standard write concern supported by Atlas
    });

    console.log("MongoDB connection successful!");
  } catch (error) {
    console.error("Error connecting to MongoDB:", error.message);
  }
};
