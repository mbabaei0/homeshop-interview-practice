import type { CartItem } from "../types";
import { calculateCartTotal, calculateDeliveryFee, countCartItems } from "./cart";

const lamp: CartItem = { productId: 11, name: "LJUSA floor lamp", price: 549, quantity: 1, category: "lighting" };
const bowl: CartItem = { productId: 20, name: "SKÅL serving bowl", price: 129, quantity: 1, category: "kitchen" };

describe("calculateCartTotal", () => {
  it("is 0 for an empty cart", () => {
    expect(calculateCartTotal([])).toBe(0);
  });

  it("adds up the price of every item", () => {
    expect(calculateCartTotal([lamp, bowl])).toBe(678);
  });
});

describe("countCartItems", () => {
  it("sums quantities", () => {
    expect(countCartItems([{ ...lamp, quantity: 2 }, bowl])).toBe(3);
  });
});

describe("calculateDeliveryFee", () => {
  it("is free for an empty cart", () => {
    expect(calculateDeliveryFee(0)).toBe(0);
  });

  it("charges a fee for small orders", () => {
    expect(calculateDeliveryFee(1000)).toBe(499);
  });

  it("is free for large orders", () => {
    expect(calculateDeliveryFee(8000)).toBe(0);
  });
});
