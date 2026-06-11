export const CATEGORIES = {
  physical_abuse: {
    label: "Physical abuse / violence",
    color: "#dc6b4a",
    subcategories: ["Assault on a minor", "Domestic violence exposure", "Corporal punishment injury"],
  },
  sexual_abuse: {
    label: "Sexual abuse / exploitation",
    color: "#b14a8f",
    subcategories: ["Sexual assault", "Grooming", "Indecent assault"],
  },
  homicide: {
    label: "Murder / homicide",
    color: "#8c2f2f",
    subcategories: ["Murder", "Manslaughter"],
  },
  abduction_missing: {
    label: "Abduction / missing children",
    color: "#c99a2e",
    subcategories: ["Missing child report", "Abduction", "Kidnapping"],
  },
  neglect: {
    label: "Neglect / abandonment",
    color: "#5b8a72",
    subcategories: ["Abandonment", "Unsafe living conditions", "Medical neglect"],
  },
  trafficking: {
    label: "Trafficking",
    color: "#6b4ab1",
    subcategories: ["Suspected trafficking", "Exploitative labour"],
  },
  accident: {
    label: "Serious accidents",
    color: "#3d7ba8",
    subcategories: ["Road traffic collision", "Drowning", "Fire", "Accidental poisoning"],
  },
  online_harm: {
    label: "Online exploitation / cyber harm",
    color: "#2f8c8c",
    subcategories: ["Online exploitation", "Sextortion", "Cyberbullying"],
  },
  other: {
    label: "Other adverse events",
    color: "#7a7a7a",
    subcategories: ["School violence", "Other adverse event"],
  },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as CategoryKey[];

export const REGIONS = [
  "Port of Spain",
  "San Fernando",
  "Arima",
  "Chaguanas",
  "Point Fortin",
  "Couva–Tabaquite–Talparo",
  "Diego Martin",
  "Mayaro–Rio Claro",
  "Penal–Debe",
  "Princes Town",
  "San Juan–Laventille",
  "Sangre Grande",
  "Siparia",
  "Tunapuna–Piarco",
  "Tobago",
] as const;
export type Region = (typeof REGIONS)[number];

export const AGE_GROUPS = ["0–4", "5–9", "10–13", "14–17"] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];

export const GENDERS = ["Female", "Male", "Not reported"] as const;
export type Gender = (typeof GENDERS)[number];

export const OUTCOMES = ["Injury", "Fatality", "Rescued / found safe", "Ongoing / unknown"] as const;
export type Outcome = (typeof OUTCOMES)[number];

export const PERPETRATOR_RELATIONSHIPS = [
  "Family member",
  "Known person",
  "Stranger",
  "Unknown / not reported",
] as const;
export type PerpetratorRelationship = (typeof PERPETRATOR_RELATIONSHIPS)[number];

export const JUDICIAL_STATUSES = [
  "Reported",
  "Under investigation",
  "Arrest made",
  "Charged",
  "Convicted",
] as const;
export type JudicialStatus = (typeof JUDICIAL_STATUSES)[number];

export const OUTLETS = [
  { name: "Trinidad and Tobago Guardian", url: "https://www.guardian.co.tt" },
  { name: "Trinidad Express", url: "https://trinidadexpress.com" },
  { name: "Newsday", url: "https://newsday.co.tt" },
  { name: "Loop News TT", url: "https://tt.loopnews.com" },
  { name: "CNC3", url: "https://www.cnc3.co.tt" },
  { name: "TV6", url: "https://www.tv6tnt.com" },
  { name: "Izzso", url: "https://izzso.com" },
] as const;

export interface SourceArticle {
  outlet: string;
  outletUrl: string;
  headline: string;
  publishedAt: string; // ISO date
  type: "primary" | "follow-up";
}

export interface Incident {
  id: string;
  category: CategoryKey;
  subcategory: string;
  incidentDate: string; // ISO date
  region: Region;
  ageGroup: AgeGroup;
  gender: Gender;
  outcome: Outcome;
  perpetratorRelationship: PerpetratorRelationship;
  judicialStatus: JudicialStatus;
  confidence: number; // 0–1
  summary: string;
  sources: SourceArticle[];
}
