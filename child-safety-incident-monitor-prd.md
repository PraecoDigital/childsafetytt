# Product Requirements Document: Trinidad & Tobago Child Safety Incident Monitor

## 1. Executive Summary

### 1.1 Product Overview
A public-facing website that aggregates, classifies, and analyzes news reports of crimes and adverse events against children in Trinidad and Tobago, sourced from local media outlets. The platform transforms scattered news coverage into structured data, enabling trend analysis, geographic insight, and evidence-based advocacy for child protection.

### 1.2 Problem Statement
Crimes and adverse events affecting children in Trinidad and Tobago (abuse, neglect, abduction, violence, accidents, exploitation) are reported across many media outlets but never consolidated. There is no accessible, public dataset showing the scale, distribution, and trends of these incidents. Policymakers, NGOs, researchers, journalists, and concerned citizens lack a single source of truth derived from publicly reported events.

### 1.3 Objectives
- Continuously monitor local Trinidad and Tobago news media for reports involving children as victims of crime or adverse events
- Extract and structure key incident data (type, date, location, age group, outcome)
- Provide interactive dashboards, maps, and trend visualizations
- Maintain a searchable, citable archive of incidents linked to original news sources
- Support child-protection advocacy, journalism, and policy research with reliable aggregate data
- Handle all data with strict ethical safeguards protecting the identity and dignity of child victims

