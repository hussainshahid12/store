import mongoose from "mongoose";
import AppError from "./AppError.js";

export const isObjectId = (v) =>
  typeof v === "string" && mongoose.Types.ObjectId.isValid(v) && v.length === 24;

export const requireObjectId = (v, label = "id") => {
  if (!isObjectId(String(v ?? ""))) throw new AppError(`Invalid ${label}`, 400);
  return String(v);
};

// Integer within [min, max]; throws a 400 otherwise.
export const requireInt = (v, label, { min = 1, max = 99 } = {}) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new AppError(`${label} must be a whole number between ${min} and ${max}`, 400);
  }
  return n;
};

export const parsePage = (v) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 10000) : 1;
};

// "asc"/"desc"/"1"/"-1" -> 1 | -1
export const parseSortOrder = (v) =>
  ["desc", "-1"].includes(String(v).toLowerCase()) ? -1 : 1;

export const parseList = (v, max = 20) =>
  String(v ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, max);

export const normalizeEmail = (v) => String(v ?? "").trim().toLowerCase();
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
