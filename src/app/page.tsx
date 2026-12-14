import { reviewSetup } from "../server/reviews";
import { ReviewSections } from "./review-sections";

export const dynamic = "force-dynamic";

export default function Home() {
  const missingKey = reviewSetup(process.env) === null;

  return (
    <main className="page">
      <h1>Requirements Reviewer</h1>
      <section aria-labelledby="s1">
        <h2 id="s1">1. Template</h2>
        <p>
          An empty workbook with the columns ID, Requirement, Verification Method and Traceability.
          Write one requirement per row.
        </p>
        <p><a href="/template">Download template</a></p>
      </section>
      <section aria-labelledby="s2">
        <h2 id="s2">2. Convert your file</h2>
      </section>
      <ReviewSections missingKey={missingKey} />
    </main>
  );
}
