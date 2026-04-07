import PageWrapper from "@/components/layout/PageWrapper";
import EmptyState from "@/components/shared/EmptyState";

export default function SavedPage() {
  return (
    <PageWrapper>
      <EmptyState title="Saved posts" description="Saved posts will appear here." />
    </PageWrapper>
  );
}
