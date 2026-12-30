import { Router } from "express";
import type { Request as RequestRow } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { parseCreateRequest } from "../validators/request.js";

function toRequestItem(row: RequestRow, quoteCount: number) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    budget: row.budget,
    city: row.city,
    quoteCount,
    createdAt: row.createdAt.toISOString(),
  };
}

export const requestsRouter = Router();

requestsRouter.get("/", async (req, res) => {
  const { category } = req.query;

  if (category !== undefined && typeof category !== "string") {
    res.json([]);
    return;
  }

  const rows = await prisma.request.findMany({
    where: category === undefined || category === "All" ? {} : { category },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    include: { _count: { select: { quotes: true } } },
  });

  res.json(rows.map((row) => toRequestItem(row, row._count.quotes)));
});

requestsRouter.post("/", async (req, res) => {
  const parsed = parseCreateRequest(req.body);
  if (!parsed.ok) {
    res.status(400).json({ error: "Validation failed", details: parsed.details });
    return;
  }

  const row = await prisma.request.create({ data: parsed.data });
  res.status(201).json(toRequestItem(row, 0));
});
