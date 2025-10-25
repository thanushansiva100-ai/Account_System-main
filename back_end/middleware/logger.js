import fs from "fs";
import path from "path";

// Custom logger middleware
export const requestLogger = (req, res, next) => {
  const start = Date.now();

  // Log request
  console.log(
    `📥 ${req.method} ${req.path} - ${req.ip} - ${new Date().toISOString()}`
  );

  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function (chunk, encoding) {
    const duration = Date.now() - start;
    const statusColor =
      res.statusCode >= 400 ? "🔴" : res.statusCode >= 300 ? "🟡" : "🟢";

    console.log(
      `${statusColor} ${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`
    );

    // Log to file in production
    if (process.env.NODE_ENV === "production") {
      const logEntry = {
        timestamp: new Date().toISOString(),
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        duration: duration,
        ip: req.ip,
        userAgent: req.get("User-Agent"),
        userId: req.user?.id || null,
      };

      const logDir = path.join(process.cwd(), "logs");
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }

      const logFile = path.join(
        logDir,
        `access-${new Date().toISOString().split("T")[0]}.log`
      );
      fs.appendFileSync(logFile, JSON.stringify(logEntry) + "\n");
    }

    originalEnd.call(this, chunk, encoding);
  };

  next();
};

// Error logger
export const errorLogger = (err, req, res, next) => {
  const errorLog = {
    timestamp: new Date().toISOString(),
    error: err.message,
    stack: err.stack,
    method: req.method,
    path: req.path,
    ip: req.ip,
    userAgent: req.get("User-Agent"),
    userId: req.user?.id || null,
    body: req.body,
    query: req.query,
    params: req.params,
  };

  console.error("🚨 Error:", errorLog);

  // Log to file in production
  if (process.env.NODE_ENV === "production") {
    const logDir = path.join(process.cwd(), "logs");
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }

    const logFile = path.join(
      logDir,
      `error-${new Date().toISOString().split("T")[0]}.log`
    );
    fs.appendFileSync(logFile, JSON.stringify(errorLog) + "\n");
  }

  next(err);
};
