import express from "express";
import { sendMessage, subscribe } from "../controller/contact.js";
import { authLimiter } from "../middleware/rateLimit.js";

const contact_router = express.Router();

contact_router.post("/contact", authLimiter, sendMessage);
contact_router.post("/newsletter", authLimiter, subscribe);

export default contact_router;
