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
import { Product } from "../src/models/Product";
import { Order } from "../src/models/Order";
import { Review } from "../src/models/Review";
import { RevenueEntry } from "../src/models/RevenueEntry";

interface RawSeedProduct {
  id?: number;
  title: string;
  description?: string;
  price: number;
  category: string;
  subCategory?: string;
  rating?: number;
  stock: number;
  brand: string;
  image: string;
  variants?: string[];
}

async function seed() {
  await connectToDatabase();
  console.log("Connected to MongoDB.");

  // 1. Seed Admin & Demo User
  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const userPassword = await bcrypt.hash("User@123", 10);

  const admin = await User.findOneAndUpdate(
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

  const demoUser = await User.findOneAndUpdate(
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

  // 2. Seed Products from data/products.json
  const dataPath = path.resolve(process.cwd(), "data/products.json");
  const rawProducts: RawSeedProduct[] = JSON.parse(fs.readFileSync(dataPath, "utf8"));

  const seededProducts = [];
  for (const item of rawProducts) {
    const product = await Product.findOneAndUpdate(
      { name: item.title },
      {
        $setOnInsert: {
          name: item.title,
          description:
            item.description ??
            `${item.title} by ${item.brand}. High quality ${item.category} product built for reliability.`,
          price: item.price,
          stock: item.stock,
          category: item.category,
          subCategory: item.subCategory ?? "General",
          brand: item.brand,
          images: [item.image],
          variants: item.variants && item.variants.length > 0 ? item.variants : ["Standard"],
          rating: item.rating ?? 0,
          numReviews: 0,
          isActive: true,
        },
      },
      { upsert: true, returnDocument: "after" }
    );
    seededProducts.push(product);
  }

  // 3. Seed one Delivered order + RevenueEntry + Verified Review and one Pending order if none exist
  const existingOrders = await Order.countDocuments();
  if (existingOrders === 0 && seededProducts.length >= 2) {
    const firstProduct = seededProducts[0];
    const secondProduct = seededProducts[1];
    const deliveredAt = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);

    const deliveredSubtotal = firstProduct.price;
    const deliveredOrder = await Order.create({
      orderNumber: "IM-10001",
      user: demoUser._id,
      items: [
        {
          product: firstProduct._id,
          name: firstProduct.name,
          image: firstProduct.images[0] || "/images/products/headphones.svg",
          price: firstProduct.price,
          variant: firstProduct.variants[0] || "Standard",
          quantity: 1,
        },
      ],
      shippingAddress: {
        fullName: "Aarav Sharma",
        phone: "9876543210",
        addressLine: "42 MG Road, Indiranagar",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
      },
      subtotal: deliveredSubtotal,
      shippingFee: 0,
      total: deliveredSubtotal,
      paymentMethod: "COD",
      status: "DELIVERED",
      deliveredAt,
      statusHistory: [
        {
          status: "PENDING",
          changedBy: demoUser._id,
          role: "USER",
          note: "Order placed via Cash on Delivery",
          changedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        },
        {
          status: "CONFIRMED",
          changedBy: admin._id,
          role: "ADMIN",
          note: "Order confirmed",
          changedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
        {
          status: "SHIPPED",
          changedBy: admin._id,
          role: "ADMIN",
          note: "Dispatched via BlueDart",
          changedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 3600000),
        },
        {
          status: "DELIVERED",
          changedBy: admin._id,
          role: "ADMIN",
          note: "Delivered to customer",
          changedAt: new Date(),
        },
      ],
    });

    await RevenueEntry.create({
      order: deliveredOrder._id,
      type: "SALE",
      amount: deliveredOrder.total,
    });

    await Review.create({
      product: firstProduct._id,
      user: demoUser._id,
      rating: 5,
      comment: "Crystal clear audio and very comfortable ear cushions even after long sessions.",
    });

    firstProduct.rating = 5;
    firstProduct.numReviews = 1;
    await firstProduct.save();

    const pendingSubtotal = secondProduct.price;
    const pendingShipping = pendingSubtotal >= 1500 ? 0 : 99;
    await Order.create({
      orderNumber: "IM-10002",
      user: demoUser._id,
      items: [
        {
          product: secondProduct._id,
          name: secondProduct.name,
          image: secondProduct.images[0] || "/images/products/smartwatch.svg",
          price: secondProduct.price,
          variant: secondProduct.variants[0] || "Standard",
          quantity: 1,
        },
      ],
      shippingAddress: {
        fullName: "Aarav Sharma",
        phone: "9876543210",
        addressLine: "42 MG Road, Indiranagar",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
      },
      subtotal: pendingSubtotal,
      shippingFee: pendingShipping,
      total: pendingSubtotal + pendingShipping,
      paymentMethod: "COD",
      status: "PENDING",
      statusHistory: [
        {
          status: "PENDING",
          changedBy: demoUser._id,
          role: "USER",
          note: "Order placed via Cash on Delivery",
          changedAt: new Date(),
        },
      ],
    });
  }

  console.log(`Seed complete: ${seededProducts.length} products ready.`);
  console.log("Demo Admin: admin@indiamart.demo / Admin@123");
  console.log("Demo User : user@indiamart.demo / User@123");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
