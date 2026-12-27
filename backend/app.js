import "./config/env.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import userRoutes from "./routes/userRoutes.js";
import tableRoutes from "./routes/tableRoutes.js";
import reservationRoutes from "./routes/reservationRoutes.js";
import menuRoutes from "./routes/menuRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import {
  createRateLimiter,
  securityHeaders,
} from "./middleware/security.js";
import { getClientOrigins, isProduction } from "./config/env.js";

const backendRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url))
);
const frontendBuild = path.resolve(backendRoot, "../frontend/build");
const allowedOrigins = new Set(getClientOrigins());

const app = express();

app.disable("x-powered-by");
if (isProduction()) {
  app.set("trust proxy", 1);
}

app.use(securityHeaders);
app.use(
  (req, res, next) =>
    cors({
      credentials: true,
      origin: (origin, callback) => {
        const sameOrigin = `${req.protocol}://${req.get("host")}`;
        if (!origin || origin === sameOrigin || allowedOrigins.has(origin)) {
          return callback(null, true);
        }

        const error = new Error("This origin is not allowed to access the API");
        error.statusCode = 403;
        return callback(error);
      },
    })(req, res, next)
);
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 600,
});
app.use("/api", apiLimiter);
app.use("/api/users", userRoutes);
app.use("/api/tables", tableRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/menus", menuRoutes);

const shouldServeFrontend =
  (isProduction() || process.env.SERVE_FRONTEND === "true") &&
  fs.existsSync(path.join(frontendBuild, "index.html"));

if (shouldServeFrontend) {
  app.use(
    express.static(frontendBuild, {
      maxAge: "1y",
      immutable: true,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith("index.html")) {
          res.setHeader("Cache-Control", "no-cache");
        }
      },
    })
  );

  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.setHeader("Cache-Control", "no-cache");
    return res.sendFile(path.join(frontendBuild, "index.html"));
  });
}

app.use(notFound);
app.use(errorHandler);

export default app;
