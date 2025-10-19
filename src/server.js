import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./db.js";
import authRoutes from "./routes/auth.routes.js";
import reportsRoutes from "./routes/reports.routes.js";
import vitalsRoutes from "./routes/vitals.routes.js";
import insightsRoutes from "./routes/insights.routes.js";

const app = express();

 

// allow any local dev origin + Authorization header + OPTIONS
app.use(cors({
  origin: true, // reflects request origin
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
 



app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/uploads", express.static(path.join(__dirname, "../uploads"))); // dev-only

app.get("/", (_, res) => res.send("HealthMate API running"));
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/vitals", vitalsRoutes);
app.use("/api/insights", insightsRoutes);

app.use((err, req, res, next) => {
  console.error(err); // keep for logs
  const status = err.status || 500;
  res.status(status).json({ message: err.message || "Server error" });
});

const PORT = process.env.PORT || 5000;
connectDB(process.env.MONGO_URI).then(() => {
  app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
});
