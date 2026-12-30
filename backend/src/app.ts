import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import { requestsRouter } from "./routes/requests.js";

function readProperty(error: unknown, key: "status" | "type"): unknown {
  return typeof error === "object" && error !== null ? Reflect.get(error, key) : undefined;
}

const handleError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const type = readProperty(error, "type");
  const status = readProperty(error, "status");

  if (type === "entity.parse.failed") {
    res.status(400).json({ error: "Invalid JSON" });
  } else if (type === "entity.too.large") {
    res.status(413).json({ error: "Request body too large" });
  } else if (typeof status === "number" && status >= 400 && status < 500) {
    res.status(status).json({ error: "Bad request" });
  } else {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL ?? "http://localhost:3000" }));
app.use(express.json());
app.use("/api/requests", requestsRouter);
app.use(handleError);

export default app;
