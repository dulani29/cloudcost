import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";
import { connect, users, estimates } from "./db.js";

const { MONGODB_URI, JWT_SECRET, CLIENT_ORIGIN, PORT = 4000 } = process.env;
if (!MONGODB_URI || !JWT_SECRET || JWT_SECRET.length < 32) {
  console.error("Set MONGODB_URI and JWT_SECRET (32+ characters). See backend/.env.example.");
  process.exit(1);
}

// In production the built frontend is served by this same server.
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../frontend/dist");
const staticDir = fs.existsSync(dist) ? dist : undefined;

try { await connect(MONGODB_URI); }
catch (error) { console.error(`Could not connect to MongoDB: ${error.message}`); process.exit(1); }

createApp({ users, estimates, jwtSecret: JWT_SECRET, clientOrigin: CLIENT_ORIGIN || "http://localhost:5173", staticDir })
  .listen(PORT, () => console.log(`CloudCost API running on port ${PORT}`));
