import dotenv from "dotenv";
import connectDB from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const seedAdmin = async () => {
  try {
    await connectDB();

    const email = "admin@doctorbd.com";

    await User.deleteOne({ email });

    const admin = await User.create({
      name: "Super Admin",
      email,
      phone: "01700000000",
      password: "admin123",
      role: "admin",
    });

    console.log("✅ Admin created:");
    console.log({
      email: admin.email,
      password: "admin123",
    });

    process.exit();
  } catch (error) {
    console.error("❌ Error seeding admin:", error.message);
    process.exit(1);
  }
};

seedAdmin();
