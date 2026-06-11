import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { CATEGORIES, CATEGORY_KEYS } from "@/lib/taxonomy";
import { FEEDS, PLANNED_OUTLETS } from "@/lib/feeds";

export const metadata: Metadata = {
  title: "Methodology & Limitations",
  description:
    "How the Child Safety Incident Monitor collects, classifies, moderates, and publishes media-reported incident data — and the limitations of that data.",
};

export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <PageHeader
        title="Methodology &amp; Limitations"
        description="A transparent account of how this monitor works, what the data can and cannot tell you, and the ethical safeguards applied at every step."
      />

      <Card title="The single most important caveat">
        <p className="text-sm leading-relaxed">
          <strong>
            This platform measures media-reported incidents, not actual incidence rates.
          </strong>{" "}
          Many incidents affecting children are never reported in the news; others receive
          disproportionate coverage. Counts on this site should be read as &ldquo;incidents
          reported in T&amp;T media&rdquo; — never as crime rates, prevalence estimates, or
          official statistics. Underreporting, coverage bias, and the news cycle all shape what
          appears here.
        </p>
      </Card>

      <Card title="Current status">
        <p className="text-sm leading-relaxed">
          The public website is live: dashboard, incident explorer, trends, data exports, and
          methodology pages are fully functional and read from a Convex database.{" "}
          <strong>Automated news ingestion and AI classification are not yet enabled.</strong>{" "}
          Incident records will be added manually or via the planned pipeline described below.
        </p>
      </Card>

      <Card title="1. Data collection (planned)">
        <div className="text-sm leading-relaxed space-y-3">
          <p>
            When enabled, the pipeline will poll local Trinidad and Tobago news outlets every six
            hours via their public RSS feeds. The crawler will identify itself honestly in its user
            agent and keep request volumes low. Outlets with working feeds:
          </p>
          <ul className="grid grid-cols-2 gap-1 list-disc pl-5 text-ink-soft">
            {FEEDS.map((f) => (
              <li key={f.outlet}>{f.outlet}</li>
            ))}
          </ul>
          <p>
            {PLANNED_OUTLETS.join(", ")} do not publish usable public feeds; coverage from these
            outlets is planned via partnership or respectful crawling arrangements.
          </p>
          <p>
            For each article we capture the URL, headline, outlet, publication date, and text for
            analysis. Only headlines, short snippets, and links are ever republished — full
            articles remain with the original outlets.
          </p>
        </div>
      </Card>

      <Card title="2. Classification & extraction (planned)">
        <div className="text-sm leading-relaxed space-y-3">
          <p>
            A planned two-stage pipeline will first filter articles with an inexpensive keyword
            classifier, then apply an LLM-based extraction step (OpenAI, structured output) with a
            defined schema. For each relevant article the system will extract: incident category and
            subcategory, incident date (vs. publication date), generalised location, victim age
            group and gender (where reported), outcome, perpetrator relationship category, and
            judicial status. Every field will carry a confidence score.
          </p>
          <p>
            Articles covering the same incident across multiple outlets are merged into a single
            record using embedding-based similarity; follow-up coverage (arrests, court outcomes)
            updates the existing record rather than creating duplicates.
          </p>
        </div>
      </Card>

      <Card title="3. Human moderation (planned)">
        <p className="text-sm leading-relaxed">
          When the pipeline is active, AI-extracted records will enter a moderation queue.
          High-confidence records may be published with post-hoc review; low-confidence records
          will require approval before publication. Moderators will be able to correct
          classifications, merge duplicates, and reject false positives, with a full audit trail.
        </p>
      </Card>

      <Card title="4. Ethical safeguards">
        <ul className="text-sm leading-relaxed list-disc pl-5 space-y-2">
          <li>
            We <strong>never</strong> store or display child victims&apos; names, photos, school
            names, or exact addresses. Automated PII scrubbing runs at extraction and is verified
            at moderation.
          </li>
          <li>Locations are generalised to the regional corporation / municipality level.</li>
          <li>Ages are recorded only as broad groups (0–4, 5–9, 10–13, 14–17).</li>
          <li>
            Accused persons are named only per editorial policy (post-charge), consistent with
            defamation considerations.
          </li>
          <li>
            We operate in the spirit of the Children Act and the Data Protection Act of Trinidad
            and Tobago.
          </li>
        </ul>
      </Card>

      <Card title="Category glossary">
        <dl className="text-sm space-y-3">
          {CATEGORY_KEYS.map((key) => (
            <div key={key} className="flex flex-col sm:flex-row sm:gap-3">
              <dt className="font-medium sm:w-64 shrink-0" style={{ color: CATEGORIES[key].color }}>
                {CATEGORIES[key].label}
              </dt>
              <dd className="text-ink-soft">
                Includes: {CATEGORIES[key].subcategories.join("; ").toLowerCase()}.
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card title="Known limitations">
        <ul className="text-sm leading-relaxed list-disc pl-5 space-y-2">
          <li>
            <strong>Coverage bias:</strong> urban areas and dramatic events are over-represented in
            news coverage; rural incidents and chronic neglect are under-represented.
          </li>
          <li>
            <strong>Duplicate risk:</strong> despite automated merging, some incidents may appear
            more than once when reporting details differ significantly.
          </li>
          <li>
            <strong>Detail gaps:</strong> fields such as gender, perpetrator relationship, and
            judicial status are frequently unreported, and appear here as
            &ldquo;not reported&rdquo;.
          </li>
          <li>
            <strong>Classification error:</strong> automated extraction makes mistakes; moderation
            reduces but does not eliminate them.
          </li>
        </ul>
      </Card>

      <Card title="Corrections & takedown requests">
        <div id="corrections" className="text-sm leading-relaxed space-y-3">
          <p>
            If you believe a record is inaccurate, duplicative, or risks identifying a child
            victim, contact the team and we will review within five working days. Corrections are
            applied with a public changelog entry; records that risk re-identification are removed
            immediately pending review.
          </p>
          <p className="text-ink-soft">
            (The contact workflow is being set up; a contact address will be published here.)
          </p>
        </div>
      </Card>
    </div>
  );
}
