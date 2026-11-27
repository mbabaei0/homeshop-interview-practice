import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { isLatencySimulationEnabled, searchLatencyMs } from "../src/services/searchLatency.js";

describe("GET /api/products", () => {
  const app = createApp();

  it("returns the first page with the default page size", async () => {
    const res = await request(app).get("/api/products");

    expect(res.status).toBe(200);
    expect(res.body.page).toBe(1);
    expect(res.body.limit).toBe(8);
    expect(res.body.items).toHaveLength(8);
    expect(res.body.total).toBe(26);
    expect(res.body.totalPages).toBe(4);
  });

  it("filters by category", async () => {
    const res = await request(app).get("/api/products?category=lighting");

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(4);
    for (const product of res.body.items) {
      expect(product.category).toBe("lighting");
    }
  });

  it("searches by product name", async () => {
    const res = await request(app).get("/api/products?search=SOLVIK");

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
  });

  it("rejects an unknown category", async () => {
    const res = await request(app).get("/api/products?category=cars");
    expect(res.status).toBe(400);
  });

  it("rejects an invalid page", async () => {
    const res = await request(app).get("/api/products?page=0");
    expect(res.status).toBe(400);
  });
});

describe("GET /api/products/:id", () => {
  const app = createApp();

  it("returns a single product", async () => {
    const res = await request(app).get("/api/products/6");

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("HYLLA bookcase");
  });

  it("returns 404 for an unknown product", async () => {
    const res = await request(app).get("/api/products/999");
    expect(res.status).toBe(404);
  });
});

describe("searchLatencyMs", () => {
  it("is slower for broad searches than specific ones", () => {
    expect(searchLatencyMs("")).toBe(0);
    expect(searchLatencyMs("s")).toBeGreaterThan(searchLatencyMs("sofa"));
    expect(searchLatencyMs("a very specific search")).toBe(150);
  });

  it("is disabled in tests and by SIMULATE_LATENCY=false", () => {
    expect(isLatencySimulationEnabled({ NODE_ENV: "test" })).toBe(false);
    expect(isLatencySimulationEnabled({ SIMULATE_LATENCY: "false" })).toBe(false);
    expect(isLatencySimulationEnabled({})).toBe(true);
  });
});
