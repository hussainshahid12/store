import { noIndex } from "@/lib/seo";

export const metadata = noIndex("Order confirmed");

import React from "react";
import Success from "@/routes_pages/orderSuccess/Success";

const page = () => {
  return <Success />;
};

export default page;
