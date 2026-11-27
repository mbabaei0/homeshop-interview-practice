import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

describe("cart API", () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    // Fresh app => fresh, empty in-memory cart for every test.
    app = createApp();
  });

  it("starts empty", async () => {
    const res = await request(app).get("/api/cart");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [] });
  });

  it("adds an item", async () => {
    const res = await request(app).post("/api/cart/items").send({ productId: 1, quantity: 2 });

    expect(res.status).toBe(201);
    expect(res.body.items).toEqual([
      { productId: 1, name: "SOLVIK 3-seat sofa", price: 7995, category: "sofas", quantity: 2 },
    ]);
  });

  it("increments the quantity when the same product is added twice", async () => {
    await request(app).post("/api/cart/items").send({ productId: 6 });
    const res = await request(app).post("/api/cart/items").send({ productId: 6 });

    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].quantity).toBe(2);
  });

  it("refuses to add more than is in stock", async () => {
    const res = await request(app).post("/api/cart/items").send({ productId: 3, quantity: 100 });
    expect(res.status).toBe(409);
  });

  it("returns 404 for an unknown product", async () => {
    const res = await request(app).post("/api/cart/items").send({ productId: 999 });
    expect(res.status).toBe(404);
  });

  it("updates the quantity of an item", async () => {
    await request(app).post("/api/cart/items").send({ productId: 6 });
    const res = await request(app).patch("/api/cart/items/6").send({ quantity: 5 });

    expect(res.status).toBe(200);
    expect(res.body.items[0].quantity).toBe(5);
  });

  it("removes an item", async () => {
    await request(app).post("/api/cart/items").send({ productId: 6 });
    const res = await request(app).delete("/api/cart/items/6");

    expect(res.status).toBe(200);
    expect(res.body.items).toEqual([]);
  });
});
