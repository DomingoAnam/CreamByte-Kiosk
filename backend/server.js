// CreamByte backend — server entrypoint
import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { apiRouter } from "./routes/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const PORT =
  process.env.PORT !== undefined && process.env.PORT !== ""
    ? Number(process.env.PORT)
    : 8080;

export const app = express();

app.use(express.json());

// Mount API routes
app.use("/api", apiRouter);

// Redirect root to kiosk home page
app.get("/", (_req, res) => {
  res.redirect(301, "/frontend/src/index.html");
});

// Serve frontend static files under /frontend/... so /frontend/src/* paths resolve
app.use(
  "/frontend",
  express.static(path.join(ROOT_DIR, "frontend"), {
    index: "index.html",
  }),
);

// 404 handler
app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({
      error: "NOT_FOUND",
      message: `API endpoint ${req.method} ${req.originalUrl} not found.`,
    });
  }
  return res.status(404).type("text/plain").send("Not Found");
});

export const server = app.listen(PORT, () => {
  console.log(`CreamByte kiosk & backend serving on http://localhost:${PORT}`);
});
