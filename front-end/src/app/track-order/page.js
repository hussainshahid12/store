import { noIndex } from "@/lib/seo";

export const metadata = noIndex("Track your order");

import React from "react";
import TrackOrder from "@/routes_pages/orderTrack/OrderTrack";

const page = () => {
  return (
    <>
      <TrackOrder />
    </>
  );
};

export default page;
