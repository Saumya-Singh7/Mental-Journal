require("dotenv").config();


const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});
app.use("/api/entries", require("./routes/entryRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));

const port = Number(process.env.PORT) || 5000;
async function start() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing. Add it to backend/.env.");
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing. Add it to backend/.env.");
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");
  app.listen(port, "0.0.0.0", () => console.log(`API listening on http://localhost:${port}`));
}

start().catch((error) => {
  console.error("Could not start the API:", error.message);
  process.exit(1);
});
