import { HttpError } from "./middleware/errorHandler.js";
import type { Category } from "./types.js";

export const CATEGORIES: readonly Category[] = [
  "sofas",
  "storage",
  "lighting",
  "beds",
  "kitchen",
  "outdoor",
];

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && (CATEGORIES as readonly string[]).includes(value);
}

/** Parses a positive integer from a query/route param, or throws a 400. */
export function parsePositiveInt(value: unknown, field: string, fallback?: number): number {
  if (value === undefined || value === "") {
    if (fallback !== undefined) return fallback;
    throw new HttpError(400, `${field} is required`);
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new HttpError(400, `${field} must be a positive integer`);
  }
  return parsed;
}

/** Like parsePositiveInt but allows 0. */
export function parseNonNegativeInt(value: unknown, field: string): number {
  const parsed = Number(value);
  if (value === undefined || value === null || !Number.isInteger(parsed) || parsed < 0) {
    throw new HttpError(400, `${field} must be a non-negative integer`);
  }
  return parsed;
}
