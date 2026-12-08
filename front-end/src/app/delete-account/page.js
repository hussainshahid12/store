import { noIndex } from "@/lib/seo";
import PageShell from "@/components/pageShell/PageShell";
import DeleteAccountView from "@/components/settings/DeleteAccountView";

export const metadata = noIndex("Delete account");

export default function DeleteAccountPage() {
  return (
    <PageShell
      title="Delete account"
      subtitle="Permanently remove your account and personal data."
      crumbs={[{ label: "Settings", href: "/setting" }, { label: "Delete account" }]}
      narrow
    >
      <DeleteAccountView />
    </PageShell>
  );
}
