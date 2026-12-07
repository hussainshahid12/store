import { randomInt } from "node:crypto";

// Cryptographically secure 4-digit code
const generateOtp = () => randomInt(1000, 10000).toString();
export default generateOtp;
