const path = require("path");
const crypto = require("crypto");
const express = require("express");
const store = require("./store");
const page = require("./page");
const sendMail = require("./mail");
const askAssistant = require("./assistant");
const security = require("./security");
const admin = require("./admin");
const app = express();
const PORT = Number(process.env.PORT || 3000);
app.disable("x-powered-by");
if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);
app.use((req, res, next) => {
  res.set({
    "Content-Security-Policy": "default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
  });
  next();
});
app.use(express.urlencoded({ extended: false, limit: "40kb" }));
app.use(express.json({ limit: "20kb" }));
app.use("/uploads", express.static(path.join(store.directory, "uploads"), { fallthrough: false, maxAge: process.env.NODE_ENV === "production" ? "1d" : 0 }));
app.use(express.static(path.join(__dirname, "public"), { maxAge: process.env.NODE_ENV === "production" ? "1h" : 0, index: false }));
app.get("/", (req, res) => {
  const status = ["sent", "invalid"].includes(req.query.status) ? req.query.status : "";
  res.send(page(store.getContent(), status));
});
app.post("/contact", security.limit(5, 15 * 60 * 1000), async (req, res) => {
  const clean = (value, max) => String(value || "").trim().slice(0, max);
  const name = clean(req.body?.name, 80).replace(/[\r\n]+/g, " ");
  const email = clean(req.body?.email, 150);
  const message = clean(req.body?.message, 2500);
  if (req.body?.website) return res.redirect("/?status=sent#contact");
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) return res.redirect("/?status=invalid#contact");
  const entry = { id: crypto.randomUUID(), date: new Date().toISOString(), name, email, message };
  try { store.saveMessages([entry, ...store.getMessages()]); }
  catch (error) { console.error("Could not save contact message:", error.message); return res.status(500).send("Your message could not be saved. Please email directly."); }
  entry.mail = await sendMail(entry);
  try { store.saveMessages([entry, ...store.getMessages()].map((item) => item.id === entry.id ? entry : item)); }
  catch (error) { console.error("Could not update contact delivery status:", error.message); }
  res.redirect("/?status=sent#contact");
});
app.post("/api/chat", security.limit(12, 10 * 60 * 1000), async (req, res) => {
  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length > 10) return res.status(400).json({ error: "Invalid chat history." });
  const reply = await askAssistant(messages, store.getContent());
  res.json({ reply });
});
app.use("/admin", admin);
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use((req, res) => res.status(404).send(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Not found</title><link rel="stylesheet" href="/style.css"><body class="not-found"><h1>404</h1><p>This page doesn't exist.</p><a class="button button-primary" href="/">Back to home</a></body></html>`));
app.use((err, req, res, next) => {
  console.error("Request error:", err.message);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).send("Something went wrong. Please try again.");
});
app.listen(PORT, "0.0.0.0", () => console.log(`Portfolio ready at http://localhost:${PORT}`));