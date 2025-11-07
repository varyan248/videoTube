import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const connectDB = async () => {
  try {
    await mongoose.connect(`${process.env.MONGODB_URI}`);
    console.log(`✅ MongoDB connected to database: ${mongoose.connection.name}`);
  } catch (error) {
    console.error("❌ MongoDB connection ERROR:", error);
    process.exit(1);
  }
};

export default connectDB;
