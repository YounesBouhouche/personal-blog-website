import PageWrapper from "@/components/layout/PageWrapper";
import EmptyState from "@/components/shared/EmptyState";

export default function SettingsPage() {
  return (
    <PageWrapper>
      <EmptyState title="Settings" description="Account and preferences settings will appear here." />
    </PageWrapper>
  );
}
