export const metadata = {
  title: { absolute: "Pak Bazar | Online shopping in Pakistan: electronics, fashion & more" },
  description: "Shop quality electronics, fashion, home essentials and more at Pak Bazar. Great prices, fast delivery and easy returns.",
  alternates: { canonical: "/" },
};

import HomePage from "@/routes_pages/home/Home";
export default function Home() {
  return (
    <div className="pt-nav ">
      <HomePage />
    </div>
  );
}
