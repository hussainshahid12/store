import { noIndex } from "@/lib/seo";

export const metadata = noIndex("Resend verification code");

import React from "react";
import ResendOtpPage from "@/routes_pages/resendOtp/ResendOtpPage";

const page = () => {
  return <ResendOtpPage />;
};

export default page;
