import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { connectDb, dbMode } from "./db/store.js";
import { requireAuth, requireAdmin } from "./middleware/auth.js";
import authRoutes from "./routes/authRoutes.js";
import moodRoutes from "./routes/moodRoutes.js";
import journalRoutes from "./routes/journalRoutes.js";
import pointsRoutes from "./routes/pointsRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import supportRoutes from "./routes/supportRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { seedAdmin } from "./services/admin.js";
import musicRoutes from "./routes/musicRoutes.js";
import exerciseRoutes from "./routes/exerciseRoutes.js";

export const app = express();

app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) =>
  res.json({
    message: "SilentMind AI Backend Running",
    version: "2.0.0",
  })
);

app.get("/api/health", (req, res) =>
  res.json({
    status: "success",
    message: "Server is healthy",
    database: dbMode(),
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/moods", requireAuth, moodRoutes);
app.use("/api/journal", requireAuth, journalRoutes);
app.use("/api/points", requireAuth, pointsRoutes);
app.use("/api/recommendations", requireAuth, recommendationRoutes);
app.use("/api/chat", requireAuth, chatRoutes);
app.use("/api/support", requireAuth, supportRoutes);
app.use("/api/music", requireAuth, musicRoutes);
app.use("/api/exercises", requireAuth, exerciseRoutes);
app.use("/api/admin", requireAuth, requireAdmin, adminRoutes);

app.use((req, res) =>
  res.status(404).json({
    success: false,
    message: "API route not found",
  })
);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

// Express 5 forwards async errors to the handler above automatically.
if (process.argv[1] && process.argv[1].endsWith("server.js")) {
  await connectDb(config.mongoUri);
  await seedAdmin();

  app.listen(config.port, () => {
    console.log(`SilentMind backend running on port ${config.port}`);
  });
}