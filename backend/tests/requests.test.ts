import "../src/lib/env.js";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) throw new Error("TEST_DATABASE_URL is not set.");

process.env.DATABASE_URL = testUrl;
const { app } = await import("../src/app.js");
const { prisma } = await import("../src/lib/prisma.js");

async function insertRequest(title: string, category: string, quoteCount: number, day: number) {
  return prisma.request.create({
    data: {
      title,
      category,
      budget: 1000,
      city: "Dubai",
      createdAt: new Date(Date.UTC(2026, 0, day)),
      quotes: {
        create: Array.from({ length: quoteCount }, (_, index) => ({
          vendorName: `Vendor ${index + 1}`,
          amount: 900 + index,
        })),
      },
    },
  });
}

function toItem(row: Awaited<ReturnType<typeof insertRequest>>, quoteCount: number) {
  return { ...row, createdAt: row.createdAt.toISOString(), quoteCount };
}

beforeEach(async () => {
  await prisma.request.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("POST /api/requests", () => {
  it("creates a request and returns 201 with quoteCount 0", async () => {
    const response = await request(app).post("/api/requests").send({
      title: "  Office AC Maintenance  ",
      category: "Home Services",
      budget: 1500,
      city: "Dubai",
    });

    expect(response.status).toBe(201);
    const rows = await prisma.request.findMany();
    expect(rows).toHaveLength(1);
    const body: unknown = response.body;
    expect(body).toEqual({
      id: rows[0]?.id,
      title: "Office AC Maintenance",
      category: "Home Services",
      budget: 1500,
      city: "Dubai",
      quoteCount: 0,
      createdAt: rows[0]?.createdAt.toISOString(),
    });
  });

  it("returns 400 with field errors and stores nothing", async () => {
    const response = await request(app)
      .post("/api/requests")
      .send({ title: "", category: "Events", budget: -5, city: "Dubai" });

    expect(response.status).toBe(400);
    const body: unknown = response.body;
    expect(body).toEqual({
      error: "Validation failed",
      details: {
        title: "Title must be 3 to 120 characters.",
        budget: "Budget must be a whole number from 1 to 10,000,000.",
      },
    });
    expect(await prisma.request.count()).toBe(0);
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await request(app)
      .post("/api/requests")
      .set("Content-Type", "application/json")
      .send('{"title": ');

    expect(response.status).toBe(400);
    const body: unknown = response.body;
    expect(body).toEqual({ error: "Invalid JSON" });
    expect(await prisma.request.count()).toBe(0);
  });
});

describe("GET /api/requests", () => {
  it("returns accurate quote counts, newest first", async () => {
    const oldest = await insertRequest("No quotes yet", "Events", 0, 1);
    const middle = await insertRequest("One quote", "Logistics", 1, 2);
    const newest = await insertRequest("Three quotes", "IT & Tech", 3, 3);

    const response = await request(app).get("/api/requests");

    expect(response.status).toBe(200);
    const body: unknown = response.body;
    expect(body).toEqual([toItem(newest, 3), toItem(middle, 1), toItem(oldest, 0)]);
  });

  it("returns only exact category matches for ?category=Events", async () => {
    const first = await insertRequest("Catering", "Events", 2, 1);
    await insertRequest("Moving", "Logistics", 1, 2);
    await insertRequest("Lowercase category", "events", 0, 3);
    await insertRequest("Longer category", "Events Planning", 0, 4);
    const second = await insertRequest("Wedding", "Events", 0, 5);

    const response = await request(app).get("/api/requests").query({ category: "Events" });

    expect(response.status).toBe(200);
    const body: unknown = response.body;
    expect(body).toEqual([toItem(second, 0), toItem(first, 2)]);
  });
});
