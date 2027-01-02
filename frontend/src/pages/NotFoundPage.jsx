import PageLayout from "../components/layout/PageLayout";
import { ButtonLink, EmptyMessage } from "../components/common/Feedback";

const NotFoundPage = () => (
  <PageLayout>
    <div className="px-6 py-10 max-w-3xl mx-auto">
      <EmptyMessage icon="🔍" title="Page not found" heading="h1">
        <p className="text-gray-600 mb-6">This page does not exist.</p>
        <ButtonLink to="/dashboard">Go to Home</ButtonLink>
      </EmptyMessage>
    </div>
  </PageLayout>
);

export default NotFoundPage;
