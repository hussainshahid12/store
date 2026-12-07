import { noIndex } from "@/lib/seo";
import PageShell from "@/components/pageShell/PageShell";
import SettingsView from "@/components/settings/SettingsView";

export const metadata = noIndex("Settings");

export default function SettingPage() {
  return (
    <PageShell
      title="Settings"
      subtitle="Manage your account, saved addresses and shortcuts."
      crumbs={[{ label: "Settings" }]}
      narrow
    >
      <SettingsView />
    </PageShell>
  );
}
