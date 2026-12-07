import { noIndex } from "@/lib/seo";

export const metadata = noIndex("Category");

export default function CategoryLayout({ children }) {
  return children;
}
