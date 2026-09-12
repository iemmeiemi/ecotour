import { ErrorState } from "@/app/pages/components/feedback";
import { Container } from "@/app/pages/layout/container";

export default function NotFound() {
  return (
    <Container as="main" className="py-24">
      <ErrorState
        title="This page is not available"
        description="The traveler catalog may have moved. Start again from Discover."
        action={{ href: "/", label: "Back to Discover" }}
      />
    </Container>
  );
}
