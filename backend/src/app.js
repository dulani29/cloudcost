import path from "node:path";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { calculate, summarise } from "./calculate.js";

const wrap = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const publicUser = u => ({ id: u.id, name: u.name, email: u.email });
const text = value => (typeof value === "string" ? value.trim() : "");

// `users` and `estimates` are repositories, so tests can run without a database.
export function createApp({ users, estimates, jwtSecret, clientOrigin, staticDir, authLimit = 20 }) {
  const app = express();
  app.set("trust proxy", 1);
  app.use(helmet({
    contentSecurityPolicy: { directives: {
      "img-src": ["'self'", "data:"],
      "connect-src": ["'self'", "https://open.er-api.com"]
    } }
  }));
  if (clientOrigin) app.use("/api", cors({ origin: clientOrigin }));
  app.use(express.json({ limit: "10kb" }));

  const session = user => ({ token: jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: "7d" }), user: publicUser(user) });
  const requireAuth = wrap(async (req, res, next) => {
    try {
      const { sub } = jwt.verify((req.headers.authorization || "").replace(/^Bearer /, ""), jwtSecret, { algorithms: ["HS256"] });
      req.userId = sub;
    } catch { return res.status(401).json({ error: "Please sign in." }); }
    next();
  });
  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: authLimit, message: { error: "Too many attempts. Try again later." } });

  app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "CloudCost API" }));

  app.post("/api/auth/register", limiter, wrap(async (req, res) => {
    const name = text(req.body?.name).slice(0, 60);
    const email = text(req.body?.email).toLowerCase();
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Enter your name and a valid email." });
    if (password.length < 8 || Buffer.byteLength(password) > 72) return res.status(400).json({ error: "Password must be 8 to 72 characters." });
    const user = await users.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
    if (!user) return res.status(409).json({ error: "An account with this email already exists." });
    res.status(201).json(session(user));
  }));
  app.post("/api/auth/login", limiter, wrap(async (req, res) => {
    const user = await users.findByEmail(text(req.body?.email).toLowerCase());
    const ok = user && await bcrypt.compare(String(req.body?.password || ""), user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Wrong email or password." });
    res.json(session(user));
  }));
  app.get("/api/auth/me", requireAuth, wrap(async (req, res) => {
    const user = await users.findById(req.userId);
    if (!user) return res.status(401).json({ error: "Please sign in." });
    res.json(publicUser(user));
  }));

  app.post("/api/estimate", (req, res) => res.json(calculate(req.body || {})));
  app.get("/api/compare", (_req, res) => res.json([["aws", "t3.medium"], ["azure", "B2s"], ["gcp", "e2-medium"]]
    .map(([provider, instance]) => calculate({ provider, instance, hours: 730, storage: 100, transfer: 100 }))));

  // Every estimate query is scoped to the signed-in user.
  const priced = item => ({ ...item, ...calculate(item) });
  app.get("/api/estimates", requireAuth, wrap(async (req, res) => res.json((await estimates.list(req.userId)).map(priced))));
  app.post("/api/estimates", requireAuth, wrap(async (req, res) => {
    const { provider, instance, hours, storage, storageType, transfer, providerName } = calculate(req.body || {});
    const name = text(req.body?.name).slice(0, 80) || `${providerName} estimate`;
    const saved = await estimates.create(req.userId, { name, provider, instance, hours, storage, storageType, transfer });
    res.status(201).json(priced(saved));
  }));
  app.delete("/api/estimates", requireAuth, wrap(async (req, res) => res.json({ deleted: await estimates.removeAll(req.userId) })));
  app.delete("/api/estimates/:id", requireAuth, wrap(async (req, res) => {
    if (!await estimates.remove(req.userId, req.params.id)) return res.status(404).json({ error: "Estimate not found." });
    res.json({ deleted: true });
  }));
  app.get("/api/summary", requireAuth, wrap(async (req, res) => res.json(summarise(await estimates.list(req.userId)))));
  app.use("/api", (_req, res) => res.status(404).json({ error: "Not found." }));

  if (staticDir) {
    app.use(express.static(staticDir));
    app.get("*", (_req, res) => res.sendFile(path.join(staticDir, "index.html")));
  }
  app.use((error, _req, res, _next) => {
    const status = error.status || 500;
    if (status >= 500) console.error(error);
    res.status(status).json({ error: status >= 500 ? "Something went wrong." : "Invalid request." });
  });
  return app;
}
