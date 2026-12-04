import { describe, expect, it, vi } from "vitest";

// `server-only` throws outside Next's server bundle; stub it for tests.
vi.mock("server-only", () => ({}));

import {
  readCampaignBreakdown,
  readProjectLeads,
  readProjectStats,
} from "@/lib/admin/repeater-rows";
import { adminFormError } from "@/lib/admin/form-errors";
import { campaignSchema, projectSchema } from "@/lib/validation/schemas";

function form(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.append(key, value);
  return data;
}

describe("readProjectStats", () => {
  it("reads rows in order, skipping gaps left by removed rows", () => {
    const stats = readProjectStats(
      form({
        "stats.0.key": "beneficiaries",
        "stats.0.value": "120",
        "stats.0.label.fr": "Bénéficiaires",
        "stats.0.label.ar": "المستفيدون",
        // row 1 was removed in the browser
        "stats.2.key": "",
        "stats.2.value": "3,5",
        "stats.2.label.fr": "Tonnes",
        "stats.2.unit.fr": "t",
      }),
    );
    expect(stats).toEqual([
      {
        key: "beneficiaries",
        value: 120,
        unit: undefined,
        label: { fr: "Bénéficiaires", ar: "المستفيدون", en: undefined },
      },
      {
        key: "stat-2",
        value: 3.5,
        unit: { fr: "t", ar: undefined, en: undefined },
        label: { fr: "Tonnes", ar: undefined, en: undefined },
      },
    ]);
  });

  it("drops completely empty rows and keeps keys unique", () => {
    const stats = readProjectStats(
      form({
        "stats.0.key": "a",
        "stats.0.value": "1",
        "stats.0.label.fr": "Un",
        "stats.1.key": "",
        "stats.1.value": "",
        "stats.1.label.fr": "",
        "stats.2.key": "a",
        "stats.2.value": "2",
        "stats.2.label.fr": "Deux",
      }),
    );
    expect(stats.map((s) => s.key)).toEqual(["a", "a-2"]);
  });

  it("keeps a half-filled row so validation names the missing value", () => {
    const stats = readProjectStats(
      form({ "stats.0.value": "", "stats.0.label.fr": "Bénéficiaires" }),
    );
    const parsed = projectSchema.pick({ stats: true }).safeParse({ stats });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(adminFormError(parsed.error)).toBe(
        "Statistiques, ligne 1, valeur : nombre attendu.",
      );
    }
  });
});

describe("readProjectLeads", () => {
  it("is undefined when there are no leads", () => {
    expect(readProjectLeads(form({}))).toBeUndefined();
    expect(
      readProjectLeads(form({ "leads.0.name": "", "leads.0.role.fr": "" })),
    ).toBeUndefined();
  });

  it("reads consent from the checkbox", () => {
    const leads = readProjectLeads(
      form({
        "leads.0.name": "Sara",
        "leads.0.role.fr": "Cheffe de projet",
        "leads.0.consent": "on",
        "leads.1.name": "Omar",
        "leads.1.role.fr": "Trésorier",
      }),
    );
    expect(leads?.map((l) => [l.name, l.consent])).toEqual([
      ["Sara", true],
      ["Omar", false],
    ]);
  });
});

describe("readCampaignBreakdown", () => {
  it("reads labels and amounts and validates against the schema", () => {
    const breakdown = readCampaignBreakdown(
      form({
        "breakdown.0.label.fr": "Nourriture",
        "breakdown.0.amountMAD": "5000",
        "breakdown.1.label.fr": "",
        "breakdown.1.amountMAD": "",
      }),
    );
    expect(breakdown).toEqual([
      {
        label: { fr: "Nourriture", ar: undefined, en: undefined },
        amountMAD: 5000,
      },
    ]);
    expect(campaignSchema.shape.breakdown.safeParse(breakdown).success).toBe(
      true,
    );
  });
});

describe("adminFormError", () => {
  it("names a missing French title", () => {
    const parsed = campaignSchema.safeParse({});
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(adminFormError(parsed.error)).toMatch(/ : .+\.$/);
    }
  });
});
