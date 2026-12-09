import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

import { connectToDatabase } from "../src/lib/mongodb";
import { User } from "../src/models/User";

async function seed() {
  await connectToDatabase();
  console.log("Connected to MongoDB.");

  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const userPassword = await bcrypt.hash("User@123", 10);

  await User.findOneAndUpdate(
    { email: "admin@indiamart.demo" },
    {
      $set: {
        name: "Store Admin",
        email: "admin@indiamart.demo",
        password: adminPassword,
        role: "ADMIN",
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  await User.findOneAndUpdate(
    { email: "user@indiamart.demo" },
    {
      $set: {
        name: "Aarav Sharma",
        email: "user@indiamart.demo",
        password: userPassword,
        role: "USER",
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  console.log("Seed complete: Admin and Customer accounts ready.");
  console.log("Demo Admin: admin@indiamart.demo / Admin@123");
  console.log("Demo User : user@indiamart.demo / User@123");
  console.log("Add store products directly from /admin/products/new.");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
