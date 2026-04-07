import PageWrapper from "@/components/layout/PageWrapper";
import EmptyState from "@/components/shared/EmptyState";

export default function ForMePage() {
  return (
    <PageWrapper>
      <EmptyState title="For me" description="Personalized recommendations will appear here." />
    </PageWrapper>
  );
}
