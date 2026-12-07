import { noIndex } from "@/lib/seo";

export const metadata = noIndex("My orders");

import React from "react";
import OrderHistory from "@/routes_pages/orderHistory/OrderHistory";
import Footer from "@/components/footer/Footer";

const page = () => {
  return <>
  <OrderHistory />
  <Footer/>
  </>
};

export default page;
