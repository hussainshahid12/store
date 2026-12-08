import Jwt from "jsonwebtoken";

export const JWTTokenSign = (existUser) =>
  Jwt.sign(
    {
      email: existUser.email,
      fullName: existUser.fullName,
      mobileNumber: existUser.mobileNumber,
      id: existUser._id,
      status: existUser.isVerified,
    },
    process.env.JWT_SECURITY,
    { expiresIn: "30d" },
  );
