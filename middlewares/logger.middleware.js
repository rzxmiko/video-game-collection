import crypto from "node:crypto";

export function logger(req, res, next) {
  const requestId = req.get("x-request-id") || crypto.randomUUID();
  const startTime = process.hrtime.bigint();

  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startTime) / 1e6;
    console.log(
      JSON.stringify({
        time: new Date().toISOString(),
        requestId,
        method: req.method,
        url: req.originalUrl,
        status: res.statusCode,
        durationMs: Number(durationMs.toFixed(2)),
      })
    );
  });

  next();
}