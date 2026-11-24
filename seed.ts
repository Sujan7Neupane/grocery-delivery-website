import "dotenv/config";

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { dbConnect } from "./src/lib/dbConnect";
import { Category } from "./src/app/(backend)/models/category.models";
import { Product } from "./src/app/(backend)/models/product.models";
import { User } from "./src/app/(backend)/models/user.models";
import { categories, products } from "./data/dummyData";

const seed = async () => {
  try {
    await dbConnect();
    console.log("Database connected.");

    await Category.deleteMany({});
    await Product.deleteMany({});

    const createdCategories = await Category.insertMany(
      categories.map((name) => ({ name })),
    );

    const categoryId: Record<string, mongoose.Types.ObjectId> = {};
    createdCategories.forEach((c) => (categoryId[c.name] = c._id));

    await Product.insertMany(
      products.map((p) => ({ ...p, category: categoryId[p.category] })),
    );

    console.log("Categories and products seeded.");

    const { SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } =
      process.env;

    if (!SEED_ADMIN_NAME || !SEED_ADMIN_EMAIL || !SEED_ADMIN_PASSWORD) {
      throw new Error("Admin environment variables are missing.");
    }

    const email = SEED_ADMIN_EMAIL.toLowerCase();

    await User.findOneAndUpdate(
      { email },
      {
        $set: {
          name: SEED_ADMIN_NAME,
          email,
          password: await bcrypt.hash(SEED_ADMIN_PASSWORD, 10),
          role: "ADMIN",
        },
        $unset: {
          location: "",
        },
      },
      { upsert: true },
    );

    console.log("Admin seeded.");
    console.log("Seeding completed!");
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
