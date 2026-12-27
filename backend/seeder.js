import "./config/env.js";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import menuData from "./data/menuData.js";
import tableData from "./data/table.js";
import Item from "./models/Items.js";
import Table from "./models/Table.js";
import User from "./models/User.js";
import { validateRuntimeConfig } from "./config/env.js";

const importData = async () => {
  await Table.deleteMany();
  await Item.deleteMany();

  await Table.insertMany(tableData);
  await Item.insertMany(menuData);

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: process.env.ADMIN_NAME?.trim() || "Restaurant Admin",
        email: adminEmail,
        password: adminPassword,
        isAdmin: true,
      });
      console.log(`Administrator created for ${adminEmail}`);
    }
  }

  console.log(
    `Seeded ${tableData.length} tables and ${menuData.length} menu items.`
  );
};

const destroyData = async () => {
  await Table.deleteMany();
  await Item.deleteMany();
  console.log("Tables and menu items removed.");
};

const run = async () => {
  validateRuntimeConfig();
  await connectDB();

  if (process.argv.includes("-d")) {
    await destroyData();
  } else {
    await importData();
  }
};

run()
  .catch((error) => {
    console.error(`Seeder failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
