import crypto from "node:crypto";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(__dirname, "..", "logs");
const LOG_FILE = path.join(LOG_DIR, "requests.log");

// Adds one line to logs/requests.log. A logging error must not break the request.
async function writeToFile(line) {
  try {
    await mkdir(LOG_DIR, { recursive: true });
    await appendFile(LOG_FILE, line + "\n", "utf-8");
  } catch (error) {
    console.error("Logger error:", error.message);
  }
}

export function logger(req, res, next) {
  const requestId = req.get("x-request-id") || crypto.randomUUID();
  const startTime = process.hrtime.bigint();

  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startTime) / 1e6;
    const line = JSON.stringify({
      time: new Date().toISOString(),
      requestId,
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
    });

    console.log(line);
    writeToFile(line);
  });

  next();
}