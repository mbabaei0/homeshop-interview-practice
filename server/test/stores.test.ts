import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { StoreRepository } from "../src/services/storeRepository.js";

// These tests use a fake repository so `npm test` works without Docker.

const fakeStores: StoreRepository = {
  listStores: async () => [
    { id: 1, name: "HomeShop Södermalm", city: "Stockholm", address: "Möbelgatan 12", openingHours: "10–20" },
  ],
  ping: async () => {},
};

const brokenDb: StoreRepository = {
  listStores: async () => {
    throw new Error("connect ECONNREFUSED 127.0.0.1:5432");
  },
  ping: async () => {
    throw new Error("connect ECONNREFUSED 127.0.0.1:5432");
  },
};

describe("GET /api/stores", () => {
  it("returns stores from the repository", async () => {
    const res = await request(createApp({ stores: fakeStores })).get("/api/stores");

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].openingHours).toBe("10–20");
  });

  it("returns 503 when the database is down", async () => {
    const res = await request(createApp({ stores: brokenDb })).get("/api/stores");

    expect(res.status).toBe(503);
    expect(res.body.error).toMatch(/docker compose/);
  });

  it("returns 503 when DATABASE_URL is not configured", async () => {
    const res = await request(createApp({ stores: null })).get("/api/stores");

    expect(res.status).toBe(503);
    expect(res.body.error).toMatch(/DATABASE_URL/);
  });
});

describe("GET /api/health", () => {
  it("reports the database as up", async () => {
    const res = await request(createApp({ stores: fakeStores })).get("/api/health");
    expect(res.body).toEqual({ status: "ok", database: "up" });
  });

  it("reports the database as down", async () => {
    const res = await request(createApp({ stores: brokenDb })).get("/api/health");
    expect(res.body).toEqual({ status: "ok", database: "down" });
  });
});