### 1.4 Target Audience
- Child protection NGOs and advocacy groups (e.g., Children's Authority partners)
- Journalists and researchers
- Government agencies and policymakers
- Academics studying crime, public health, and social policy
- Concerned members of the public

## 2. Product Scope

### 2.1 In Scope
- Automated ingestion of news articles from local T&T media (web)
- AI/NLP-based classification and extraction of incident data
- Human review/moderation workflow before publication
- Public dashboard with statistics, trends, maps, and incident timeline
- Searchable incident database with links to original reporting
- Data export for researchers (aggregated/anonymized)
- Methodology and limitations documentation page

### 2.2 Out of Scope
- Original investigative reporting or fact verification beyond source articles
- Integration with police (TTPS) or Children's Authority case databases (future consideration)
- Publishing identifying information about child victims
- Tip submission or crime reporting hotline functionality (link to official channels instead)
- Mobile application (responsive web-first)

### 2.3 Critical Constraint
This platform reflects **media-reported incidents only**, not actual incidence rates. Underreporting, media bias, and duplicate coverage must be transparently communicated throughout the product.

## 3. User Stories

### 3.1 Primary User Story
**As a** child protection advocate  
**I want to** see trends and patterns in reported crimes against children across Trinidad and Tobago  
**So that** I can target interventions, raise awareness, and support funding/policy proposals with evidence

### 3.2 Additional User Stories
- As a journalist, I want to search past incidents by type, location, and date so I can add context to my reporting
- As a researcher, I want to export anonymized aggregate data for statistical analysis
- As a policymaker, I want to see year-over-year trends by category and region
- As a citizen, I want to understand the safety landscape in my community
- As a moderator, I want to review AI-classified incidents before they are published to ensure accuracy and ethical compliance
- As any user, I want to read the methodology so I understand the data's limitations

## 4. Functional Requirements

### 4.1 Data Collection
**FR-1: News Source Monitoring**
- Continuously monitor local media sources, including:
  - Trinidad and Tobago Guardian
  - Trinidad Express
  - Newsday
  - Loop News TT
  - CNC3, TV6 news websites
  - Izzso, Trinidad Mirror, and other digital outlets
- Ingest via RSS feeds where available; respectful web scraping otherwise
- Capture article URL, headline, publication date, outlet, and full text
- Run ingestion at minimum every 6 hours

**FR-2: Relevance Detection**
- NLP classifier identifies articles involving children (under 18) as victims of:
  - Physical abuse / violence
  - Sexual abuse / exploitation
  - Murder / homicide
  - Abduction / kidnapping / missing children
  - Neglect / abandonment
  - Trafficking
  - Accidents resulting in serious injury or death (drowning, road traffic, fire)
  - Online exploitation / cyber harm
  - Other adverse events (e.g., school violence, corporal punishment incidents)
- Filter out irrelevant articles (children mentioned incidentally, adult-only crimes)

**FR-3: Information Extraction**
- For each relevant article, extract:
  - Incident category and subcategory
  - Incident date (vs. publication date)
  - Location (region/municipality; never specific addresses)
  - Victim age group (0–4, 5–9, 10–13, 14–17) — never exact identifying details
  - Victim gender (where reported)
  - Outcome (injury, fatality, rescued, ongoing)
  - Perpetrator relationship category (family, known person, stranger, unknown) where reported
  - Judicial status (reported, arrest made, charged, convicted) where reported

**FR-4: Deduplication and Story Linking**
- Detect when multiple outlets cover the same incident and merge into a single incident record with multiple source citations
- Detect follow-up articles (e.g., arrest, court outcome) and append updates to the existing incident record rather than creating duplicates

### 4.2 Moderation & Quality
**FR-5: Human Review Workflow**
- AI-extracted incidents enter a moderation queue with confidence scores
- High-confidence records may be auto-published with post-hoc review; low-confidence records require approval
- Moderators can edit classifications, merge duplicates, reject false positives
- Full audit trail of all moderation actions

**FR-6: Ethical Data Safeguards**
- Never store or display child victims' names, photos, school names, or exact addresses
- Automated PII scrubbing on extraction, verified at moderation
- Incident locations generalized to municipality/regional corporation level
- Comply with the spirit of T&T's Children Act and Data Protection Act
- Takedown/correction request process documented and honored

### 4.3 Public Website
**FR-7: Dashboard**
- Headline statistics: incidents this month/year, year-over-year change, fatalities, most affected regions
- Trend charts: incidents over time by category (monthly/quarterly/annual)
- Category breakdown (donut/bar charts)
- Age group and gender distributions
- Choropleth map of incidents by regional corporation/municipality

**FR-8: Incident Explorer**
- Searchable, filterable list of incident records:
  - Filter by category, date range, region, age group, outcome
  - Full-text search
- Each incident page shows structured data plus links to all source articles
- Clear labeling: "as reported in media" with source attribution

**FR-9: Trends & Insights**
- Periodic auto-generated and curated analysis pages (e.g., "School term vs. holiday patterns", "Missing children: outcomes over time")
- Annual summary reports (downloadable PDF)

**FR-10: Methodology & Limitations Page**
- Document sources, classification taxonomy, AI pipeline, moderation process
- Prominent caveats: media-reported data ≠ true incidence; coverage bias; duplicate risk
- Glossary of categories and definitions

**FR-11: Data Access**
- CSV/JSON export of aggregate statistics
- Researcher access request flow for record-level (anonymized) data
- Public API (rate-limited) for aggregate endpoints (phase 2)

**FR-12: Support Resources**
- Persistent banner/footer linking to official help channels:
  - Children's Authority of Trinidad and Tobago hotline (996 / 800-2014)
  - TTPS emergency (999) and Child Protection Unit
  - ChildLine and counseling services
- Content warnings on sensitive incident pages

### 4.4 Notifications (Phase 2)
**FR-13: Alerts & Digests**
- Email digest subscriptions (weekly/monthly summaries)
- Alerts for spikes in specific categories or regions (for NGO subscribers)

## 5. Technical Requirements

### 5.1 Architecture
**TR-1: Stack**
- Frontend: Next.js (React) with SSR for SEO, deployed on Vercel
- Charts: Recharts or D3; Maps: Leaflet/MapLibre with T&T regional GeoJSON
- Backend: Node.js/TypeScript API routes or dedicated service
- Database: PostgreSQL (incident records, articles, sources, moderation logs)
- Search: PostgreSQL full-text search initially; Meilisearch/Elasticsearch if needed

**TR-2: Ingestion Pipeline**
- Scheduled jobs (cron / queue workers) for feed polling and scraping
- Respect robots.txt and rate limits; identify the crawler honestly
- Raw article storage (text + metadata) separate from derived incident records
- Retry logic and source health monitoring (alert when a source stops yielding articles)

**TR-3: AI/NLP Pipeline**
- LLM-based classification and extraction (e.g., OpenAI/Anthropic API) with structured output schemas
- Confidence scoring per field
- Embedding-based similarity for deduplication and follow-up linking
- Prompt/versioned pipeline so reclassification can be rerun as models improve
- Cost controls: pre-filter with cheap keyword/classifier pass before LLM extraction

**TR-4: Moderation Console**
- Authenticated admin app (role-based: admin, moderator, analyst)
- Queue views, diff/merge tools, audit logging

### 5.2 Non-Functional Requirements
**TR-5: Performance & Availability**
- Public pages load < 2s; dashboards cached/precomputed
- 99.5% uptime target

**TR-6: Security**
- HTTPS everywhere; admin behind SSO/2FA
- No PII of child victims stored anywhere in the system
- Regular backups; encrypted at rest

**TR-7: Legal & Compliance**
- Fair use of article excerpts only (headline + short snippet + link); never republish full articles
- Terms of use, privacy policy, correction/takedown policy
- Review against T&T Data Protection Act and defamation considerations (perpetrator names only published per editorial policy, e.g., post-charge)

## 6. Data Model (Core Entities)

- **Source**: outlet name, URL, ingestion method, reliability notes
- **Article**: URL, headline, outlet, published_at, raw_text, ingestion metadata
- **Incident**: category, subcategory, incident_date, region, age_group, gender, outcome, perpetrator_relationship, judicial_status, confidence, published flag
- **IncidentArticle**: many-to-many linking incidents to source articles (primary vs. follow-up)
- **ModerationEvent**: actor, action, timestamp, before/after snapshot

## 7. Success Metrics

- Coverage: % of relevant published news stories captured (spot-check audits)
- Accuracy: ≥ 95% classification accuracy on moderated samples
- Freshness: median time from publication to incident record < 12 hours
- Usage: monthly active users, data exports, API consumers, media citations
- Impact: references in NGO reports, news articles, or policy documents

## 8. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Misclassification harms accuracy/credibility | Human moderation, confidence thresholds, public corrections process |
| Re-identification of child victims | Strict PII scrubbing, location/age generalization, ethical review |
| Media coverage bias skews perception | Prominent methodology/limitations messaging; report "reported incidents" never "crime rates" |
| Source sites block scraping | Prefer RSS, respectful crawling, outreach/partnerships with outlets |
| Legal exposure (defamation, copyright) | Snippet-only excerpts, editorial policy on naming, legal review |
| Emotional toll on moderators | Volume limits, support resources, content warnings in admin tools |
| Sustainability/funding | Grants from child-welfare funders, NGO partnerships, research licensing |

## 9. Phased Rollout

### Phase 1 — MVP (8–10 weeks)
- Ingestion from 4–5 major outlets
- LLM classification + extraction with full human moderation
- Public dashboard (trends, categories, map), incident explorer, methodology page
- 12 months of backfilled historical data

### Phase 2 — Scale & Depth (8 weeks)
- Additional sources; follow-up/judicial-outcome tracking
- Email digests and spike alerts
- Researcher data exports and request workflow
- Annual report generation

### Phase 3 — Ecosystem (ongoing)
- Public aggregate API
- NGO partner portals
- Comparative regional context (Caribbean datasets)
- Exploration of official-data partnerships (Children's Authority, TTPS statistics)

## 10. Open Questions

- Editorial policy on naming accused/convicted perpetrators — at what judicial stage?
- Should historical backfill extend beyond 12 months (data quality vs. effort)?
- Hosting jurisdiction and any local data-residency considerations?
- Partnership vs. independence: engage the Children's Authority early or launch independently?
- Funding model: grant-funded public good vs. freemium researcher access?
