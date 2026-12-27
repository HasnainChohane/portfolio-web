const crypto = require("crypto");
const SECRET = process.env.SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : crypto.randomBytes(32).toString("hex"));
const PASSWORD = process.env.ADMIN_PASSWORD || "";
const SESSION_MS = 8 * 60 * 60 * 1000;
const hmac = (value) => crypto.createHmac("sha256", SECRET || "development-only-secret").update(String(value)).digest("hex");
const safeEqual = (a, b) => {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
};
function session(req) {
  const match = /(?:^|;\s*)portfolio_session=(\d+)\.([a-f0-9]{64})/.exec(req.headers.cookie || "");
  if (!match || Number(match[1]) < Date.now()) return null;
  if (!safeEqual(match[2], hmac(`session:${match[1]}`))) return null;
  return { csrf: hmac(`csrf:${match[1]}`) };
}
function setCookie(res, value, maxAge) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.set("Set-Cookie", `portfolio_session=${value}; HttpOnly; SameSite=Lax; Path=/admin; Max-Age=${maxAge}${secure}`);
}
function limit(max, windowMs) {
  const hits = new Map();
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, item] of hits) if (item.reset <= now) hits.delete(key);
  }, Math.min(windowMs, 60000));
  cleanup.unref();
  return (req, res, next) => {
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    let item = hits.get(key);
    if (!item || item.reset <= now) item = { count: 0, reset: now + windowMs };
    item.count += 1;
    hits.set(key, item);
    res.set("RateLimit-Limit", String(max));
    res.set("RateLimit-Remaining", String(Math.max(0, max - item.count)));
    if (item.count > max) return res.status(429).send("Too many requests. Please try again later.");
    next();
  };
}
module.exports = {
  enabled: PASSWORD.length >= 12 && Boolean(SECRET),
  checkPassword: (value) => safeEqual(crypto.createHash("sha256").update(String(value || "")).digest("hex"), crypto.createHash("sha256").update(PASSWORD).digest("hex")),
  login(res) {
    const expires = String(Date.now() + SESSION_MS);
    setCookie(res, `${expires}.${hmac(`session:${expires}`)}`, Math.floor(SESSION_MS / 1000));
  },
  logout(res) { setCookie(res, "", 0); },
  requireAdmin(req, res, next) {
    req.admin = session(req);
    if (!req.admin) return res.redirect("/admin/login");
    if (req.method === "POST" && !safeEqual(req.body?.csrf || "", req.admin.csrf))
      return res.status(403).send("Your form session expired. Reload the dashboard and try again.");
    next();
  },
  limit
};