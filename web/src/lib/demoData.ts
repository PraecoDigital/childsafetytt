import {
  AGE_GROUPS,
  CATEGORIES,
  CATEGORY_KEYS,
  CategoryKey,
  GENDERS,
  Incident,
  JUDICIAL_STATUSES,
  OUTCOMES,
  OUTLETS,
  PERPETRATOR_RELATIONSHIPS,
  REGIONS,
  SourceArticle,
} from "./taxonomy";

// Deterministic PRNG (mulberry32) so the demo dataset is stable across builds.
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function weightedPick<T>(rng: () => number, items: readonly T[], weights: number[]): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

// Fixed reference point for the demo dataset: 24 months ending May 2026.
export const DATASET_END = new Date(Date.UTC(2026, 4, 31));
export const DATASET_START = new Date(Date.UTC(2024, 5, 1));
const MONTHS = 24;

const CATEGORY_WEIGHTS: Record<CategoryKey, number> = {
  physical_abuse: 20,
  sexual_abuse: 16,
  homicide: 7,
  abduction_missing: 18,
  neglect: 12,
  trafficking: 3,
  accident: 14,
  online_harm: 6,
  other: 4,
};

const REGION_WEIGHTS = [10, 8, 6, 8, 3, 7, 7, 4, 5, 5, 12, 6, 5, 10, 4];

const OUTCOME_BY_CATEGORY: Record<CategoryKey, number[]> = {
  // [Injury, Fatality, Rescued/found safe, Ongoing/unknown]
  physical_abuse: [60, 6, 4, 30],
  sexual_abuse: [35, 2, 8, 55],
  homicide: [0, 100, 0, 0],
  abduction_missing: [5, 4, 66, 25],
  neglect: [30, 8, 32, 30],
  trafficking: [10, 2, 48, 40],
  accident: [55, 35, 0, 10],
  online_harm: [15, 1, 24, 60],
  other: [45, 5, 10, 40],
};

const HEADLINES: Record<CategoryKey, string[]> = {
  physical_abuse: [
    "Child hospitalised after beating in {region}",
    "Man held after child assaulted in {region}",
    "Relatives questioned over abuse of {age} child in {region}",
  ],
  sexual_abuse: [
    "{region} man charged with sexual assault of minor",
    "Police probe sexual abuse report involving {age} child in {region}",
    "Court hears case of child sexual abuse in {region}",
  ],
  homicide: [
    "Child among victims in {region} shooting",
    "{age} child killed in {region}; police investigating",
    "Community mourns child slain in {region}",
  ],
  abduction_missing: [
    "{age} child reported missing in {region}",
    "Search continues for missing {region} teen",
    "Missing {region} child found safe, police say",
  ],
  neglect: [
    "Children's Authority removes child from {region} home",
    "Toddler found unattended in {region}; mother questioned",
    "Neglect probe launched after child found wandering in {region}",
  ],
  trafficking: [
    "Suspected trafficking victim, a minor, rescued in {region}",
    "Police probe child trafficking ring with {region} links",
  ],
  accident: [
    "Child dies in {region} road crash",
    "{age} child injured in {region} house fire",
    "Boy drowns at {region} beach outing",
  ],
  online_harm: [
    "Police warn parents after {region} child targeted online",
    "Man charged in online exploitation case involving {region} minor",
  ],
  other: [
    "Student injured in {region} school fight",
    "Probe launched into incident involving child at {region} school",
  ],
};

