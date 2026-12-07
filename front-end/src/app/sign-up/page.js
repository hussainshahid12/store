import { noIndex } from "@/lib/seo";

export const metadata = noIndex("Create account");

import React from "react";
import SignupPage from "@/routes_pages/signUp/SignUp";

const page = () => {
  return <SignupPage />;
};

export default page;
