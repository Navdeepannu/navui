import CustomerStoryOne from "./pages/base/customer-stories/customer-story-one";
import CustomersOne from "./pages/base/customers/customers-one";
import LegalOne from "./pages/base/privacy-policy/legal-one";
import SecurityOne from "./pages/base/security/security-one";

export function PageContent({ slug }: { slug: string }) {
  switch (slug) {
    case "customer-story-one":
      return <CustomerStoryOne />;
    case "customers-one":
      return <CustomersOne />;
    case "security-one":
      return <SecurityOne />;
    case "legal-one":
      return <LegalOne />;
    default:
      return null;
  }
}
