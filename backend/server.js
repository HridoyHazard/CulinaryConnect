import "./config/env.js";
import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./config/db.js";
import { validateRuntimeConfig } from "./config/env.js";

const port = Number(process.env.PORT) || 5000;

const startServer = async () => {
  validateRuntimeConfig();
  await connectDB();

  const server = app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received. Shutting down gracefully.`);
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  };

  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));
};

startServer().catch((error) => {
  console.error(`Server failed to start: ${error.message}`);
  process.exit(1);
});
