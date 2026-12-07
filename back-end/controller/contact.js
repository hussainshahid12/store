import Message from "../model/message.js";
import Subscriber from "../model/subscriber.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { EMAIL_RE, normalizeEmail } from "../utils/validators.js";

const str = (v, max) => String(v ?? "").trim().slice(0, max);

export const sendMessage = asyncHandler(async (req, res) => {
  const data = {
    firstName: str(req.body.firstName, 80),
    lastName: str(req.body.lastName, 80),
    email: normalizeEmail(req.body.email),
    phone: str(req.body.phone, 30),
    subject: str(req.body.subject, 150),
    message: str(req.body.message, 3000),
  };

  if (!data.firstName || !data.lastName || !data.subject || !data.message) {
    throw new AppError("Please fill in all required fields", 400);
  }
  if (!EMAIL_RE.test(data.email)) throw new AppError("Enter a valid email address", 400);
  if (data.message.length < 10) throw new AppError("Message is too short", 400);

  await Message.create(data);
  res.status(201).json({ message: "Thanks! We received your message and will reply soon." });
});

export const subscribe = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  if (!EMAIL_RE.test(email)) throw new AppError("Enter a valid email address", 400);

  // idempotent: subscribing twice is not an error
  await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
  res.status(201).json({ message: "You're subscribed. Welcome aboard!" });
});
