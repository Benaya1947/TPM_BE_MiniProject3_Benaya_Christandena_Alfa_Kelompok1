import express from "express";
import cors from "cors";

import apiRoutes from "./src/routes/index.js";
import authRoutes from "./src/routes/authRoutes.js";

import { errorHandler } from "./src/middlewares/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "GearTrack API is running!",
  });
});

app.use("/api/auth", authRoutes);

app.use("/api", apiRoutes);

app.use((req, res, next) => {
  const error = new Error("Route not found");
  error.statusCode = 404;

  next(error);
});

app.use(errorHandler);

export default app;
