require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");

async function createInvestigator() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "forensicai"
    });

    const email = "investigator@forensicai.com";
    const password = process.env.INVESTIGATOR_PASSWORD;

    const existing = await User.findOne({ email });

    if (existing) {
      console.log("Account already exists. Role:", existing.role);
      return;
    }

    if (!password || password.length < 12 ||
        Buffer.byteLength(password, "utf8") > 72) {
      throw new Error("Password must be 12 characters minimum and 72 bytes maximum");
    }

    await User.create({
      name: "ForensicAI Investigator",
      email,
      password: await bcrypt.hash(password, 12),
      role: "investigator",
      isActive: true
    });

    console.log("Database:", mongoose.connection.name);
    console.log("Investigator created successfully!");
    console.log("Email:", email);
    console.log("Role: investigator");

  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createInvestigator();
