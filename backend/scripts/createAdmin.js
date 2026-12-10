require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");

async function createAdmin() {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || process.env.MONGODB_URI
    );

    const email = "admin@forensicai.com";
    const password = process.env.ADMIN_PASSWORD;

    if (!password || password.length < 12 ||
        Buffer.byteLength(password, "utf8") > 72) {
      throw new Error("Password must be at least 12 characters and at most 72 bytes");
    }

    const existing = await User.findOne({ email });

    if (existing) {
      console.log("Admin already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name: "ForensicAI Administrator",
      email,
      password: hashedPassword,
      role: "admin"
    });

    console.log("Admin created successfully!");
    console.log("Email:", email);

  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();