import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

// Shared heading for home sections: a clear title, one plain-language line
// explaining the section, and an optional "View all" link.
export default function SectionHeader({ title, description, href, linkLabel = "View all", children }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 md:mb-8">
      <div className="min-w-0">
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">{title}</h2>
        {description && <p className="mt-1 text-sm text-slate-500 md:text-base">{description}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {href && (
          <Link
            href={href}
            className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            {linkLabel} <FiArrowRight size={15} />
          </Link>
        )}
        {children}
      </div>
    </div>
  );
}
