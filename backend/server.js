require("dotenv").config();
const connectDB = require("./src/config/db");
connectDB();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use("/api", rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
}));

app.get("/", (req, res) => {
    res.json({
        project: "ForensicAI",
        message: "ForensicAI Backend Running",
        version: "1.0.0"
    });
});

app.get("/api/health", async (req, res) => {
  const mongoose = require("mongoose");

  let database = "offline";
  let forensicEngine = "offline";

  await Promise.all([
    (async () => {
      try {
        if (mongoose.connection.readyState === 1) {
          await mongoose.connection.db.admin().ping({
            timeoutMS: 3000
          });
          database = "online";
        }
      } catch (error) {
        database = "offline";
      }
    })(),

    (async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/health",
          {
            signal: AbortSignal.timeout(3000)
          }
        );

        if (response.ok) {
          const data = await response.json();

          if (data.success && data.engine === "online") {
            forensicEngine = "online";
          }
        }
      } catch (error) {
        forensicEngine = "offline";
      }
    })()
  ]);

  res.json({
    status: "success",
    server: "online",
    database,
    forensicEngine,
    systemStatus:
      database === "online" &&
      forensicEngine === "online"
        ? "operational"
        : "degraded",
    timestamp: new Date().toISOString()
  });
});
app.use("/api/auth", require("./src/routes/authRoutes"));
app.use("/api/cases", require("./src/middleware/authMiddleware").protect, require("./src/routes/caseRoutes"));
app.use("/api/evidence", require("./src/middleware/authMiddleware").protect, require("./src/routes/evidenceRoutes"));
app.use("/api/custody", require("./src/middleware/authMiddleware").protect, require("./src/routes/custodyRoutes"));
app.use("/api/analysis", require("./src/middleware/authMiddleware").protect, require("./src/routes/analysisRoutes"));

app.use((req, res) => {
  res.status(404).json({
    error: "Route not found"
  });
});

app.listen(PORT, "127.0.0.1", () => {
    console.log("==============================");
    console.log(" ForensicAI Backend Started");
    console.log("==============================");
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`Health: http://localhost:${PORT}/api/health`);
});
