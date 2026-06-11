import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Get Help",
  description:
    "Official channels for reporting child abuse and getting support in Trinidad and Tobago: TTPS, Children's Authority, ChildLine, and counselling services.",
};

const RESOURCES = [
  {
    name: "TTPS Emergency",
    contact: "999",
    description:
      "If a child is in immediate danger, call the Trinidad and Tobago Police Service emergency line right away.",
    urgent: true,
  },
  {
    name: "Children's Authority of Trinidad and Tobago",
    contact: "996 or 800-2014",
    description:
      "The national agency responsible for the care and protection of children. Call to report abuse, neglect, or abandonment — reports can be made anonymously.",
    urgent: true,
  },
  {
    name: "TTPS Child Protection Unit",
    contact: "Via 999 or any police station",
    description:
      "Specialised police unit investigating offences against children, working alongside the Children's Authority.",
    urgent: false,
  },
  {
    name: "ChildLine",
    contact: "800-4321 or 131",
    description:
      "Free, confidential helpline for children and teens to talk about anything — abuse, bullying, family problems, or emotional distress.",
    urgent: false,
  },
  {
    name: "Lifeline (crisis support)",
    contact: "800-5588 / 866-5433",
    description: "Emotional support and suicide-prevention line, available to families and young people.",
    urgent: false,
  },
] as const;

export default function GetHelpPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <PageHeader
        title="Get Help"
        description="This site is a research and advocacy tool — it is not a reporting channel. If you need to report harm to a child or seek support, use these official services."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {RESOURCES.map((r) => (
          <Card key={r.name} className={r.urgent ? "border-red-200 bg-red-50/40" : ""}>
            <div className="space-y-1.5">
              <p className="font-semibold">{r.name}</p>
              <p
                className="text-xl font-semibold tabular-nums"
                style={{ color: r.urgent ? "#9b2c2c" : "var(--color-teal-deep)" }}
              >
                {r.contact}
              </p>
              <p className="text-sm text-ink-soft leading-relaxed">{r.description}</p>
            </div>
          </Card>
        ))}
      </div>

      <Card title="Reporting tips">
        <ul className="text-sm leading-relaxed list-disc pl-5 space-y-2">
          <li>You do not need proof to make a report — reasonable concern is enough.</li>
          <li>Reports to the Children&apos;s Authority can be made anonymously.</li>
          <li>
            Share what you know: the child&apos;s general location, what you observed, and when.
            Do not investigate yourself.
          </li>
          <li>
            If you are a child reading this: what is happening is not your fault, and the people at
            ChildLine (131) will listen.
          </li>
        </ul>
      </Card>
    </div>
  );
}