function buildSummary(i: Omit<Incident, "summary" | "sources" | "id">): string {
  const cat = CATEGORIES[i.category].label.toLowerCase();
  const outcomeText: Record<string, string> = {
    Injury: "The child was reported injured and received medical attention.",
    Fatality: "The incident was reported as fatal.",
    "Rescued / found safe": "The child was subsequently reported found safe.",
    "Ongoing / unknown": "The outcome was not reported at the time of coverage.",
  };
  const judicialText: Record<string, string> = {
    Reported: "No arrests had been reported at the time of publication.",
    "Under investigation": "Police investigations were reported to be ongoing.",
    "Arrest made": "Media reports indicate an arrest was made.",
    Charged: "Reports indicate a suspect has been charged.",
    Convicted: "Reports indicate the matter resulted in a conviction.",
  };
  return (
    `Media reports describe an incident categorised as ${cat} (${i.subcategory.toLowerCase()}) ` +
    `involving a child in the ${i.ageGroup} age group in the ${i.region} area. ` +
    `${outcomeText[i.outcome]} ${judicialText[i.judicialStatus]} ` +
    `Details are limited to what was publicly reported; identifying information is never recorded.`
  );
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function generateIncidents(): Incident[] {
  const rng = mulberry32(20260611);
  const incidents: Incident[] = [];
  let counter = 0;

  for (let m = 0; m < MONTHS; m++) {
    const monthStart = new Date(Date.UTC(2024, 5 + m, 1));
    const year = monthStart.getUTCFullYear();
    const month = monthStart.getUTCMonth();
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    // Seasonal variation: school holidays (Jul–Aug, Dec) see more accident/missing reports.
    const seasonal = month === 6 || month === 7 || month === 11 ? 1.25 : 1;
    const count = Math.round((14 + rng() * 8) * seasonal);

    for (let k = 0; k < count; k++) {
      counter++;
      const category = weightedPick(rng, CATEGORY_KEYS, CATEGORY_KEYS.map((c) => CATEGORY_WEIGHTS[c]));
      const subs = CATEGORIES[category].subcategories;
      const subcategory = subs[Math.floor(rng() * subs.length)];
      const region = weightedPick(rng, REGIONS, REGION_WEIGHTS);
      const ageGroup = weightedPick(rng, AGE_GROUPS, [14, 20, 26, 40]);
      const gender = weightedPick(rng, GENDERS, [44, 38, 18]);
      const outcome = weightedPick(rng, OUTCOMES, OUTCOME_BY_CATEGORY[category]);
      const perpetratorRelationship =
        category === "accident"
          ? "Unknown / not reported"
          : weightedPick(rng, PERPETRATOR_RELATIONSHIPS, [30, 28, 12, 30]);
      const judicialStatus =
        category === "accident"
          ? weightedPick(rng, JUDICIAL_STATUSES, [50, 50, 0, 0, 0])
          : weightedPick(rng, JUDICIAL_STATUSES, [28, 30, 20, 16, 6]);
      const day = 1 + Math.floor(rng() * daysInMonth);
      const incidentDate = new Date(Date.UTC(year, month, day));
      const confidence = Math.round((0.7 + rng() * 0.29) * 100) / 100;

      const base = {
        category,
        subcategory,
        incidentDate: isoDate(incidentDate),
        region,
        ageGroup,
        gender,
        outcome,
        perpetratorRelationship,
        judicialStatus,
        confidence,
      };

      const numSources = 1 + (rng() < 0.45 ? 1 : 0) + (rng() < 0.15 ? 1 : 0);
      const usedOutlets = new Set<number>();
      const sources: SourceArticle[] = [];
      const headlines = HEADLINES[category];
      for (let s = 0; s < numSources; s++) {
        let oi = Math.floor(rng() * OUTLETS.length);
        while (usedOutlets.has(oi)) oi = (oi + 1) % OUTLETS.length;
        usedOutlets.add(oi);
        const outlet = OUTLETS[oi];
        const headline = headlines[Math.floor(rng() * headlines.length)]
          .replace("{region}", region)
          .replace("{age}", ageGroup);
        const pubDate = new Date(incidentDate);
        pubDate.setUTCDate(pubDate.getUTCDate() + (s === 0 ? Math.floor(rng() * 2) : 1 + Math.floor(rng() * 14)));
        sources.push({
          outlet: outlet.name,
          outletUrl: outlet.url,
          headline,
          publishedAt: isoDate(pubDate),
          type: s === 0 ? "primary" : "follow-up",
        });
      }

      incidents.push({
        id: `CSIM-${year}-${String(counter).padStart(4, "0")}`,
        ...base,
        summary: buildSummary(base),
        sources,
      });
    }
  }

  return incidents.sort((a, b) => (a.incidentDate < b.incidentDate ? 1 : -1));
}

export const INCIDENTS: Incident[] = generateIncidents();
